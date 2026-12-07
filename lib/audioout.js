// Organ sound through the keyboard: this device's own sound (the recorded pipes, at full quality)
// played on the keyboard's speakers, by a cable from the headphone socket to its AUX IN, or over
// USB on keyboards that are also a USB audio device. The output can be chosen with
// AudioContext.setSinkId (Chrome, Edge, Opera); otherwise the system's own output is used.
// Speaker names are hidden until the page may use the microphone; it is asked for only when the list
// is opened, only to read the names, and nothing is recorded. The choice is remembered by name.
const KEY = 'pw.audioout';
let want = false;
let label = '';
let picked = ''; // deviceId chosen by hand (stable for this site in Chrome), '' for the system output
let ctx = null;
let found = null; // { deviceId, label } in use, or null
const subs = new Set();
const save = () => { try { if (want) localStorage.setItem(KEY, JSON.stringify({ label, picked })); else localStorage.removeItem(KEY); } catch {} };
try {
  const v = localStorage.getItem(KEY);
  want = v !== null;
  if (v) ({ label = '', picked = '' } = JSON.parse(v));
} catch { want = false; }
const tell = () => subs.forEach((f) => { try { f(); } catch {} });

// Outputs that are a keyboard or digital piano rather than the laptop's own speakers or headphones.
const keyboardish = (l) => /yamaha|digital (keyboard|piano)|clavinova|arius|psr|dgx|ydp|p-\d{2,3}|keyboard|piano|casio|roland|kawai|korg/i.test(l || '');

async function outputs(ask) {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  let list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audiooutput');
  if (ask && list.length && list.every((d) => !d.label) && navigator.mediaDevices.getUserMedia) {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach((t) => t.stop());
      list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audiooutput');
    } catch { /* names stay hidden */ }
  }
  return list.filter((d) => d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications');
}

async function apply(ask) {
  if (!ctx || !ctx.setSinkId) { found = null; tell(); return; }
  if (!want) {
    found = null;
    try { if (ctx.sinkId) await ctx.setSinkId(''); } catch {}
    tell();
    return;
  }
  const list = await outputs(ask);
  const d = list.find((x) => picked && x.deviceId === picked) || list.find((x) => label && x.label === label)
    || (picked || label ? null : list.find((x) => x.label && keyboardish(x.label))) || null;
  found = d ? { deviceId: d.deviceId, label: d.label } : null;
  try { await ctx.setSinkId(found ? found.deviceId : ''); } catch { found = null; try { await ctx.setSinkId(''); } catch {} }
  tell();
}

if (typeof navigator !== 'undefined' && navigator.mediaDevices?.addEventListener) {
  navigator.mediaDevices.addEventListener('devicechange', () => { if (want) apply(false); });
}

export const audioOut = {
  supported: () => typeof window !== 'undefined' && Boolean(window.AudioContext?.prototype?.setSinkId),
  on: () => want,
  // The keyboard output in use, or null (this device's speakers).
  device: () => found,
  // The output asked for: a deviceId, or '' for the system's own output.
  picked: () => (found ? found.deviceId : ''),
  canChoose: () => typeof window !== 'undefined' && Boolean(window.AudioContext?.prototype?.setSinkId),
  // Every output the browser names, for choosing by hand.
  async list(ask) { return (await outputs(ask)).map((d, i) => ({ deviceId: d.deviceId, label: d.label || `Output ${i + 1}` })); },
  // The page's audio, once it exists (the engine makes it on the first key press).
  attach(c) { if (c && c !== ctx) { ctx = c; if (want) apply(false); } },
  async set(on) {
    want = Boolean(on);
    save();
    await apply(false);
    return found;
  },
  async choose(deviceId) {
    const d = deviceId ? (await outputs(false)).find((x) => x.deviceId === deviceId) : null;
    if (deviceId && !d) return;
    label = d ? d.label || '' : '';
    picked = d ? d.deviceId : '';
    save();
    await apply(false);
  },
  listen(f) { subs.add(f); return () => subs.delete(f); }
};
