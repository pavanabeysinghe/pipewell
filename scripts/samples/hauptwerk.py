"""Builds web sample packs from a Hauptwerk sample set (XML organ definition, separate release files),
using organ.py's per-pipe processing and packing.

  python scripts/samples/hauptwerk.py <odf> <set id> [extra package folders ...] [--list]

--list only prints the stops found. Stops with any pipe file missing are left out.

Takes the front direct perspective of every stop (no tremmed ranks), the first attack of each pipe and
its release for long held notes, and downmixes to mono (MONO=louder: the louder microphone of each pipe, for
spaced-pair sets such as Rotterdam). Sample paths are looked up under the OrganInstallationPackages/<package id> folder next to the ODF's folder, then under each extra folder
(a set unpacked in parts, such as part1 and part2). The ODF must be plain XML, not encrypted.
"""
import os
import sys
import xml.etree.ElementTree as ET

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import organ  # noqa: E402


def tables(path):
    """{object type: [row dicts]}; compacted ODFs omit fields at their defaults, so read with .get."""
    root = ET.parse(path).getroot()
    return {ol.get('ObjectType'): [{c.tag: c.text for c in o} for o in ol] for ol in root.findall('ObjectList')}


# Compacted ODFs name fields by letter. The ones used here:
#   Stop a=id b=name c=division; StopRank a=stop d=rank; Rank a=id b=name
#   Pipe_SoundEngine01 a=id b=rank d=MIDI note (default 60); _Layer a=id b=pipe
#   _AttackSample a=id b=layer c=sample; _ReleaseSample b=layer c=sample q=max key press ms (absent: any)
#   Sample a=id b=package c=path; Division a=id b=name
def stops(t, roots):
    """{stop name: {key: wav path}} and fills organ.RELEASE_FILES with each attack's release file."""
    rank_name = {r['a']: r.get('b', '') for r in t['Rank']}
    division = {d['a']: d.get('b', '') for d in t.get('Division', [])}
    sample = {s['a']: s for s in t['Sample']}

    def path(sid):
        s = sample[sid]
        for root in roots:
            p = os.path.join(root, s.get('b', '').zfill(6), s['c'].replace('\\', '/'))
            if os.path.exists(p):
                return os.path.normpath(p)
        return None

    layers = {}
    for l in t['Pipe_SoundEngine01_Layer']:
        layers.setdefault(l['b'], []).append(l['a'])
    attacks, releases = {}, {}
    for a in t['Pipe_SoundEngine01_AttackSample']:
        attacks.setdefault(a['b'], []).append(a)
    for r in t['Pipe_SoundEngine01_ReleaseSample']:
        releases.setdefault(r['b'], []).append(r)
    by_rank = {}
    for p in t['Pipe_SoundEngine01']:
        by_rank.setdefault(p['b'], []).append(p)

    found = {}
    for st in t['Stop']:
        # Older sets name the front ranks "Front: ..." and split multi-rank stops into L/R component ranks of the
        # same keys; shortcut: take the L rank only (a stop has one pack), mix both if the chorus is missed.
        direct = [sr['d'] for sr in t['StopRank'] if sr.get('a') == st['a']
                  and rank_name.get(sr['d'], '').startswith(('Front (Direct)', 'Front A (direct)', 'Front:'))
                  and 'tremmed' not in rank_name[sr['d']] and '(R component)' not in rank_name[sr['d']]]
        pipes, missing = {}, 0
        for rid in direct:
            for p in by_rank.get(rid, []):
                layer = min(layers.get(p['a'], []), key=int, default=None)  # layer 1: the pipe tone
                if layer is None or layer not in attacks:
                    continue
                attack = path(min(attacks[layer], key=lambda a: int(a['a']))['c'])
                if not attack:
                    missing += 1
                    continue
                pipes[int(p.get('d', '60'))] = attack
                rel = releases.get(layer)
                if rel:  # the release for a long held key: no time limit, else the longest limit
                    best = max(rel, key=lambda r: float(r.get('q', 'inf')))
                    rp = path(best['c'])
                    if rp:
                        organ.RELEASE_FILES[attack] = rp
        name = st.get('b', st['a'])
        if missing:  # a demo or a partly unpacked set: leave out stops with holes
            print(name, '| skipped,', missing, 'of', missing + len(pipes), 'pipe files missing')
        elif len(pipes) >= 8:
            found[name] = pipes
            print(name, '|', division.get(st.get('c'), ''), '|', len(pipes), 'pipes from ranks', direct)
    return found


def main():
    odf, set_id = sys.argv[1], sys.argv[2]
    t = tables(odf)
    pkg_root = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(odf))), 'OrganInstallationPackages')
    roots = [pkg_root] + [os.path.join(r, 'OrganInstallationPackages') if os.path.isdir(os.path.join(r, 'OrganInstallationPackages')) else r
                          for r in sys.argv[3:] if r != '--list']
    all_stops = stops(t, roots)
    if sys.argv[-1] == '--list':
        return
    # PITCH: roughly how sharp the organ stands in cents (organs in Chorton, such as Noordbroek, are about +100),
    # so the pitch measurement looks in the right place, like a GrandOrgue ODF's PitchCorrection.
    organ.convert(all_stops, set_id, expect=float(os.environ.get('PITCH', 0)), channels=1)


if __name__ == '__main__':
    main()
