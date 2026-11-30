"""Packs recorded notes into one MP3 per rank plus an index entry, for lib/samples.js.

Each rank file starts with a click at MARKER (the player finds it to undo the decoder's start delay),
then every note: its attack and sustain up to the loop end, followed by a copy of the loop's start so
the loop seam stays clean even if positions shift by a few samples, then its release, with short
silences between notes.
"""
import hashlib
import json
import os
import subprocess
import tempfile

import numpy as np
import soundfile as sf

RATE = 44100
FFMPEG = 'ffmpeg'
MARKER = 1000
HEAD = 6000
GAP = 2048
MARGIN = 2048


def read(path):
    """Audio as float32 frames x channels, resampled to RATE if needed."""
    data, rate = sf.read(path, dtype='float32', always_2d=True)
    if rate != RATE:
        data = resample(data, rate)
    return data


def decode(path):
    """Any format ffmpeg reads (MP3 etc.), as float32 stereo at RATE."""
    raw = subprocess.run([FFMPEG, '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(RATE), '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype='<f4').reshape(-1, 2).copy()


def resample(data, rate):
    from scipy.signal import resample_poly
    g = np.gcd(RATE, rate)
    return resample_poly(data, RATE // g, rate // g, axis=0).astype('float32')


def fade_out(a, seconds):
    n = min(len(a), int(seconds * RATE))
    if n:
        a = a.copy()
        a[-n:] *= np.linspace(1, 0, n, dtype='float32')[:, None] ** 2
    return a


def build(notes, out_dir, name, channels=2, bitrate='128k'):
    """notes: list of dicts with key, audio, loop (start, end) or None, release (array) or None.
    Writes <name>.<hash>.mp3 in out_dir and returns the index entry."""
    parts = [np.zeros((HEAD, channels), 'float32')]
    parts[0][MARKER] = 0.99
    pos = HEAD
    table = []

    def put(a):
        nonlocal pos
        start = pos
        parts.append(a.astype('float32'))
        parts.append(np.zeros((GAP, channels), 'float32'))
        pos += len(a) + GAP
        return start

    for n in sorted(notes, key=lambda n: n['key']):
        a = n['audio'][:, :channels] if n['audio'].shape[1] >= channels else np.repeat(n['audio'], channels, axis=1)
        loop = n.get('loop')
        if loop:
            ls, le = loop
            a = np.concatenate([a[:le], a[ls:ls + MARGIN]])
        start = put(a)
        row = [n['key'], start, start + loop[0] if loop else 0, start + loop[1] if loop else 0, start + len(a), 0, 0]
        rel = n.get('release')
        if rel is not None and len(rel):
            r = rel[:, :channels] if rel.shape[1] >= channels else np.repeat(rel, channels, axis=1)
            rs = put(r)
            row[5], row[6] = rs, rs + len(r)
        table.append(row)

    audio = np.concatenate(parts)
    peak = np.abs(audio[HEAD:]).max()
    assert peak < 0.98, f'{name}: peak {peak:.3f} would hide the marker'
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'a.wav')
        mp3 = os.path.join(tmp, 'a.mp3')
        sf.write(wav, audio, RATE, subtype='FLOAT')
        subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', bitrate,
                        '-ac', str(channels), '-ar', str(RATE), mp3], check=True)
        data = open(mp3, 'rb').read()
    file = f'{name}.{hashlib.sha256(data).hexdigest()[:10]}.mp3'
    for old in os.listdir(out_dir):
        if old.startswith(name + '.') and old.endswith('.mp3') and old != file:
            os.remove(os.path.join(out_dir, old))
    open(os.path.join(out_dir, file), 'wb').write(data)
    return {'file': file, 'notes': table}


def index_path(out_dir):
    return out_dir.rstrip('/\\') + '.json'


def write_index(out_dir, ranks, **extra):
    with open(index_path(out_dir), 'w') as f:
        json.dump({'rate': RATE, 'marker': MARKER, **extra, 'ranks': ranks}, f, separators=(',', ':'))
