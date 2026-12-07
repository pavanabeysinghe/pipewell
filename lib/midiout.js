// Keyboard speakers: notes sent over USB MIDI to a keyboard with its own sound (a Yamaha or a digital
// piano) instead of this device's speakers. The same approach as Scan Cleaner's sheet music player.
// MIDI access is asked for only when it is turned on; the choice is remembered in this browser.
const KEY = 'pw.midiout';
const PORT_KEY = 'pw.midiout-port'; // the output picked by hand, by name (this browser only)
let access = null;
let out = null;
let want = false;
let hush = false; // the keyboard's own voice off while this device's sound plays through it (USB audio)
let chosen = '';
const subs = new Set();
try { want = localStorage.getItem(KEY) === '1'; chosen = localStorage.getItem(PORT_KEY) || ''; } catch { want = false; }

// Software synths and loopbacks are not a keyboard's speakers.
const soft = (o) => /wavetable|through|thru|loopback|iac|microsoft gs|virtual|loopmidi/i.test(o.name || '');
// A keyboard's second port (Yamaha: "Digital Keyboard-2", "MIDIOUT2 (…)", "… Port 2") drives its
// MIDI socket or an app, not its own voices.
const second = (o) => /(-|\s)2\)?$|port\s*2|midiout\s*2|midi\s*out\s*2/i.test(o.name || '');
const keyboardish = (o) => /yamaha|digital (keyboard|piano)|clavinova|arius|psr|dgx|keyboard|piano|roland|casio|kawai|korg/i.test(`${o.manufacturer || ''} ${o.name || ''}`);
const tell = () => subs.forEach((f) => { try { f(); } catch {} });
const live = () => (access ? [...access.outputs.values()].filter((o) => o.state !== 'disconnected' && !soft(o)) : []);

// The output most likely to be the keyboard's own sound: the one picked by hand, then a port named
// like a keyboard that is plugged in (USB names its input and output alike), first port before second.
function rank(o) {
  if (chosen && o.name === chosen) return 100;
  const inputs = access ? [...access.inputs.values()].map((i) => (i.name || '').toLowerCase()) : [];
  const n = (o.name || '').toLowerCase();
  let s = 0;
  if (n && inputs.some((i) => i === n || i.includes(n) || n.includes(i))) s += 20;
  if (keyboardish(o)) s += 10;
  if (second(o)) s -= 15;
  return s;
}

function pick() {
  const outs = live();
  const next = outs.length ? outs.reduce((best, o) => (rank(o) > rank(best) ? o : best)) : null;
  if (localOff && localOff !== next) local(localOff, true);
  out = next;
  if ((want || hush) && out && localOff !== out) local(out, false);
  tell();
}

async function connect() {
  if (!navigator.requestMIDIAccess) throw new Error('no-midi');
  if (!access) {
    access = await navigator.requestMIDIAccess({ sysex: false });
    access.addEventListener('statechange', pick);
  }
  pick();
  return out;
}

const raw = (bytes) => { try { out.send(bytes); return true; } catch { return false; } };

// Local Control: whether the keyboard sounds its own keys. Off while its speakers play the organ, so
// a key sounds only through the drawn stops (a Yamaha has Local Control on at power-up, and a key
// would otherwise sound twice, or once with the wrong voice). Put back on whenever the page lets go.
let localOff = null; // the output told to stop sounding its own keys
function local(o, on) {
  if (!o) return;
  try { for (let ch = 0; ch < 16; ch++) o.send([0xb0 | ch, 122, on ? 127 : 0]); } catch {}
  localOff = on ? (localOff === o ? null : localOff) : o;
}
const handBack = () => { if (localOff) { midiOut.panic(); local(localOff, true); } };
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', handBack);
  // Back on the page from the browser's back/forward cache: the keys play the stops again.
  window.addEventListener('pageshow', (e) => { if (e.persisted && (want || hush) && out && out.state !== 'disconnected') local(out, false); });
}

