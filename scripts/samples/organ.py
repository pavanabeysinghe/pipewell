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
MAX_LOOP_END = float(os.environ.get('MAX_LOOP_END', 2.6))  # seconds after onset; raise it for sets whose tone moves a lot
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
    rate = pack.RATE
    for cid, body in chunks:
        if cid == b'fmt ' and len(body) >= 8:
            rate = struct.unpack('<I', body[4:8])[0]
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
    if rate != pack.RATE:  # decode() resamples to pack.RATE, so move the markers with it
        f = pack.RATE / rate
        loops = [(round(s * f), round(e * f)) for s, e in loops]
        cue = round(cue * f) if cue is not None else None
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


def dies_away(x):
    """True when a release tail is at least 8 dB quieter at 0.5 to 0.6 s than in its first 0.1 s."""
    r = pack.RATE
    if len(x) < int(0.6 * r):
        return True
    rms = lambda y: float(np.sqrt(np.mean(np.square(y)))) + 1e-9
    return rms(x[int(0.5 * r):int(0.6 * r)]) < rms(x[:int(0.1 * r)]) * 10 ** (-8 / 20)


def rough_seam(a, loop):
    """True when the waveform just before the loop end differs from just before its start by over 20% of the tone."""
    ls, le = loop
    rms = lambda y: float(np.sqrt(np.mean(np.square(y)))) + 1e-9
    return rms(a[le - 64:le] - a[ls - 64:ls]) > 0.2 * rms(a[max(0, le - 4410):le])


def held_quieter(release, held):
    """True when a release is at least 8 dB below the held tone by 0.5 to 0.6 s (or ends sooner)."""
    r = pack.RATE
    if len(release) < int(0.6 * r):
        return True
    rms = lambda y: float(np.sqrt(np.mean(np.square(y)))) + 1e-9
    return rms(release[int(0.5 * r):int(0.6 * r)]) < rms(held) * 10 ** (-8 / 20)


assert held_quieter(np.zeros((30000, 1)), np.ones((100, 1))) and not held_quieter(np.ones((30000, 1)), np.ones((100, 1)))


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
    if ok and rough_seam(a, loop):  # markers moved from 48 kHz miss by a fraction of a sample: audible on top notes
        ok = []
    if not ok:
        loop, a = made_loop(a, onset)
        made = True
        if loop is None:
            loop = min(loops, key=lambda l: l[1]) if loops else None
    # The release: after the cue point, else the pipe's separate release file. Some Hauptwerk attack files
    # carry a cue that is not a release marker, so a tail that has not died away after half a second is
    # held tone, not a release: try the other source, and keep no release rather than a held one.
    cands = []
    if cue and cue < len(a):
        cands.append(a[cue:cue + int(RELEASE * pack.RATE)])
    if path in RELEASE_FILES and os.path.exists(RELEASE_FILES[path]):
        rel = RELEASE_FILES[path]
        cands.append(decode(rel, markers(rel)[2])[:int(RELEASE * pack.RATE)])
    release = next((pack.fade_out(c, 0.5) for c in cands if dies_away(c)), None)
    body = a[onset:]
    if loop:
        loop = (loop[0] - onset, loop[1] - onset)
    return {'audio': body, 'loop': loop, 'release': release, 'made': made}


def cents_off(note, key, expect=0.0):
    """How far a looped tone sits from equal temperament at A=440, in cents, or None if unclear."""
    if not note['loop']:
        return None
    ls, le = note['loop']
    x = note['audio'][ls:le].mean(axis=1)[:32768]
    x = x - x.mean()
    n = len(x)
    f = np.fft.rfft(x, 2 * n)
    ac = np.fft.irfft(f * np.conj(f))[:n]
    # expect: roughly how sharp the organ stands (an organ in high Chorton pitch is about +100 cents).
    want = pack.RATE / (440 * 2 ** ((key - 69 + expect / 100) / 12))
    lo, hi = int(want * 2 ** (-0.6 / 12)), int(want * 2 ** (0.6 / 12)) + 2
    if hi + 1 >= n or lo < 2:
        return None
    i = lo + int(np.argmax(ac[lo:hi]))
    if ac[i] < 0.5 * ac[0]:
        return None
    a, b, c = ac[i - 1], ac[i], ac[i + 1]
    lag = i + 0.5 * (a - c) / (a - 2 * b + c)
    return expect + 1200 * np.log2(want / lag)


