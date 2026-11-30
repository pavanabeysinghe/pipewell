// Every instrument is synthesised in the browser: no recordings are used.
// A stop: id, name, tone (see engine.js), footage (pitch), vol.
const s = (id, name, tone, footage, vol = 1) => ({ id, name, tone, footage, vol });

export const INSTRUMENTS = [
  {
    id: 'timber-hall', name: 'Timber Hall Organ', place: 'Concert hall', art: 'hall', type: 'Pipe organ',
    credit: 'Synthesised · 3 divisions', reverb: 0.35,
    divisions: [
      { id: 'great', name: 'Great', range: [36, 96], stops: [
        s('g-bourdon', "Bourdon 16'", 'gedackt', 16, 0.7), s('g-principal', "Principal 8'", 'principal', 8),
        s('g-flute', "Rohrflöte 8'", 'flute', 8, 0.8), s('g-octave', "Octave 4'", 'principal', 4, 0.7),
        s('g-fifteenth', "Fifteenth 2'", 'principal', 2, 0.5), s('g-mixture', 'Mixture IV', 'mixture', 8, 0.35),
        s('g-trumpet', "Trumpet 8'", 'trumpet', 8, 0.7)] },
      { id: 'swell', name: 'Swell', range: [36, 96], enclosed: true, stops: [
        s('s-gedackt', "Gedackt 8'", 'gedackt', 8), s('s-gamba', "Viola da Gamba 8'", 'string', 8, 0.65),
        s('s-celeste', 'Voix Céleste 8\'', 'celeste', 8, 0.5), s('s-flute', "Flauto 4'", 'flute', 4, 0.6),
        s('s-nazard', "Nazard 2⅔'", 'flute', 8 / 3, 0.35), s('s-piccolo', "Piccolo 2'", 'flute', 2, 0.35),
        s('s-oboe', "Oboe 8'", 'oboe', 8, 0.6)] },
      { id: 'pedal', name: 'Pedal', range: [36, 67], pedal: true, stops: [
        s('p-subbass', "Subbass 16'", 'gedackt', 16, 1.2), s('p-principal', "Principalbass 8'", 'principal', 8, 0.9),
        s('p-choral', "Choralbass 4'", 'principal', 4, 0.55), s('p-trombone', "Posaune 16'", 'trumpet', 16, 0.65)] }
    ],
    couplers: [
      { id: 'sw-gt', name: 'Swell to Great', from: 'great', to: 'swell', shift: 0 },
      { id: 'sw-gt-16', name: "Swell to Great 16'", from: 'great', to: 'swell', shift: -12 },
      { id: 'sw-gt-4', name: "Swell to Great 4'", from: 'great', to: 'swell', shift: 12 },
      { id: 'gt-pd', name: 'Great to Pedal', from: 'pedal', to: 'great', shift: 0 },
      { id: 'sw-pd', name: 'Swell to Pedal', from: 'pedal', to: 'swell', shift: 0 }
    ],
    defaults: ['g-principal', 'g-flute', 'g-octave', 's-gedackt', 'p-subbass', 'p-principal'],
    presets: {
      pp: ['s-gedackt', 'p-subbass'],
      mf: ['g-principal', 'g-flute', 'g-octave', 's-gedackt', 's-flute', 'p-subbass', 'p-principal'],
      ff: ['g-bourdon', 'g-principal', 'g-octave', 'g-fifteenth', 'g-mixture', 's-gedackt', 's-oboe', 'p-subbass', 'p-principal', 'p-choral', 'sw-gt'],
      Tutti: '*'
    }
  },
  {
    id: 'chapel', name: 'Chapel Positive', place: 'Small chapel', art: 'chapel', type: 'Pipe organ',
    credit: 'Synthesised · 2 divisions', reverb: 0.22,
    divisions: [
      { id: 'manual', name: 'Manual', range: [36, 96], stops: [
        s('c-gedackt', "Gedackt 8'", 'gedackt', 8), s('c-flute', "Chimney Flute 4'", 'flute', 4, 0.7),
        s('c-principal', "Principal 2'", 'principal', 2, 0.5), s('c-quint', "Quint 1⅓'", 'principal', 4 / 3, 0.3),
        s('c-regal', "Regal 8'", 'oboe', 8, 0.5)] },
      { id: 'pedal', name: 'Pedal', range: [36, 67], pedal: true, stops: [
        s('c-bass', "Bourdon 16'", 'gedackt', 16, 1.1), s('c-pflute', "Bass Flute 8'", 'flute', 8, 0.8)] }
    ],
    couplers: [{ id: 'man-pd', name: 'Manual to Pedal', from: 'pedal', to: 'manual', shift: 0 }],
    defaults: ['c-gedackt', 'c-flute', 'c-bass'],
    presets: { pp: ['c-gedackt'], mf: ['c-gedackt', 'c-flute', 'c-bass'], ff: ['c-gedackt', 'c-flute', 'c-principal', 'c-quint', 'c-bass', 'c-pflute'], Tutti: '*' }
  },
  {
    id: 'harpsichord', name: 'Harpsichord Studio', place: 'Studio', art: 'harpsichord', type: 'Harpsichord',
    credit: 'Synthesised · 2 manuals', reverb: 0.15,
    divisions: [
      { id: 'lower', name: 'Lower manual', range: [36, 89], stops: [
        s('h-8', "Back 8'", 'harpsi', 8), s('h-4', "Octave 4'", 'harpsi', 4, 0.6)] },
      { id: 'upper', name: 'Upper manual', range: [36, 89], stops: [
        s('h-u8', "Front 8'", 'harpsiBright', 8, 0.85), s('h-lute', 'Buff stop', 'lute', 8, 0.9)] }
    ],
    couplers: [{ id: 'up-lo', name: 'Upper to Lower', from: 'lower', to: 'upper', shift: 0 }],
    defaults: ['h-8', 'h-u8'],
    presets: { pp: ['h-lute'], mf: ['h-8'], ff: ['h-8', 'h-4', 'h-u8', 'up-lo'], Tutti: '*' }
  },
  {
    id: 'grand', name: 'Studio Grand Piano', place: 'Studio', art: 'piano', type: 'Piano',
    credit: 'Synthesised · sustain pedal', reverb: 0.2, sustain: true,
    divisions: [{ id: 'keys', name: 'Keyboard', range: [36, 96], stops: [
      s('pn-grand', 'Grand', 'piano', 8), s('pn-air', 'Octave shimmer', 'piano', 4, 0.3)] }],
    couplers: [],
    defaults: ['pn-grand'],
    presets: { mf: ['pn-grand'], ff: ['pn-grand', 'pn-air'] }
  },
  {
    id: 'vintage-synth', name: 'Vintage Synth', place: 'Virtual', art: 'synth', type: 'Synthesizer',
    credit: 'Synthesised · analogue style', reverb: 0.25,
    divisions: [
      { id: 'lead', name: 'Upper', range: [36, 96], stops: [
        s('v-saw', 'Saw lead', 'saw', 8, 0.7), s('v-square', 'Square', 'square', 8, 0.5),
        s('v-pad', 'Warm pad', 'pad', 8, 0.7), s('v-high', "Sparkle 4'", 'square', 4, 0.25)] },
      { id: 'bass', name: 'Bass', range: [36, 67], pedal: true, stops: [
        s('v-sub', 'Sub bass', 'sub', 16, 1.1), s('v-bsaw', 'Saw bass', 'saw', 8, 0.6)] }
    ],
    couplers: [{ id: 'lead-bass', name: 'Upper to Bass', from: 'bass', to: 'lead', shift: 0 }],
    defaults: ['v-saw', 'v-pad', 'v-sub'],
    presets: { pp: ['v-pad'], mf: ['v-saw', 'v-pad', 'v-sub'], ff: ['v-saw', 'v-square', 'v-high', 'v-sub', 'v-bsaw'] }
  }
];

export const findInstrument = (id) => INSTRUMENTS.find((i) => i.id === id) || INSTRUMENTS[0];
export const allIds = (inst) => [...inst.divisions.flatMap((d) => d.stops.map((x) => x.id)), ...inst.couplers.map((c) => c.id)];