export const midiOut = {
  supported: () => typeof navigator !== 'undefined' && Boolean(navigator.requestMIDIAccess),
  on: () => want,
  // The output in use, or null: notes then go to this device's speakers.
  port: () => (want && out && out.state !== 'disconnected' ? out : null),
  name: () => (out ? out.name || 'keyboard' : ''),
  // Every output that could be a keyboard, for choosing by hand when there is more than one.
  outputs: () => live().map((o) => ({ id: o.id, name: o.name || 'MIDI output' })),
  choose(id) {
    const o = live().find((x) => x.id === id);
    if (!o) return;
    if (out && out !== o) midiOut.panic();
    chosen = o.name || '';
    try { localStorage.setItem(PORT_KEY, chosen); } catch {}
    pick();
    midiOut.test();
  },
  async set(on) {
    want = Boolean(on);
    try { if (want) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch {}
    if (!want) { midiOut.panic(); if (localOff && !hush) local(localOff, true); tell(); return null; }
    try {
      const o = await connect();
      midiOut.test();
      return o;
    } catch (e) {
      want = false;
      try { localStorage.removeItem(KEY); } catch {}
      tell();
      throw e;
    }
  },
  // The organ's own sound goes to the keyboard as USB audio (lib/audioout.js): its keys must then
  // not sound its built-in voice too, so its Local Control goes off. Turning it off gives it back.
  async hush(on) {
    hush = Boolean(on);
    if (!hush) { if (localOff && !want) local(localOff, true); tell(); return; }
    try { await connect(); } catch { /* no MIDI: the keyboard's own voice stays on */ }
  },
  hushed: () => hush,
  // Turned on before: reconnect without asking again, only when the browser already allows it.
  restore() {
    if (!(want || hush) || !navigator.permissions?.query) return;
    if (access) { pick(); return; }
    navigator.permissions.query({ name: 'midi' }).then((p) => { if (p.state === 'granted') connect().catch(() => {}); }).catch(() => {});
  },
  send(bytes) {
    if (!midiOut.port()) return false;
    return raw(bytes);
  },
  // Choose a General MIDI voice on channel 1. Yamaha keyboards (XG) keep the bank of the voice last
  // chosen on the panel, so the bank is set to the GM one first, or the number lands on another voice.
  // Volume and expression go back to full in case an earlier app left them down.
  // channels: Map(program -> channel) from channelsFor, or one program number for channel 1.
  voice(channels) {
    if (!midiOut.port()) return false;
    const map = typeof channels === 'number' ? new Map([[channels, 0]]) : channels;
    let ok = true;
    for (const [program, ch] of map) {
      ok = raw([0xb0 | ch, 0, 0]) && raw([0xb0 | ch, 32, 0]) && raw([0xc0 | ch, program & 127]) && raw([0xb0 | ch, 7, 100]) && raw([0xb0 | ch, 11, 127]) && ok;
    }
    return ok;
  },
  // A short note when the speakers are turned on or changed, so it is clear the keyboard hears.
  test() {
    if (!midiOut.port()) return;
    const o = out;
    try {
      o.send([0x90, 72, 80]);
      setTimeout(() => { try { o.send([0x80, 72, 0]); } catch {} }, 350);
    } catch {}
  },
  // Leaving the organ page: the keyboard sounds its own keys again.
  release: handBack,
  // Every note let go, and the sustain pedal lifted.
  panic() {
    const o = out;
    if (!o) return;
    try {
      if (o.clear) o.clear();
      for (let ch = 0; ch < 16; ch++) { o.send([0xb0 | ch, 123, 0]); o.send([0xb0 | ch, 64, 0]); }
    } catch {}
  },
  listen(f) { subs.add(f); return () => subs.delete(f); }
};

// General MIDI voice for each kind of instrument, so the keyboard picks a matching sound.
export const PROGRAM = { 'Pipe organ': 19, Harpsichord: 6, Piano: 0, Synthesizer: 81, 'Tonewheel organ': 16, 'Electric piano': 4 };

// A keyboard has one voice per MIDI channel, so each family of stops gets a channel of its own with
// the nearest General MIDI voice: drawing a flute, a reed or a string then sounds different on the
// keyboard too. Pitches of the principal chorus and mixtures share the church organ voice.
const ORGAN_TONES = {
  principal: 19, mixture: 19, // Church Organ
  gedackt: 16, // Drawbar Organ: the nearest to a stopped flue
  flute: 73, // Flute
  string: 48, celeste: 49, // String Ensembles 1 and 2
  trumpet: 56, // Trumpet (Trombone for 16' and lower, below)
  oboe: 68 // Oboe
};
const SYNTH_TONES = { saw: 81, square: 80, pad: 89, sub: 38 };
export function programFor(type, stop) {
  if (type === 'Pipe organ' && stop && ORGAN_TONES[stop.tone] !== undefined) {
    return stop.tone === 'trumpet' && stop.footage >= 16 ? 57 : ORGAN_TONES[stop.tone];
  }
  if (type === 'Synthesizer' && stop && SYNTH_TONES[stop.tone] !== undefined) return SYNTH_TONES[stop.tone];
  return PROGRAM[type] ?? 19;
}
// Channels 1 to 16 without 10 (General MIDI drums), one per voice an instrument uses, in stop order.
export function channelsFor(inst) {
  const map = new Map();
  const free = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];
  for (const d of inst.divisions) {
    for (const st of d.stops) {
      const prog = programFor(inst.type, st);
      if (!map.has(prog) && map.size < free.length) map.set(prog, free[map.size]);
    }
  }
  if (!map.size) map.set(PROGRAM[inst.type] ?? 19, 0);
  return map; // program -> channel
}

// The pitch a stop sounds for a key: 16' an octave down, 4' an octave up, 2 2/3' a twelfth up.
export const sounding = (midi, footage = 8) => midi + Math.round(12 * Math.log2(8 / footage));
