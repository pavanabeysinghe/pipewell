// Recorded instruments. Each rank (one organ stop, or one piano layer) is a single compressed file
// holding every sampled note one after another, plus a small JSON index of where each note starts,
// loops and ends. Files load only when a stop that needs them is drawn, and the service worker keeps
// them for offline use. Until a rank has loaded, the synthesised tone plays in its place.
//
// Index format (public/samples/<set>.json; the recordings sit in public/samples/<set>/):
//   { rate, marker, ranks: { <rank>: { file, notes: [[key, start, loopStart, loopEnd, end, relStart, relEnd], ...] } } }
// Positions are in samples at `rate`. Loop and release fields are 0 when a note has none.
// The file begins with a click at `marker`: decoders add a little silence at the start (MP3 encoder
// delay), and finding the click tells us exactly how much, so loop points stay sample accurate.

const BASE = '/samples/';
const index = new Map(); // set -> Promise<index json>
const ranks = new Map(); // "set/rank" -> { state, notes, buffer, promise }
const listeners = new Set();
let decoder = null;

export const onSamples = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const tell = () => listeners.forEach((fn) => { try { fn(); } catch {} });

function loadIndex(set) {
  if (!index.has(set)) {
    index.set(set, fetch(`${BASE}${set}.json`).then((r) => {
      if (!r.ok) throw new Error(`index ${r.status}`);
      return r.json();
    }));
    index.get(set).catch(() => index.delete(set));
  }
  return index.get(set);
}

// Decoding happens in an offline context at the recording's rate, so it can start before the first
// click (browsers only allow a playing AudioContext after one) and loop points stay in whole samples.
function decode(data, rate) {
  if (!decoder) {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    decoder = new Offline(2, 1, rate);
  }
  return new Promise((resolve, reject) => {
    const p = decoder.decodeAudioData(data, resolve, reject);
    if (p?.catch) p.catch(reject);
  });
}

// The loudest sample near the start is the click: its position minus where it was written is the delay.
function delayOf(buffer, marker) {
  const data = buffer.getChannelData(0);
  const end = Math.min(data.length, marker * 4 + 4096);
  let best = 0, at = marker;
  for (let i = 0; i < end; i++) {
    const v = Math.abs(data[i]);
    if (v > best) { best = v; at = i; }
  }
  return at - marker;
}

// Recordings begin at the first trace of sound, often 10 to 50 ms before the pipe speaks. Start at the
// first sample within 30 dB of the attack's peak instead, so the note sounds as soon as the key goes down.
function speaks(buffer, from) {
  const end = Math.min(buffer.length, from + Math.round(buffer.sampleRate * 0.3));
  const level = new Float32Array(Math.max(0, end - from));
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const d = buffer.getChannelData(c);
    for (let i = from; i < end; i++) level[i - from] = Math.max(level[i - from], Math.abs(d[i]));
  }
  const peak = level.reduce((a, b) => Math.max(a, b), 0);
  const at = level.findIndex((v) => v >= peak * 0.03);
  return from + Math.max(0, at - Math.round(buffer.sampleRate * 0.001));
}

// Phones and tablets keep recordings in mono: half the memory, so a full organ still fits.
const lean = typeof navigator !== 'undefined' && (/iPhone|iPad|Android|Mobile/.test(navigator.userAgent)
  || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) || (navigator.deviceMemory || 8) <= 4);

const BUDGET = 400e6; // bytes of decoded audio kept in stereo
let held = 0;

function mono(buffer) {
  const out = new AudioBuffer({ length: buffer.length, numberOfChannels: 1, sampleRate: buffer.sampleRate });
  const a = buffer.getChannelData(0), b = buffer.getChannelData(1), m = out.getChannelData(0);
  for (let i = 0; i < m.length; i++) m[i] = (a[i] + b[i]) * 0.5;
  return out;
}

export function rankState(pack) {
  return ranks.get(pack)?.state || 'none';
}

export function loadRank(pack) {
  let r = ranks.get(pack);
  if (r && r.state !== 'failed') return r.promise;
  const [set, name] = pack.split('/');
  r = { state: 'loading' };
  ranks.set(pack, r);
  tell();
  r.promise = (async () => {
    const idx = await loadIndex(set);
    const info = idx.ranks[name];
    if (!info) throw new Error(`no rank ${pack}`);
    const res = await fetch(`${BASE}${set}/${info.file}`);
    if (!res.ok) throw new Error(`rank ${res.status}`);
    let buffer = await decode(await res.arrayBuffer(), idx.rate);
    const shift = delayOf(buffer, idx.marker);
    // Mono on phones, and once a large registration has used a lot of memory on any device.
    if (buffer.numberOfChannels > 1 && (lean || held > BUDGET)) buffer = mono(buffer);
    held += buffer.length * buffer.numberOfChannels * 4;
    const sec = (n) => (n + shift) / idx.rate;
    r.buffer = buffer;
    r.notes = info.notes.map(([key, start, ls, le, end, rs, re]) => ({
      key, start: sec(Math.min(speaks(buffer, start + shift) - shift, le > ls ? ls : end)), end: sec(end), loop: le > ls ? [sec(ls), sec(le)] : null,
      release: re > rs ? [sec(rs), sec(re)] : null
    }));
    r.tune = info.tune || 0;
    r.gain = info.gain ?? 1;
    r.state = 'ready';
    tell();
  })().catch((err) => {
    r.state = 'failed';
    tell();
    console.warn('Pipewell: could not load sound', pack, err);
  });
  return r.promise;
}

// The nearest recorded note and how far to retune it, in semitones.
export function sampleFor(pack, midi) {
  const r = ranks.get(pack);
  if (r?.state !== 'ready') return null;
  let best = r.notes[0];
  for (const n of r.notes) if (Math.abs(n.key - midi) < Math.abs(best.key - midi)) best = n;
  // Beyond the recorded compass a rank stays silent rather than stretching a pipe out of shape.
  if (Math.abs(midi - best.key) > 4) return { far: true };
  return { rank: r, note: best, semitones: midi - best.key - r.tune / 100 };
}

// Loading progress for the stops an instrument currently has drawn.
export function progress(packs) {
  const list = [...new Set(packs)];
  const ready = list.filter((p) => rankState(p) === 'ready').length;
  const failed = list.filter((p) => rankState(p) === 'failed').length;
  return { total: list.length, ready, failed };
}
