"""Builds web sample packs from a GrandOrgue sample set (one file per pipe: attack, loops, release
after the cue point). Handles plain RIFF WAV and WavPack (.wav files that start with "wvpk").

  python scripts/samples/organ.py <set folder> <odf file> <set id> [stop names to include ...]

Every third note is kept, with the top note; the player retunes the nearest one. The attack is
trimmed of leading silence; if the recorded loop ends late, a shorter crossfaded loop is made
earlier so files stay small; releases are kept up to RELEASE seconds. Needs numpy, soundfile and
ffmpeg (on PATH, or the imageio-ffmpeg package).
"""
import configparser
import json
import os
import re
import struct
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pack  # noqa: E402

STEP = 3
RELEASE = 1.8
MAX_LOOP_END = 2.6     # seconds after onset
MIN_LOOP = 0.35
MADE_LOOP = (0.8, 1.0, 0.12)  # start after onset, shortest length, crossfade (seconds)


def ffmpeg_bin():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        return 'ffmpeg'


FFMPEG = ffmpeg_bin()
pack.FFMPEG = FFMPEG


def riff_chunks(blob):
    """Yields (id, bytes) for RIFF chunks in blob (skipping a leading RIFF/WAVE header)."""
    i = 0
    if blob[:4] == b'RIFF':
        i = 12
    while i + 8 <= len(blob):
        cid, size = blob[i:i + 4], struct.unpack('<I', blob[i + 4:i + 8])[0]
        yield cid, blob[i + 8:i + 8 + size]
        if cid == b'data':
            if i + 8 + size > len(blob):
                return
        i += 8 + size + (size & 1)


def wavpack_riff(data):
    """The original RIFF header and trailer bytes stored inside a WavPack file."""
    out = b''
    i = 0
    while i + 32 <= len(data):
        if data[i:i + 4] != b'wvpk':
            j = data.find(b'wvpk', i + 1)
            if j < 0:
                break
            i = j
            continue
        size = struct.unpack('<I', data[i + 4:i + 8])[0]
        end = i + 8 + size
        k = i + 32
        while k < end:
            mid = data[k]
            if mid & 0x80:
                n = (data[k + 1] | data[k + 2] << 8 | data[k + 3] << 16) * 2
                k += 4
            else:
                n = data[k + 1] * 2
                k += 2
            real = n - 1 if mid & 0x40 else n
            if mid & 0x3f in (0x21, 0x22):
                out += data[k:k + real]
            k += n
        i = end
    return out


def markers(path):
    """(loops [(start, end)], cue or None, is_wavpack) from the file's smpl and cue chunks."""
    data = open(path, 'rb').read()
    wv = data[:4] == b'wvpk'
    blob = wavpack_riff(data) if wv else data
    loops, cue = [], None
    # The header ends with the data chunk header; the trailer follows. Walk both.
    pos = 0
    chunks = []
    if blob[:4] == b'RIFF':
        pos = 12
    while pos + 8 <= len(blob):
        cid, size = blob[pos:pos + 4], struct.unpack('<I', blob[pos + 4:pos + 8])[0]
        if cid == b'data':
            pos += 8 + (0 if wv else size + (size & 1))
            continue
        chunks.append((cid, blob[pos + 8:pos + 8 + size]))
        pos += 8 + size + (size & 1)
    for cid, body in chunks:
        if cid == b'smpl' and len(body) >= 36:
            count = struct.unpack('<I', body[28:32])[0]
            for n in range(count):
                o = 36 + n * 24
                _, _, start, end, _, _ = struct.unpack('<IIIIII', body[o:o + 24])
                loops.append((start, end + 1))
        if cid == b'cue ' and len(body) >= 4:
            count = struct.unpack('<I', body[:4])[0]
            if count:
                cue = struct.unpack('<I', body[4 + 20:4 + 24])[0]  # sample offset of the first point
    return loops, cue, wv


