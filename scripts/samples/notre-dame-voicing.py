# Run after organ.py: python scripts/samples/notre-dame-voicing.py public/samples/notre-dame.json 10
# Applies the demo set's own voicing (stop amplitude x pipe amplitude x windchest amplitude, and stop tuning) to notre-dame.json.
import json, sys
V = {  # folder: (stop amp, pipe amp, windchest amp, tuning cents)
 'chamadego8': (70, 100, 100, 4), 'bourdon8': (100, 45, 100, 0), 'doublette2': (80, 90, 100, -2), 'nasard223': (100, 100, 100, 0),
 'prestant4': (100, 70, 100, 1), 'tierce135': (100, 75, 100, 3), 'trompette8': (220, 100, 100, -4), 'fluteharmonique8': (100, 100, 100, 0),
 'montre8': (100, 50, 100, 0), 'go-prestant4': (100, 60, 100, 0), 'bassoon16': (100, 100, 200, 0), 'contrebasse16': (100, 100, 200, 0),
 'flute8': (100, 100, 200, 0), 'quinte513': (100, 100, 200, 0), 'bourdon16': (100, 100, 100, 0), 'cromorne8': (30, 100, 100, 0),
 'bombarde16': (100, 100, 150, -15), 'clairon4': (150, 100, 150, 0), 'rec-trompette8': (100, 100, 150, 0), 'cymbale': (5, 100, 100, -2),
 'fourniture': (10, 100, 100, 1), 'larigot113': (60, 100, 100, 0), 'res-prestant4': (100, 55, 100, 0), 'principal8': (100, 60, 100, 0),
 'solo-fluteharmonique8': (100, 100, 100, 0), 'fourniture2': (10, 100, 100, 0), 'principal16': (70, 100, 100, 0), 'tierce315': (35, 100, 100, 0)}
path, overall = sys.argv[1], float(sys.argv[2])
d = json.load(open(path))
missing = set(V) - set(d['ranks']); extra = set(d['ranks']) - set(V)
print('missing', missing, 'extra', extra)
for k, r in d['ranks'].items():
    a, p, w, t = V[k]
    r['gain'] = round(overall * a / 100 * p / 100 * w / 100, 4)
    r['tune'] = round(r.get('tune', 0) - t, 1)
json.dump(d, open(path, 'w'), separators=(',', ':'))