def read_odf(path):
    cp = configparser.ConfigParser(strict=False, interpolation=None)
    cp.optionxform = str
    raw = open(path, 'rb').read()
    try:
        text = raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        text = raw.decode('cp1252', errors='replace')  # GrandOrgue ODFs are often Latin-1
    # Some ODFs carry free-form comment lines (":Hoofdwerk ****"): keep sections and settings only.
    text = '\n'.join(l for l in text.splitlines() if l.strip().startswith('[') or '=' in l)
    cp.read_string(text)
    return cp


def odf_path(base, p):
    """A pipe path from the ODF (Windows separators, relative to the ODF's folder, may start with ..)."""
    return os.path.normpath(os.path.join(base, p.replace('\\', '/')))


RELEASE_FILES = {}  # the same, as file paths
RELEASES = {}  # ODF attack path -> ODF release path, for sets with separate release files


def pipe_list(sec, first_key):
    """{key: path} for the PipeNNN entries of a stop or rank section, keyed by the file's MIDI number."""
    pipes = {}
    count = int(sec.get('NumberOfLogicalPipes', sec.get('NumberOfAccessiblePipes', '0')) or 0)
    for n in range(1, count + 1):
        p = sec.get(f'Pipe{n:03d}')
        if not p or p.startswith('REF:') or p.upper().startswith('DUMMY'):
            continue
        m = re.search(r'(\d{3})-', os.path.basename(p.replace('\\', '/')))
        key = int(m.group(1)) if m else first_key + n - 1
        pipes.setdefault(key, p)  # a missing pipe borrows its neighbour's file: keep the real one
        # Some sets keep the release in its own files, chosen by how long the key was held: use the longest.
        rc = int(sec.get(f'Pipe{n:03d}ReleaseCount', '0') or 0)
        if rc and sec.get(f'Pipe{n:03d}Release{rc:03d}'):
            RELEASES.setdefault(p, sec.get(f'Pipe{n:03d}Release{rc:03d}'))
    return pipes


def stops(cp, base):
    """{stop name: {key: wav path}} for pipe stops given inline (PipeNNN=path) or through ranks."""
    found = {}
    for sec in cp.sections():
        if not re.fullmatch(r'Stop\d+', sec):
            continue
        s = cp[sec]
        name = s.get('Name', sec).strip()
        if s.get('Pipe001'):
            raw = pipe_list(s, 36)
        else:
            raw = {}
            for n in range(1, int(s.get('NumberOfRanks', '0') or 0) + 1):
                r = s.get(f'Rank{n:03d}')
                if r and cp.has_section(f'Rank{int(r):03d}'):
                    rank = cp[f'Rank{int(r):03d}']
                    raw.update(pipe_list(rank, int(rank.get('FirstMidiNoteNumber', '36'))))
        pipes = {k: odf_path(base, p) for k, p in raw.items()}
        for p in raw.values():
            if p in RELEASES:
                RELEASE_FILES[odf_path(base, p)] = odf_path(base, RELEASES[p])
        # Pipe stops only: skip action, stop and blower noises and single-sample effects.
        if len(pipes) >= 8 and not any('noise' in p.lower() for p in pipes.values()):
            # Stops share names across divisions (Gedakt 8' on three): keep them apart by folder,
            # but merge the bass and treble halves of one stop, which share a folder.
            folder = os.path.dirname(next(iter(pipes.values())))
            # Bass and treble halves of one stop, or a pedal stop borrowed from a manual, use the same
            # folder: merge them into one rank.
            same = [k for k, v in found.items() if os.path.dirname(next(iter(v.values()))) == folder]
            if same:
                found[same[0]].update(pipes)
                continue
            key = name
            while key in found:
                key = f'{name} ({os.path.basename(folder)})' if key == name else key + "'"
            found[key] = pipes
    return found


