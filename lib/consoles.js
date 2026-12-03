// How each recorded organ's real console lays out its stops, so the page can draw the same thing.
// Taken from photographs of the consoles. One entry per organ; organs without one keep the plain grid.
//
//   wood     the console's timber, which colours the jambs: maple, oak, walnut, pine, teak, ebony, painted
//   knob     face    round knob with the name on its face (porcelain)
//            shank   turned knob with the name on a label beside it
//            square  square wooden knob with a label beside it
//            tab     tilting tablets in rows above the keys
//   cap      knob colour for shank/face knobs: light (default) or dark
//   jambs    flat (columns side by side) or terraced (rows that step back, French style)
//   left     blocks on the left jamb, from the outside in
//   right    blocks on the right jamb, from the inside out
//   above    blocks in rows over the top manual (tablets, or a small organ's knobs)
//   levers   couplers as foot levers in a row above the pedals (French appels): coupler ids in order
//   redReeds reed stops are engraved in red, as on French consoles
//
// A block: { d: division id, cols, take: [from, to] to show part of a division, label } or
// { couplers: [ids] | '*', cols, label }.
export const CONSOLES = {
  'notre-dame': {
    wood: 'maple', knob: 'face', jambs: 'terraced', redReeds: true,
    about: 'Five manuals between curved, terraced jambs in pale wood, with name plates over pairs of columns. Couplers are levers above the pedals.',
    left: [{ d: 'pedal', cols: 2 }, { d: 'gc', cols: 2 }, { d: 'go', cols: 2 }],
    right: [{ d: 'pos', cols: 2 }, { d: 'rec', cols: 2 }, { d: 'solo', cols: 2 }],
    levers: ['nd-go-p', 'nd-rec-p', 'nd-pos-go', 'nd-rec-go', 'nd-gc-go']
  },
  caen: {
    wood: 'oak', knob: 'face', jambs: 'terraced', redReeds: true,
    about: 'A console built into the case in dark oak: terraced jambs either side of three manuals, and a row of foot levers for the couplers.',
    left: [{ d: 'pedal', cols: 2 }, { d: 'go', cols: 3 }],
    right: [{ d: 'pos', cols: 3 }, { d: 'rec', cols: 3 }],
    levers: ['cn-go-p', 'cn-pos-go', 'cn-rec-go', 'cn-rec-pos']
  },
  veendam: {
    wood: 'maple', knob: 'face', jambs: 'flat', redReeds: true,
    about: 'Built into a pale wood case: two staggered columns of knobs on each side of two manuals, French names.',
    left: [{ d: 'pedal', cols: 2 }, { d: 'pos', cols: 2 }],
    right: [{ d: 'go', cols: 2 }],
    levers: '*'
  },
  goerlitz: {
    wood: 'walnut', knob: 'face', jambs: 'flat',
    about: 'A keydesk set into the case in dark wood, with flat panels of white knobs in columns on both sides.',
    left: [{ d: 'pedal', cols: 1 }, { d: 'hw', cols: 2 }],
    right: [{ d: 'bw', cols: 2 }, { couplers: '*', cols: 1 }]
  },
  stralsund: {
    wood: 'painted', knob: 'face', jambs: 'flat',
    about: 'Three manuals set into the painted case, with round porcelain knobs in columns either side.',
    left: [{ d: 'pedal', cols: 3 }, { d: 'uw', cols: 3 }],
    right: [{ d: 'hw', cols: 3 }, { d: 'ow', cols: 3 }, { couplers: '*', cols: 1 }]
  },
  rotterdam: {
    wood: 'teak', knob: 'square', jambs: 'flat',
    about: 'Four manuals in the case, flanked by tall columns of square wooden drawstops on angled jambs.',
    left: [{ d: 'pedal', cols: 1 }, { d: 'rw', cols: 1 }, { d: 'hw', cols: 1 }],
    right: [{ d: 'bw', cols: 1 }, { d: 'bo', cols: 1 }, { d: 'ch', cols: 1 }, { couplers: '*', cols: 1 }]
  },
  'burea-church': {
    wood: 'pine', knob: 'face', jambs: 'flat',
    about: 'Three manuals in warm wood, with round knobs in columns on angled jambs and the couplers in a row below the keys.',
    left: [{ d: 'pedal', cols: 2 }, { d: 'sv', cols: 2 }],
    right: [{ d: 'hv', cols: 2 }, { d: 'bv', cols: 2 }],
    levers: '*'
  },
  'burea-chapel': {
    wood: 'pine', knob: 'face', jambs: 'flat',
    about: 'A small chapel organ: one manual and pedal, its few knobs in a single row.',
    above: [{ d: 'manual' }, { d: 'pedal' }, { couplers: '*' }]
  },
  norrfjarden: {
    wood: 'oak', knob: 'shank', cap: 'dark', jambs: 'flat',
    about: 'A copy of an early 1600s organ: black knobs with paper labels in columns beside three manuals.',
    left: [{ d: 'pedal', cols: 1 }, { d: 'ow', cols: 1 }, { d: 'rp', cols: 1 }],
    right: [{ d: 'hw', take: [0, 6], cols: 1 }, { d: 'hw', take: [6, 12], cols: 1 }, { couplers: '*', cols: 1 }]
  },
  wildervank: {
    wood: 'oak', knob: 'tab', jambs: 'flat',
    about: 'A detached oak console of 1913 with rows of tilting tablets over the two manuals, one row a division.',
    above: [{ d: 'pedal' }, { d: 'hw' }, { d: 'sw' }, { couplers: '*' }]
  },
  pekela: {
    wood: 'ebony', knob: 'shank', jambs: 'flat',
    about: 'Knobs in columns either side of two manuals, in the dark case of 1865.',
    left: [{ d: 'pedal', cols: 1 }, { d: 'bw', cols: 1 }],
    right: [{ d: 'hw', cols: 2 }, { couplers: '*', cols: 1 }]
  },
  ashton: {
    wood: 'oak', knob: 'face', jambs: 'flat',
    about: 'A console of 1953 set into the panelled oak case under a carved arch: four manuals between angled jambs of ivory knobs, three columns a side.',
    left: [{ d: 'sw', cols: 2 }, { d: 'pedal', cols: 2 }, { couplers: '*', cols: 2 }],
    right: [{ d: 'ch', cols: 2 }, { d: 'solo', cols: 2 }, { d: 'go', cols: 2 }]
  },
  luedingworth: {
    wood: 'oak', knob: 'shank', cap: 'dark', jambs: 'flat',
    about: 'Iron stop handles beside the keys in a plain oak case, as on North German organs of the 1600s.',
    left: [{ d: 'pedal', cols: 1 }],
    right: [{ d: 'rp', cols: 1 }]
  },
  noordbroek: {
    wood: 'oak', knob: 'shank', cap: 'dark', jambs: 'flat',
    about: 'Long iron stop handles in staggered columns either side of the keys, in the oak case of 1696.',
    left: [{ d: 'hw', take: [0, 2], cols: 1 }],
    right: [{ d: 'hw', take: [2, 4], cols: 1 }]
  }
};

export const consoleFor = (id) => CONSOLES[id] || null;
