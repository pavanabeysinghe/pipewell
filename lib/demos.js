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


// A melody as [midi, beats] pairs (a number alone is one beat; 0 is a rest), from beat `from`, on `part`.
function line(tune, part = 0, from = 0, gap = 0.94) {
  const notes = [];
  let at = from;
  for (const t of tune) {
    const [n, len] = Array.isArray(t) ? t : [t, 1];
    if (n) notes.push([at, len * gap, n, part]);
    at += len;
  }
  return notes;
}

// Old Hundredth (Genevan Psalter, 1551), in G, with a simple bass line.
function hundredth() {
  const L = (a) => a.map((n, i) => [n, i === 0 || i === a.length - 1 ? 2 : 1]);
  const tune = [...L([67, 67, 66, 64, 62, 67, 69, 71]), ...L([71, 71, 71, 69, 67, 72, 71, 69]),
    ...L([67, 69, 71, 69, 67, 64, 66, 67]), ...L([62, 67, 69, 71, 69, 67, 72, 71, 69, 67])];
  const bassOf = { 67: 43, 66: 50, 64: 48, 62: 43, 69: 50, 71: 43, 72: 48 };
  const notes = line(tune, 0);
  let at = 0;
  tune.forEach(([n, len]) => {
    notes.push([at, len * 0.94, bassOf[n], 'p']);
    notes.push([at, len * 0.94, bassOf[n] + 16 + (bassOf[n] === 50 ? -1 : 0), 1]);
    at += len;
  });
  return notes;
}

// Amazing Grace (traditional American melody), first line, in G.
function grace() {
  const tune = [[62, 1], [67, 2], [71, 0.5], [67, 0.5], [71, 2], [69, 1], [67, 2], [64, 1], [62, 2], [62, 1],
    [67, 2], [71, 0.5], [67, 0.5], [71, 2], [69, 1], [74, 3]];
  const notes = line(tune, 0, 0, 0.96);
  // One chord a bar: G G C G G G D (the last bar held).
  [[43, [59, 62]], [43, [59, 62]], [48, [60, 64]], [43, [59, 62]], [43, [59, 62]], [43, [59, 62]], [50, [57, 62, 66]]]
    .forEach(([bass, chord], i) => {
      const at = 1 + i * 3;
      notes.push([at, 2.9, bass, 'p']);
      chord.forEach((n) => notes.push([at, 2.9, n, 1]));
    });
  return notes;
}

// Toccata in D minor, BWV 565, the opening flourish in octaves.
function toccata() {
  const notes = [];
  const run = [[69, 0.25], [67, 0.25], [69, 1.5], [0, 0.5], [67, 0.25], [65, 0.25], [64, 0.25], [62, 0.25], [61, 1], [62, 2.5], [0, 1]];
  for (const shift of [12, 0]) notes.push(...line(run.map(([n, l]) => [n && n + shift, l]), 0, 0, 0.98), ...line(run.map(([n, l]) => [n && n + shift - 12, l]), 0, 0, 0.98));
  // The same, an octave lower, then the low pedal D under the chord.
  const lower = line(run.map(([n, l]) => [n && n - 12, l]), 0, 7.5, 0.98);
  notes.push(...lower, ...line(run.map(([n, l]) => [n && n - 24, l]), 1, 7.5, 0.98));
  notes.push([16, 4, 38, 'p'], [16, 4, 61, 0], [16, 4, 64, 0], [16, 4, 67, 0], [16, 4, 70, 0]);
  return notes;
}

// Jesu, Joy of Man's Desiring (J. S. Bach, BWV 147), the flowing opening line over a bass.
function jesu() {
  const tune = [67, 69, 71, 74, 72, 72, 76, 74, 74, 79, 78, 79, 74, 71, 67, 69, 71, 72, 74, 76, 74, 72, 71, 69, 71, 67, 66].map((n) => [n, 1 / 3]);
  tune.push([67, 2]);
  const notes = line(tune, 0, 0, 0.9);
  [[43, 0], [47, 2], [43, 4], [50, 6], [43, 9]].forEach(([b, at], i, all) => {
    const len = (all[i + 1]?.[1] ?? 11) - at;
    notes.push([at, len * 0.97, b, 'p']);
  });
  return notes;
}

// Für Elise (L. van Beethoven), the opening phrase.
function elise() {
  const s = 0.5;
  const tune = [[76, s], [75, s], [76, s], [75, s], [76, s], [71, s], [74, s], [72, s], [69, 1.5],
    [60, s], [64, s], [69, s], [71, 1.5], [64, s], [68, s], [71, s], [72, 1.5],
    [64, s], [76, s], [75, s], [76, s], [75, s], [76, s], [71, s], [74, s], [72, s], [69, 2]];
  const notes = line(tune, 0, 0, 0.92);
  // Left hand: broken chords under the long notes.
  [[4, [45, 52, 57]], [6, [40, 52, 56]], [8, [45, 52, 57]], [13, [45, 52, 57]]].forEach(([at, chord]) =>
    chord.forEach((n, i) => notes.push([at + i * 0.5, 1.4 - i * 0.5, n, 1])));
  return notes;
}

export const DEMOS = [
  { id: 'prelude', title: 'Prelude in C, opening', composer: 'J. S. Bach', bpm: 140, notes: prelude() },
  { id: 'canon', title: 'Canon in D, theme', composer: 'J. Pachelbel', bpm: 100, notes: canon() },
  { id: 'ode', title: 'Ode to Joy', composer: 'L. van Beethoven', bpm: 112, notes: ode() },
  { id: 'hundredth', title: 'Old Hundredth', composer: 'Genevan Psalter', bpm: 92, notes: hundredth() },
  { id: 'grace', title: 'Amazing Grace', composer: 'Traditional', bpm: 96, notes: grace() },
  { id: 'toccata', title: 'Toccata in D minor, opening', composer: 'J. S. Bach', bpm: 60, notes: toccata() },
  { id: 'jesu', title: 'Jesu, Joy of Man’s Desiring', composer: 'J. S. Bach', bpm: 66, notes: jesu() },
  { id: 'elise', title: 'Für Elise, opening', composer: 'L. van Beethoven', bpm: 72, notes: elise() }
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