def chosen_keys(keys):
    keys = sorted(keys)
    chosen = [k for k in keys if (k - keys[0]) % STEP == 0]
    if keys[-1] not in chosen:
        chosen.append(keys[-1])
    return chosen


def main():
    if sys.argv[1] == '--list':
        # Prints the files a build would read, so only those need copying from a large set.
        cp = read_odf(sys.argv[2])
        for name, pipes in stops(cp, os.path.dirname(os.path.abspath(sys.argv[2]))).items():
            for k in chosen_keys(pipes):
                print(pipes[k])
                if pipes[k] in RELEASE_FILES:
                    print(RELEASE_FILES[pipes[k]])
        return
    base, odf, set_id = sys.argv[1], sys.argv[2], sys.argv[3]
    cp = read_odf(odf)
    expect = float(cp['Organ'].get('PitchCorrection', '0') or 0) if cp.has_section('Organ') else 0.0
    convert(stops(cp, os.path.dirname(odf)), set_id, sys.argv[4:], expect)


def convert(all_stops, set_id, only=(), expect=0.0, channels=2):
    """Packs {stop name: {key: wav path}} into public/samples/<set_id>/ and its index. channels=1 downmixes to mono."""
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
        chosen = chosen_keys(keys)
        notes = []
        made = 0
        for k in chosen:
            if not os.path.exists(pipes[k]):
                print('  no file', pipes[k])
                continue
            p = pipe(pipes[k])
            if channels == 1:
                # MONO=louder keeps, per pipe, the microphone that hears it louder: averaging a spaced pair cancels
                # some notes by up to 20 dB and either mic alone has its own dips (Rotterdam).
                ch = int(np.argmax(np.square(p['audio']).mean(axis=0)))
                mix = (lambda x: x[:, ch:ch + 1]) if os.environ.get('MONO') == 'louder' else (lambda x: x.mean(axis=1, keepdims=True))
                p['audio'] = mix(p['audio'])
                if p['release'] is not None:
                    p['release'] = mix(p['release'])
            if p['release'] is not None and p['loop'] and not held_quieter(p['release'], p['audio'][p['loop'][0]:p['loop'][1]]):
                p['release'] = None  # a tail still near the held level would keep the note sounding after release
            p['key'] = k
            made += p['made']
            notes.append(p)
        # The folder name keeps ranks with the same name apart (Gedakt 8' on two manuals).
        folder = os.path.basename(os.path.dirname(pipes[keys[0]]))
        rank = re.sub(r'[^a-z0-9]+', '-', folder.lower()).strip('-')
        if rank in report:  # the same folder name in two divisions: add the division's folder
            parent = os.path.basename(os.path.dirname(os.path.dirname(pipes[keys[0]])))
            rank = re.sub(r'[^a-z0-9]+', '-', f'{parent}-{folder}'.lower()).strip('-')
        tunes = [c for c in (cents_off(n, n['key'], expect) for n in notes) if c is not None]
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
    if not clean:  # an unequal temperament (meantone) spreads every rank: use them all
        clean = [v['cents'] for v in report.values() if v.get('cents') is not None]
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
        entry = pack.build(r['pipes'], out, rank, channels=channels)
        entry['tune'] = tune
        ranks[rank] = entry
        size = os.path.getsize(os.path.join(out, entry['file']))
        report[rank]['kb'] = size // 1024
        print(rank, report[rank], flush=True)
    pack.write_index(out, ranks)
    json.dump(report, open(os.path.join(out, '..', f'{set_id}-report.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
