// Short demonstrations of public-domain music, written out as [startBeat, lengthBeats, midiNote, part].
// part 0 = main manual, 1 = second manual, 'p' = pedal.
function prelude() {
  const bars = [[60, 64, 67, 72, 76], [60, 62, 69, 74, 77], [59, 62, 67, 74, 77], [60, 64, 67, 72, 76],
    [60, 64, 69, 76, 81], [60, 62, 66, 69, 74], [59, 62, 67, 74, 79], [59, 60, 64, 67, 72]];
  const notes = [];
  bars.forEach((chord, bar) => {
    for (let half = 0; half < 2; half++) {
      const at = bar * 8 + half * 4;
      [0, 1, 2, 3, 4, 2, 3, 4].forEach((i, step) => {
        const len = i === 0 ? 4 : i === 1 ? 3.5 : 0.5;
        notes.push([at + step * 0.5, len, chord[i], i < 2 ? 1 : 0]);
      });
    }
  });
  [60, 64, 67, 72, 76].forEach((n) => notes.push([64, 6, n, 0]));
  notes.push([64, 6, 48, 'p']);
  return notes;
}

function ode() {
  const tune = [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, [64, 1.5], [62, 0.5], [62, 2],
    64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, [62, 1.5], [60, 0.5], [60, 2]];
  const notes = [];
  let at = 0;
  for (const t of tune) {
    const [n, len] = Array.isArray(t) ? t : [t, 1];
    notes.push([at, len * 0.94, n + 12, 0]);
    at += len;
  }
  const chords = { C: [[52, 55, 60], 48], G: [[50, 55, 59], 43] };
  'CGCGCGCG CGCGCGGC'.replace(' ', '').split('').forEach((name, i) => {
    const [chord, bass] = chords[name];
    chord.forEach((n) => notes.push([i * 2, 1.9, n, 1]));
    notes.push([i * 2, 1.9, bass, 'p']);
  });
  return notes;
}

function canon() {
  const ground = [[50, [62, 66, 69]], [45, [61, 64, 69]], [47, [62, 66, 71]], [42, [61, 66, 69]],
    [43, [59, 62, 67]], [38, [57, 62, 66]], [43, [59, 62, 67]], [45, [61, 64, 69]]];
  const lines = [[78, 76, 74, 73, 71, 69, 71, 73], [74, 73, 71, 69, 67, 66, 67, 64]];
  const notes = [];
  for (let pass = 0; pass < 3; pass++) {
    ground.forEach(([bass, chord], i) => {
      const at = pass * 16 + i * 2;
      notes.push([at, 1.95, bass < 41 ? bass + 12 : bass, 'p']);
      chord.forEach((n) => notes.push([at, 1.95, n - 12, 1]));
      if (pass > 0) notes.push([at, pass === 1 ? 1.95 : 0.95, lines[0][i], 0]);
      if (pass === 2) notes.push([at + 1, 0.95, lines[1][i], 0]);
    });
  }
  [62, 66, 69, 74].forEach((n) => notes.push([48, 4, n, 0]));
  notes.push([48, 4, 50, 'p']);
  return notes;
}

export const DEMOS = [
  { id: 'prelude', title: 'Prelude in C, opening', composer: 'J. S. Bach', bpm: 140, notes: prelude() },
  { id: 'canon', title: 'Canon in D, theme', composer: 'J. Pachelbel', bpm: 100, notes: canon() },
  { id: 'ode', title: 'Ode to Joy', composer: 'L. van Beethoven', bpm: 112, notes: ode() }
];

// Turns a demo into timed key events for an instrument.
export function schedule(demo, inst) {
  const manuals = inst.divisions.filter((d) => !d.pedal);
  const pedal = inst.divisions.find((d) => d.pedal);
  const beat = 60000 / demo.bpm;
  const events = [];
  for (const [start, len, midi, part] of demo.notes) {
    const division = part === 'p' ? pedal || manuals[0] : manuals[part] || manuals[0];
    let note = midi;
    while (note < division.range[0]) note += 12;
    while (note > division.range[1]) note -= 12;
    events.push({ at: start * beat, on: true, division: division.id, midi: note });
    events.push({ at: (start + len) * beat - 8, on: false, division: division.id, midi: note });
  }
  return events.sort((a, b) => a.at - b.at || a.on - b.on);
}
