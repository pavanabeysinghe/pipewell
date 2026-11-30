// Keyboard speakers: notes sent over USB MIDI to a keyboard with its own sound (a Yamaha or a digital
// piano) instead of this device's speakers. The same approach as Scan Cleaner's sheet music player.
// MIDI access is asked for only when it is turned on; the choice is remembered in this browser.
const KEY = 'pw.midiout';
let access = null;
let out = null;
let want = false;
const subs = new Set();
try { want = localStorage.getItem(KEY) === '1'; } catch { want = false; }

// Software synths and loopbacks are not a keyboard's speakers.
const soft = (o) => /wavetable|through|thru|loopback|iac|microsoft gs/i.test(o.name || '');
const tell = () => subs.forEach((f) => { try { f(); } catch {} });

function pick() {
  const outs = access ? [...access.outputs.values()].filter((o) => o.state !== 'disconnected') : [];
  out = outs.find((o) => !soft(o)) || null;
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

export const midiOut = {
  supported: () => typeof navigator !== 'undefined' && Boolean(navigator.requestMIDIAccess),
  on: () => want,
  // The output in use, or null: notes then go to this device's speakers.
  port: () => (want && out && out.state !== 'disconnected' ? out : null),
  name: () => (out ? out.name || 'keyboard' : ''),
  async set(on) {
    want = Boolean(on);
    try { if (want) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch {}
    if (!want) { midiOut.panic(); tell(); return null; }
    try { return await connect(); } catch (e) {
      want = false;
      try { localStorage.removeItem(KEY); } catch {}
      tell();
      throw e;
    }
  },
  // Turned on before: reconnect without asking again, only when the browser already allows it.
  restore() {
    if (!want || access || !navigator.permissions?.query) return;
    navigator.permissions.query({ name: 'midi' }).then((p) => { if (p.state === 'granted') connect().catch(() => {}); }).catch(() => {});
  },
  send(bytes) {
    const o = midiOut.port();
    if (!o) return false;
    try { o.send(bytes); return true; } catch { return false; }
  },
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

// The pitch a stop sounds for a key: 16' an octave down, 4' an octave up, 2 2/3' a twelfth up.
export const sounding = (midi, footage = 8) => midi + Math.round(12 * Math.log2(8 / footage));
