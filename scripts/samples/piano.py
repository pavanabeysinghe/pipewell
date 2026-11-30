"""Salamander Grand Piano (Alexander Holm, CC BY 3.0), via the @audio-samples/piano-mp3-velocity* npm
packages, which hold one velocity layer each, sampled every minor third.

  python scripts/samples/piano.py <folder with the package audio/ files> <velocity>
"""
import os
import re
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
import pack  # noqa: E402

NAMES = {'C': 0, 'C#': 1, 'Ds': 3, 'D#': 3, 'Fs': 6, 'F#': 6, 'A': 9}

src, vel = sys.argv[1], sys.argv[2]
out = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'samples', 'salamander')
os.makedirs(out, exist_ok=True)
notes = []
for f in sorted(os.listdir(src)):
    m = re.match(r'([A-G][s#]?)(\d)v\d+\.mp3$', f)
    if not m:
        continue
    key = 12 * (int(m.group(2)) + 1) + NAMES[m.group(1)]
    if key < 33 or key > 99:
        continue
    a = pack.decode(os.path.join(src, f))
    # Trim the silence before the hammer strikes.
    onset = int(np.argmax(np.abs(a).max(axis=1) > 0.003))
    a = a[max(0, onset - 40):]
    # Low strings ring longer. Keep enough to sound natural with the sustain pedal.
    keep = 9.0 if key < 48 else 7.0 if key < 72 else 4.5
    a = pack.fade_out(a[:int(keep * pack.RATE)], 1.2)
    notes.append({'key': key, 'audio': a * 0.8})

entry = pack.build(notes, out, f'grand-v{vel}', bitrate='112k')
idx_path = pack.index_path(out)
import json  # noqa: E402
ranks = json.load(open(idx_path))['ranks'] if os.path.exists(idx_path) else {}
ranks[f'v{vel}'] = entry
pack.write_index(out, ranks)
print(len(notes), 'notes ->', entry['file'], os.path.getsize(os.path.join(out, entry['file'])) // 1024, 'KB')