def decode(path, wv):
    cmd = [FFMPEG, '-v', 'error'] + (['-f', 'wv'] if wv else []) + ['-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(pack.RATE), '-']
    raw = subprocess.run(cmd, check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype='<f4').reshape(-1, 2).copy()


def made_loop(a, onset):
    """A crossfaded loop early in the sustain, for pipes whose recorded loops come late. The end point
    is chosen where the waveform best matches the start, so the crossfade is near inaudible."""
    start, length, fade = (int(x * pack.RATE) for x in MADE_LOOP)
    ls = onset + start
    x = fade
    if ls - x < 0 or ls + length + int(0.4 * pack.RATE) > len(a):
        return None, a
    mono = a.mean(axis=1)
    ref = mono[ls - x:ls]
    ref = ref - ref.mean()
    best, le = -2.0, ls + length
    # Try every end point in a 0.35 s window and keep the one whose lead-in looks most like the loop's.
    for cand in range(ls + length, ls + length + int(0.35 * pack.RATE)):
        w = mono[cand - x:cand]
        w = w - w.mean()
        c = float(np.dot(ref, w) / (np.linalg.norm(ref) * np.linalg.norm(w) + 1e-12))
        if c > best:
            best, le = c, cand
    a = a.copy()
    # The two ends are matched (in phase), so an equal-gain fade keeps the level flat; an
    # equal-power fade would swell by up to 3 dB at every pass through the loop.
    t = np.linspace(0, 1, x, dtype='float32')[:, None]
    a[le - x:le] = a[le - x:le] * (1 - t) + a[ls - x:ls] * t
    return (ls, le), a


def pipe(path):
    loops, cue, wv = markers(path)
    a = decode(path, wv)
    level = np.abs(a).max(axis=1)
    onset = int(np.argmax(level > level.max() * 0.002))
    onset = max(0, onset - int(0.004 * pack.RATE))
    sustain_end = cue if cue and cue < len(a) else len(a)
    ok = [(s, e) for s, e in loops if s > onset + 0.15 * pack.RATE and e <= min(sustain_end, onset + MAX_LOOP_END * pack.RATE)
          and e - s >= MIN_LOOP * pack.RATE]
    made = False
    if ok:
        loop = max(ok, key=lambda l: l[1] - l[0])
    else:
        loop, a = made_loop(a, onset)
        made = True
        if loop is None:
            loop = min(loops, key=lambda l: l[1]) if loops else None
    release = None
    if cue and cue < len(a):
        release = pack.fade_out(a[cue:cue + int(RELEASE * pack.RATE)], 0.5)
    body = a[onset:]
    if loop:
        loop = (loop[0] - onset, loop[1] - onset)
    return {'audio': body, 'loop': loop, 'release': release, 'made': made}


def cents_off(note, key):
    """How far a looped tone sits from equal temperament at A=440, in cents, or None if unclear."""
    if not note['loop']:
        return None
    ls, le = note['loop']
    x = note['audio'][ls:le].mean(axis=1)[:32768]
    x = x - x.mean()
    n = len(x)
    f = np.fft.rfft(x, 2 * n)
    ac = np.fft.irfft(f * np.conj(f))[:n]
    want = pack.RATE / (440 * 2 ** ((key - 69) / 12))
    lo, hi = int(want * 2 ** (-0.6 / 12)), int(want * 2 ** (0.6 / 12)) + 2
    if hi + 1 >= n or lo < 2:
        return None
    i = lo + int(np.argmax(ac[lo:hi]))
    if ac[i] < 0.5 * ac[0]:
        return None
    a, b, c = ac[i - 1], ac[i], ac[i + 1]
    lag = i + 0.5 * (a - c) / (a - 2 * b + c)
    return 1200 * np.log2(want / lag)


def read_odf(path):
    cp = configparser.ConfigParser(strict=False, interpolation=None)
    cp.optionxform = str
    raw = open(path, 'rb').read()
    try:
        text = raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        text = raw.decode('cp1252', errors='replace')  # GrandOrgue ODFs are often Latin-1
    cp.read_string(text)
    return cp


def stops(cp, base):
    """{stop name: {key: wav path}} for pipe stops given inline (PipeNNN=path) or through ranks."""
    found = {}
    for sec in cp.sections():
        if not re.fullmatch(r'Stop\d+', sec):
            continue
        s = cp[sec]
        name = s.get('Name', sec).strip()
        first = int(s.get('FirstAccessiblePipeLogicalKeyNumber', '1'))
        pipes = {}
        if s.get('Pipe001'):
            start = int(s.get('FirstAccessiblePipeLogicalPipeNumber', '1'))
            manual_first = 36
            count = int(s.get('NumberOfLogicalPipes', s.get('NumberOfAccessiblePipes', '0')) or 0)
            for n in range(1, count + 1):
                p = s.get(f'Pipe{n:03d}')
                if not p or p.startswith('REF:') or p.upper().startswith('DUMMY'):
                    continue
                m = re.search(r'(\d{3})-', os.path.basename(p.replace('\\', '/')))
                key = int(m.group(1)) if m else manual_first + first - 1 + n - start
                pipes[key] = os.path.join(base, p.replace('\\', os.sep).lstrip('.' + os.sep))
        # Pipe stops only: skip action, stop and blower noises and single-sample effects.
        if len(pipes) >= 8 and not any('noise' in p.lower() for p in pipes.values()):
            # Stops share names across divisions (Gedakt 8' on three): keep them apart by folder,
            # but merge the bass and treble halves of one stop, which share a folder.
            folder = os.path.dirname(next(iter(pipes.values())))
            key = name
            while key in found and os.path.dirname(next(iter(found[key].values()))) != folder:
                key = f'{name} ({os.path.basename(folder)})' if key == name else key + "'"
            found.setdefault(key, {}).update(pipes)
    return found


def main():
    base, odf, set_id = sys.argv[1], sys.argv[2], sys.argv[3]
    only = sys.argv[4:]
    cp = read_odf(odf)
    all_stops = stops(cp, os.path.dirname(odf))
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'samples', set_id)
    os.makedirs(out, exist_ok=True)
    report = {}
    ranks = {}
    idx = pack.index_path(out)
    if os.path.exists(idx):
        ranks = json.load(open(idx))['ranks']
    names = only or list(all_stops)
    for name in names:
        if name not in all_stops:
            print('missing stop', name, 'have', list(all_stops))
            continue
        pipes = all_stops[name]
        keys = sorted(pipes)
        chosen = [k for k in keys if (k - keys[0]) % STEP == 0]
        if keys[-1] not in chosen:
            chosen.append(keys[-1])
        notes = []
        made = 0
        for k in chosen:
            if not os.path.exists(pipes[k]):
                print('  no file', pipes[k])
                continue
            p = pipe(pipes[k])
            p['key'] = k
            made += p['made']
            notes.append(p)
        # The folder name keeps ranks with the same name apart (Gedakt 8' on two manuals).
        folder = os.path.basename(os.path.dirname(pipes[keys[0]]))
        rank = re.sub(r'[^a-z0-9]+', '-', folder.lower()).strip('-')
        tunes = [c for c in (cents_off(n, n['key']) for n in notes) if c is not None]
        report[rank] = {'stop': name, 'notes': len(notes), 'made_loops': made,
                        'cents': round(float(np.median(tunes)), 1) if len(tunes) >= 3 else None,
                        'spread': round(float(np.std(tunes)), 1) if len(tunes) >= 3 else None}
        ranks[rank] = {'pipes': notes}
    # One level for the whole set, so stops keep their natural balance.
    peak = max(np.abs(n['audio']).max() for r in ranks.values() if 'pipes' in r for n in r['pipes'])
    scale = min(1.0, 0.9 / peak)
    # The organ's own pitch: the median over ranks that measured cleanly. Every rank is retuned by it
    # so the organ plays at A=440 with the other instruments; pipe-to-pipe differences stay.
    clean = [v['cents'] for v in report.values() if v.get('cents') is not None and v['spread'] < 12]
    tune = round(float(np.median(clean)), 1) if clean else 0.0
    print('organ pitch offset', tune, 'cents from', len(clean), 'ranks', flush=True)
    for rank, r in list(ranks.items()):
        if 'pipes' not in r:
            if 'file' in r:
                r['tune'] = tune
            continue
        for n in r['pipes']:
            n['audio'] = n['audio'] * scale
            if n['release'] is not None:
                n['release'] = n['release'] * scale
        entry = pack.build(r['pipes'], out, rank)
        entry['tune'] = tune
        ranks[rank] = entry
        size = os.path.getsize(os.path.join(out, entry['file']))
        report[rank]['kb'] = size // 1024
        print(rank, report[rank], flush=True)
    pack.write_index(out, ranks)
    json.dump(report, open(os.path.join(out, '..', f'{set_id}-report.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
