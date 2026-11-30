// Instruments. Recorded ones load their samples on demand (see samples.js and SOURCES); the rest are synthesised.
// A stop: id, name, tone (see engine.js), footage (pitch), vol.
const s = (id, name, tone, footage, vol = 1) => ({ id, name, tone, footage, vol });
// A recorded stop: `pack` is "<sample set>/<rank>" (see samples.js); the tone is the synthesised stand-in
// heard while the recording loads. `at` shifts which recorded note plays, in semitones.
const r = (id, name, tone, footage, vol, pack, extra) => ({ ...s(id, name, tone, footage, vol), pack, ...extra });
// Stops of the two Bureå organs, at their recorded balance.
const b = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `burea-church/${rank}`);
const c = (id, name, tone, footage, rank, extra) => r(id, name, tone, footage, 1, `burea-chapel/${rank}`, extra);

export const INSTRUMENTS = [
  {
    id: 'burea-church', name: 'Bureå Church Organ', place: 'Bureå Church, Sweden', art: 'hall', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 33 stops, 3 manuals and pedal', reverb: 0.06, sources: ['burea-church'],
    divisions: [
      { id: 'hv', name: 'Huvudverk (Great)', range: [36, 91], stops: [
        b('bc-hv-principal8', "Principal 8'", 'principal', 8, 'hvprincipal8'), b('bc-hv-gedakt8', "Gedakt 8'", 'gedackt', 8, 'hvgedakt8'),
        b('bc-hv-oktava4', "Oktava 4'", 'principal', 4, 'hvoktava4'), b('bc-hv-rorflojt4', "Rörflöjt 4'", 'flute', 4, 'hvrorflojt4'),
        b('bc-hv-oktava2', "Oktava 2'", 'principal', 2, 'hvoktava2'), b('bc-hv-sesquialtera', 'Sesquialtera II', 'mixture', 8 / 3, 'hvsesquialtera'),
        b('bc-hv-mixtur', 'Mixtur V', 'mixture', 2, 'hvmixtur'), b('bc-hv-trumpet8', "Trumpet 8'", 'trumpet', 8, 'hvtrumpet8')] },
      { id: 'sv', name: 'Svällverk (Swell)', range: [36, 91], enclosed: true, stops: [
        b('bc-sv-rorflojt8', "Rörflöjt 8'", 'flute', 8, 'svrorflojt8'), b('bc-sv-salicional8', "Salicional 8'", 'string', 8, 'svsalicional8'),
        b('bc-sv-principal4', "Principal 4'", 'principal', 4, 'svprincipal4'), b('bc-sv-halflojt4', "Hålflöjt 4'", 'flute', 4, 'svhalflojt4'),
        b('bc-sv-valdflojt2', "Waldflöjt 2'", 'flute', 2, 'svvaldflojt2'), b('bc-sv-nasat', "Nasat 1⅓'", 'flute', 4 / 3, 'svkvinta113'),
        b('bc-sv-ters', "Ters 1⅗'", 'flute', 8 / 5, 'svters135'), b('bc-sv-septima', "Septima 1 1/7'", 'flute', 8 / 7, 'svseptima117'),
        b('bc-sv-scharf', 'Scharf III', 'mixture', 1, 'svscharff'), b('bc-sv-skalmeja8', "Skalmeja 8'", 'oboe', 8, 'svskalmeja8')] },
      { id: 'bv', name: 'Bröstverk (Positive)', range: [36, 91], stops: [
        b('bc-bv-gedakt8', "Gedakt 8'", 'gedackt', 8, 'posgedakt8'), b('bc-bv-koppelflojt4', "Koppelflöjt 4'", 'flute', 4, 'poskoppelflojt4'),
        b('bc-bv-rorkvint', "Rörkvint 2⅔'", 'flute', 8 / 3, 'poskvinta223'), b('bc-bv-principal2', "Principal 2'", 'principal', 2, 'posprincipal2'),
        b('bc-bv-oktava1', "Oktava 1'", 'principal', 1, 'posoktava1'), b('bc-bv-cymbel', 'Cymbel II', 'mixture', 1 / 2, 'poscymbel'),
        b('bc-bv-krumhorn8', "Krumhorn 8'", 'oboe', 8, 'poskrummhorn8')] },
      { id: 'pedal', name: 'Pedal', range: [36, 65], pedal: true, stops: [
        b('bc-p-subbas16', "Subbas 16'", 'gedackt', 16, 'pedsubbas16'), b('bc-p-principal8', "Principal 8'", 'principal', 8, 'pedprincipal8'),
        b('bc-p-gedakt8', "Gedakt 8'", 'gedackt', 8, 'pedgedakt8'), b('bc-p-oktava4', "Oktava 4'", 'principal', 4, 'pedoktava4'),
        b('bc-p-nachthorn2', "Nachthorn 2'", 'flute', 2, 'pednachthorn2'), b('bc-p-rauschpfeife', 'Rauschpfeife IV', 'mixture', 8 / 3, 'pedrauschpfeife'),
        b('bc-p-basun16', "Basun 16'", 'trumpet', 16, 'pedbasun16'), b('bc-p-trumpet4', "Trumpet 4'", 'trumpet', 4, 'pedtrumpet4')] }
    ],
    couplers: [
      { id: 'bc-sv-hv', name: 'Svällverk to Huvudverk', from: 'hv', to: 'sv', shift: 0 },
      { id: 'bc-bv-hv', name: 'Bröstverk to Huvudverk', from: 'hv', to: 'bv', shift: 0 },
      { id: 'bc-hv-p', name: 'Huvudverk to Pedal', from: 'pedal', to: 'hv', shift: 0 },
      { id: 'bc-sv-p', name: 'Svällverk to Pedal', from: 'pedal', to: 'sv', shift: 0 },
      { id: 'bc-bv-p', name: 'Bröstverk to Pedal', from: 'pedal', to: 'bv', shift: 0 }
    ],
    defaults: ['bc-hv-principal8', 'bc-hv-gedakt8', 'bc-sv-rorflojt8', 'bc-bv-gedakt8', 'bc-p-subbas16', 'bc-p-principal8'],
    presets: {
      pp: ['bc-sv-rorflojt8', 'bc-bv-gedakt8', 'bc-p-subbas16'],
      mf: ['bc-hv-principal8', 'bc-hv-gedakt8', 'bc-hv-oktava4', 'bc-sv-rorflojt8', 'bc-sv-halflojt4', 'bc-bv-gedakt8', 'bc-bv-koppelflojt4', 'bc-p-subbas16', 'bc-p-principal8'],
      Hymn: ['bc-hv-principal8', 'bc-hv-gedakt8', 'bc-hv-oktava4', 'bc-hv-oktava2', 'bc-sv-rorflojt8', 'bc-sv-principal4', 'bc-bv-gedakt8', 'bc-bv-koppelflojt4',
        'bc-p-subbas16', 'bc-p-principal8', 'bc-p-oktava4', 'bc-sv-hv', 'bc-hv-p'],
      Plenum: ['bc-hv-principal8', 'bc-hv-oktava4', 'bc-hv-oktava2', 'bc-hv-mixtur', 'bc-bv-principal2', 'bc-bv-cymbel', 'bc-bv-gedakt8',
        'bc-p-subbas16', 'bc-p-principal8', 'bc-p-oktava4', 'bc-p-rauschpfeife', 'bc-hv-p'],
      Cornet: ['bc-sv-rorflojt8', 'bc-sv-halflojt4', 'bc-sv-nasat', 'bc-sv-ters', 'bc-hv-gedakt8', 'bc-p-subbas16', 'bc-p-gedakt8'],
      ff: ['bc-hv-principal8', 'bc-hv-oktava4', 'bc-hv-oktava2', 'bc-hv-mixtur', 'bc-hv-trumpet8', 'bc-sv-principal4', 'bc-sv-scharf', 'bc-sv-skalmeja8',
        'bc-bv-principal2', 'bc-bv-cymbel', 'bc-p-subbas16', 'bc-p-principal8', 'bc-p-oktava4', 'bc-p-basun16', 'bc-sv-hv', 'bc-bv-hv', 'bc-hv-p'],
      Tutti: '*'
    }
  },
  {
    id: 'burea-chapel', name: 'Bureå Chapel Organ', place: 'Bureå funeral chapel, Sweden', art: 'chapel', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 6 stops, manual and pedal', reverb: 0.1, sources: ['burea-chapel'],
    divisions: [
      { id: 'manual', name: 'Manual', range: [36, 91], enclosed: true, stops: [
        c('ch-gedackt8', "Gedackt 8'", 'gedackt', 8, 'gedackt8'),
        c('ch-salicional8', "Salicional 8'", 'string', 8, 'salicional8', { below: [60, 'burea-chapel/gedackt8'] }),
        c('ch-celeste8', "Voix Céleste 8'", 'celeste', 8, 'voixceleste8', { from: 48 }),
        c('ch-rorflojt4', "Rörflöjt 4'", 'flute', 4, 'rorflojt4'),
        c('ch-principal2', "Principal 2'", 'principal', 2, 'principal2')] },
      { id: 'pedal', name: 'Pedal', range: [36, 62], pedal: true, stops: [c('ch-subbas16', "Subbas 16'", 'gedackt', 16, 'subbas16')] }
    ],
    couplers: [{ id: 'ch-man-p', name: 'Manual to Pedal', from: 'pedal', to: 'manual', shift: 0 }],
    defaults: ['ch-gedackt8', 'ch-rorflojt4', 'ch-subbas16'],
    presets: {
      pp: ['ch-gedackt8', 'ch-subbas16'], Strings: ['ch-salicional8', 'ch-celeste8', 'ch-subbas16'],
      mf: ['ch-gedackt8', 'ch-rorflojt4', 'ch-subbas16', 'ch-man-p'], ff: ['ch-gedackt8', 'ch-salicional8', 'ch-rorflojt4', 'ch-principal2', 'ch-subbas16', 'ch-man-p'], Tutti: '*'
    }
  },
  {
    id: 'timber-hall', name: 'Timber Hall Organ', place: 'Concert hall', art: 'hall', type: 'Pipe organ',
    credit: 'Synthesised · 3 manuals and pedal', reverb: 0.35,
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
      { id: 'positive', name: 'Positive', range: [36, 96], stops: [
        s('pos-gedackt', "Holzgedackt 8'", 'gedackt', 8, 0.8), s('pos-principal', "Principal 4'", 'principal', 4, 0.55),
        s('pos-flute', "Koppelflöte 4'", 'flute', 4, 0.6), s('pos-octave', "Octave 2'", 'principal', 2, 0.4),
        s('pos-larigot', "Larigot 1⅓'", 'flute', 4 / 3, 0.25), s('pos-cromorne', "Cromorne 8'", 'oboe', 8, 0.5)] },
      { id: 'pedal', name: 'Pedal', range: [36, 67], pedal: true, stops: [
        s('p-subbass', "Subbass 16'", 'gedackt', 16, 1.2), s('p-principal', "Principalbass 8'", 'principal', 8, 0.9),
        s('p-choral', "Choralbass 4'", 'principal', 4, 0.55), s('p-trombone', "Posaune 16'", 'trumpet', 16, 0.65)] }
    ],
    couplers: [
      { id: 'sw-gt', name: 'Swell to Great', from: 'great', to: 'swell', shift: 0 },
      { id: 'sw-gt-16', name: "Swell to Great 16'", from: 'great', to: 'swell', shift: -12 },
      { id: 'sw-gt-4', name: "Swell to Great 4'", from: 'great', to: 'swell', shift: 12 },
      { id: 'pos-gt', name: 'Positive to Great', from: 'great', to: 'positive', shift: 0 },
      { id: 'sw-pos', name: 'Swell to Positive', from: 'positive', to: 'swell', shift: 0 },
      { id: 'gt-pd', name: 'Great to Pedal', from: 'pedal', to: 'great', shift: 0 },
      { id: 'pos-pd', name: 'Positive to Pedal', from: 'pedal', to: 'positive', shift: 0 },
      { id: 'sw-pd', name: 'Swell to Pedal', from: 'pedal', to: 'swell', shift: 0 }
    ],
    defaults: ['g-principal', 'g-flute', 'g-octave', 's-gedackt', 'p-subbass', 'p-principal'],
    presets: {
      pp: ['s-gedackt', 'p-subbass'],
      mf: ['g-principal', 'g-flute', 'g-octave', 's-gedackt', 's-flute', 'pos-gedackt', 'pos-flute', 'p-subbass', 'p-principal'],
      Hymn: ['g-principal', 'g-flute', 'g-octave', 'g-fifteenth', 's-gedackt', 's-flute', 'pos-gedackt', 'pos-principal', 'p-subbass', 'p-principal', 'p-choral', 'sw-gt', 'gt-pd'],
      ff: ['g-bourdon', 'g-principal', 'g-octave', 'g-fifteenth', 'g-mixture', 's-gedackt', 's-oboe', 'pos-principal', 'pos-octave', 'p-subbass', 'p-principal', 'p-choral', 'sw-gt', 'pos-gt'],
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
    presets: { pp: ['c-gedackt'], mf: ['c-gedackt', 'c-flute', 'c-bass'], Hymn: ['c-gedackt', 'c-flute', 'c-principal', 'c-bass', 'man-pd'], ff: ['c-gedackt', 'c-flute', 'c-principal', 'c-quint', 'c-bass', 'c-pflute'], Tutti: '*' }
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
    credit: 'Recorded Yamaha C5 grand · sustain pedal', reverb: 0.12, sustain: true, sources: ['salamander'],
    divisions: [{ id: 'keys', name: 'Keyboard', range: [36, 96], stops: [
      r('pn-grand', 'Grand', 'piano', 8, 1, 'salamander/v8', { damp: 0.3 }),
      r('pn-air', 'Octave shimmer', 'piano', 4, 0.3, 'salamander/v8', { at: 12, damp: 0.3 })] }],
    couplers: [],
    defaults: ['pn-grand'],
    presets: { mf: ['pn-grand'], ff: ['pn-grand', 'pn-air'] }
  },
  {
    id: 'tonewheel', name: 'Tonewheel Organ', place: 'Club stage', art: 'tonewheel', type: 'Tonewheel organ',
    credit: 'Synthesised · nine drawbars', reverb: 0.18,
    // Drawbars are sine-like ranks at the classic footages; the Swell pedal is the expression pedal.
    divisions: [
      { id: 'upper', name: 'Upper', range: [36, 96], enclosed: true, stops: [
        s('tw-16', "16'", 'flute', 16, 0.7), s('tw-513', "5⅓'", 'flute', 16 / 3, 0.5), s('tw-8', "8'", 'flute', 8, 0.8),
        s('tw-4', "4'", 'flute', 4, 0.6), s('tw-223', "2⅔'", 'flute', 8 / 3, 0.45), s('tw-2', "2'", 'flute', 2, 0.4),
        s('tw-135', "1⅗'", 'flute', 8 / 5, 0.3), s('tw-113', "1⅓'", 'flute', 4 / 3, 0.3), s('tw-1', "1'", 'flute', 1, 0.28)] },
      { id: 'lower', name: 'Lower', range: [36, 96], enclosed: true, stops: [
        s('tl-16', "16'", 'flute', 16, 0.6), s('tl-8', "8'", 'flute', 8, 0.75), s('tl-4', "4'", 'flute', 4, 0.55),
        s('tl-223', "2⅔'", 'flute', 8 / 3, 0.35), s('tl-2', "2'", 'flute', 2, 0.35)] },
      { id: 'bass', name: 'Bass', range: [36, 60], pedal: true, stops: [
        s('tb-16', "16'", 'flute', 16, 1), s('tb-8', "8'", 'flute', 8, 0.7)] }
    ],
    couplers: [],
    defaults: ['tw-16', 'tw-8', 'tw-513', 'tl-8', 'tl-4', 'tb-16'],
    presets: {
      Gospel: ['tw-16', 'tw-513', 'tw-8', 'tw-4', 'tw-223', 'tw-2', 'tw-135', 'tw-113', 'tw-1', 'tl-8', 'tl-4', 'tb-16', 'tb-8'],
      Jazz: ['tw-16', 'tw-513', 'tw-8', 'tl-8', 'tl-4', 'tb-16'],
      Ballad: ['tw-8', 'tw-4', 'tl-8', 'tb-16'],
      Full: '*'
    }
  },
  {
    id: 'electric-piano', name: 'Electric Piano', place: 'Studio', art: 'epiano', type: 'Electric piano',
    credit: 'Synthesised · sustain pedal', reverb: 0.2, sustain: true,
    divisions: [{ id: 'keys', name: 'Keyboard', range: [36, 96], stops: [
      s('ep-tine', 'Tine', 'piano', 8, 0.85), s('ep-bell', 'Bell', 'lute', 4, 0.35), s('ep-soft', 'Soft body', 'lute', 8, 0.5)] }],
    couplers: [],
    defaults: ['ep-tine', 'ep-bell'],
    presets: { pp: ['ep-soft'], mf: ['ep-tine', 'ep-bell'], ff: ['ep-tine', 'ep-bell', 'ep-soft'] }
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

// Where the recordings come from, and their licences. Shown on the instrument page and the credits page.
export const SOURCES = {
  'burea-church': {
    name: 'Bureå Church organ sample set', author: 'Lars Palo', licence: 'CC BY-SA 2.5 SE', shareAlike: true,
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/2.5/se/', url: 'https://familjenpalo.se/vpo/download/',
    note: 'Hammarberg organ of 1967 in Bureå Church, Sweden, recorded pipe by pipe in 2010 (updated 2023). Pipewell uses every third pipe of each of the 33 stops, shortened and converted to MP3, and retunes the nearest pipe for the notes between.'
  },
  'burea-chapel': {
    name: 'Bureå Funeral Chapel organ sample set', author: 'Lars Palo', licence: 'CC BY-SA 2.5 SE', shareAlike: true,
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/2.5/se/', url: 'https://familjenpalo.se/vpo/download/',
    note: 'Menzel organ of 1990 in the funeral chapel of Bureå, Sweden, recorded in 2009. Converted the same way as the church organ.'
  },
  salamander: {
    name: 'Salamander Grand Piano V3', author: 'Alexander Holm', licence: 'CC BY 3.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/3.0/', url: 'https://archive.org/details/SalamanderGrandPianoV3',
    note: 'Yamaha C5 grand piano, one velocity layer, re-encoded and trimmed for the web.'
  }
};
