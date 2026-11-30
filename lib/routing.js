// Works out which pipes should sound, from the held keys, drawn stops, couplers and automatic pedal.
// held: Map<divisionId, Set<midi>>, on: Set<stop or coupler id>, shift: { divisionId: semitones } (per-manual transpose)
// returns { voices: Map<key, {stop, midi, division}>, lit: { divisionId: { midi: 'played'|'coupled'|'auto' } } }
export function route(inst, held, on, autoPedal, shift = {}) {
  const voices = new Map();
  const lit = {};
  inst.divisions.forEach((d) => (lit[d.id] = {}));
  const byId = Object.fromEntries(inst.divisions.map((d) => [d.id, d]));
  const rank = { played: 3, coupled: 2, auto: 1 };

  const mark = (division, midi, kind) => {
    const cur = lit[division][midi];
    if (!cur || rank[kind] > rank[cur]) lit[division][midi] = kind;
  };
  const sound = (division, midi) => {
    const pitch = midi + (shift[division] || 0);
    for (const stop of byId[division].stops) {
      if (on.has(stop.id)) voices.set(`${stop.id}:${pitch}`, { stop, midi: pitch, division });
    }
  };
  const press = (division, midi, kind) => {
    mark(division, midi, kind);
    sound(division, midi);
    // Couplers act once: a coupled note does not couple again.
    for (const c of inst.couplers) {
      if (c.from !== division || !on.has(c.id)) continue;
      const note = midi + c.shift;
      const [lo, hi] = byId[c.to].range;
      if (note < lo || note > hi) continue;
      mark(c.to, note, 'coupled');
      sound(c.to, note);
    }
  };

  for (const [division, notes] of held) {
    if (!byId[division]) continue;
    for (const midi of notes) press(division, midi, 'played');
  }

  const pedal = inst.divisions.find((d) => d.pedal);
  if (autoPedal && pedal && !(held.get(pedal.id)?.size > 0)) {
    const manual = inst.divisions.filter((d) => !d.pedal).flatMap((d) => [...(held.get(d.id) || [])]);
    if (manual.length) {
      // The lowest held note, folded into the bottom octaves of the pedal board.
      let note = Math.min(...manual);
      while (note > pedal.range[0] + 14) note -= 12;
      while (note < pedal.range[0]) note += 12;
      press(pedal.id, note, 'auto');
    }
  }
  return { voices, lit };
}
