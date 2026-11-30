// Writes out/samples/catalog.json: the recorded instruments and their registrations, with every stop
// resolved to the sample ranks it plays. Other sites play these instruments from it (Scan Cleaner's
// score playback at pavan.website), loading the same files from /samples/ (see _headers for CORS).
//
// A registration plays one manual and the pedal: the manual is the division with the most stops drawn
// (the first of them on a tie), plus any division coupled to it; the pedal stops are for the bass line.
import { writeFileSync, mkdirSync } from 'node:fs';
import { INSTRUMENTS, SOURCES } from '../lib/instruments.js';

const outDir = process.argv[2] || new URL('../out/samples/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const NAMES = { pp: 'Soft', mf: 'Medium', ff: 'Full' };
const MAX_RANKS = 14; // larger registrations take too much memory on phones next to a score

const rank = (st) => {
  const out = { pack: st.pack, vol: st.vol };
  if (st.at) out.at = st.at;
  if (st.from) out.from = st.from;
  if (st.below) out.below = st.below;
  if (st.damp) out.damp = st.damp;
  return out;
};

const instruments = [];
for (const inst of INSTRUMENTS) {
  if (!inst.sources?.length) continue;
  const stopById = new Map(inst.divisions.flatMap((d) => d.stops.map((st) => [st.id, { st, d }])));
  const registrations = [];
  for (const [name, ids] of Object.entries(inst.presets || {})) {
    if (!Array.isArray(ids)) continue; // Tutti: every stop, too much for a phone
    const on = new Set(ids);
    const drawn = (d) => d.stops.filter((st) => on.has(st.id) && st.pack);
    const main = inst.divisions.filter((d) => !d.pedal).reduce((a, d) => (drawn(d).length > (a ? drawn(a).length : 0) ? d : a), null);
    if (!main) continue;
    const manual = [main.id, ...inst.couplers.filter((c) => on.has(c.id) && c.from === main.id).map((c) => c.to)];
    const pedal = inst.divisions.find((d) => d.pedal);
    const reg = {
      id: name, name: NAMES[name] || name,
      manual: inst.divisions.filter((d) => manual.includes(d.id)).flatMap(drawn).map(rank),
      pedal: pedal ? drawn(pedal).map(rank) : [],
      range: main.range
    };
    if (pedal) reg.pedalRange = pedal.range;
    if (reg.manual.length + reg.pedal.length > MAX_RANKS) continue;
    registrations.push(reg);
  }
  if (!registrations.length) continue;
  instruments.push({
    id: inst.id, name: inst.name, type: inst.type, place: inst.place, credit: inst.credit,
    sources: inst.sources.map((id) => ({ id, ...SOURCES[id] })), registrations
  });
}
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/catalog.json`, JSON.stringify({ version: 1, base: '/samples/', instruments }));
console.log(`catalog.json: ${instruments.length} instruments, ${instruments.reduce((a, i) => a + i.registrations.length, 0)} registrations`);
