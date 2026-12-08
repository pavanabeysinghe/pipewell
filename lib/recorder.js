// Record what the organ plays, on this device: the page's own sound (after volume and the limiter,
// so exactly what is heard, whichever output it goes to) is copied into memory as 16-bit stereo and
// saved as a WAV file to the device's downloads. Nothing is uploaded. Silence before the first note is
// left out. A recording stops by itself after LIMIT seconds (about 5 MB a minute at 44.1 kHz).
const LIMIT = 60 * 60;

const WORKLET = `class PwRec extends AudioWorkletProcessor {
  constructor() { super(); this.on = true; this.n = 0; this.l = new Float32Array(4096); this.r = new Float32Array(4096);
    this.port.onmessage = (e) => { if (e.data === 'stop') { this.flush(); this.on = false; this.port.postMessage('done'); } }; }
  flush() { if (!this.n) return; const l = this.l.slice(0, this.n), r = this.r.slice(0, this.n); this.n = 0; this.port.postMessage([l, r], [l.buffer, r.buffer]); }
  process(inputs) {
    const c = inputs[0];
    if (this.on && c && c.length) {
      const l = c[0], r = c[1] || c[0];
      for (let i = 0; i < l.length; i++) { this.l[this.n] = l[i]; this.r[this.n] = r[i]; if (++this.n === 4096) this.flush(); }
    }
    return this.on;
  }
}
registerProcessor('pw-rec', PwRec);`;

let loaded = null; // the context the worklet module was added to
let rec = null;    // the recording in progress

function wav(chunks, frames, rate) {
  const h = new DataView(new ArrayBuffer(44));
  const text = (o, s) => [...s].forEach((ch, i) => h.setUint8(o + i, ch.charCodeAt(0)));
  const bytes = frames * 4;
  text(0, 'RIFF'); h.setUint32(4, 36 + bytes, true); text(8, 'WAVE');
  text(12, 'fmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 2, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 4, true); h.setUint16(32, 4, true); h.setUint16(34, 16, true);
  text(36, 'data'); h.setUint32(40, bytes, true);
  return new Blob([h, ...chunks], { type: 'audio/wav' });
}

export const recorder = {
  supported: () => typeof window !== 'undefined' && Boolean(window.AudioContext || window.webkitAudioContext),
  active: () => Boolean(rec),
  seconds: () => (rec ? rec.frames / rec.rate : 0),
  // Did any sound arrive yet (silence before the first note is not kept)?
  heard: () => Boolean(rec && rec.started),

  // ctx: the AudioContext; source: the node carrying everything heard; onlimit: called if it stops by itself.
  async start(ctx, source, onlimit) {
    if (rec) return;
    const r = { ctx, rate: ctx.sampleRate, chunks: [], frames: 0, started: false, onlimit, nodes: [] };
    rec = r;
    const take = (l, rr) => {
      if (rec !== r) return;
      let from = 0;
      if (!r.started) {
        while (from < l.length && Math.abs(l[from]) < 1e-4 && Math.abs(rr[from]) < 1e-4) from++;
        if (from === l.length) return;
        r.started = true;
      }
      const n = l.length - from;
      const out = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) {
        const a = Math.max(-1, Math.min(1, l[from + i])), b = Math.max(-1, Math.min(1, rr[from + i]));
        out[i * 2] = a < 0 ? a * 0x8000 : a * 0x7fff;
        out[i * 2 + 1] = b < 0 ? b * 0x8000 : b * 0x7fff;
      }
      r.chunks.push(out);
      r.frames += n;
      if (r.frames >= LIMIT * r.rate && r.onlimit) r.onlimit();
    };
    // A silent path to the output keeps the recorder running in every browser.
    const mute = ctx.createGain();
    mute.gain.value = 0;
    mute.connect(ctx.destination);
    r.nodes.push(mute);
    if (ctx.audioWorklet && window.AudioWorkletNode) {
      try {
        if (loaded !== ctx) {
          const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
          try { await ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
          loaded = ctx;
        }
        if (rec !== r) return;
        const node = new AudioWorkletNode(ctx, 'pw-rec', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit' });
        node.port.onmessage = (e) => { if (Array.isArray(e.data)) take(e.data[0], e.data[1]); else if (e.data === 'done' && r.done) r.done(); };
        source.connect(node);
        node.connect(mute);
        r.node = node;
        r.source = source;
        return;
      } catch { /* fall back below */ }
    }
    const sp = ctx.createScriptProcessor(4096, 2, 2);
    sp.onaudioprocess = (e) => take(e.inputBuffer.getChannelData(0).slice(0), e.inputBuffer.getChannelData(1).slice(0));
    source.connect(sp);
    sp.connect(mute);
    r.node = sp;
    r.source = source;
  },

  // Stop and return the WAV file as { blob, seconds }, or null if nothing was heard.
  async stop() {
    const r = rec;
    if (!r) return null;
    if (r.node?.port) {
      await new Promise((ok) => { r.done = ok; r.node.port.postMessage('stop'); setTimeout(ok, 500); });
    }
    rec = null;
    try { r.source?.disconnect(r.node); } catch {}
    r.nodes.concat(r.node || []).forEach((n) => { try { n.disconnect(); } catch {} });
    if (!r.frames) return null;
    return { blob: wav(r.chunks, r.frames, r.rate), seconds: r.frames / r.rate };
  },

  // Save a file to the device's downloads.
  save(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
};

export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
