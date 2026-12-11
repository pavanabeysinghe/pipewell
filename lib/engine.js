// Web Audio engine. Recorded ranks (see samples.js) play from samples once loaded; everything else, and
// a recorded rank that is still loading, is synthesised: sustained tones use periodic waves, harpsichord
// and piano are computed per note.
import { sampleFor, loadRank } from './samples';

const HARMONICS = {
  principal: [1, 0.55, 0.32, 0.2, 0.13, 0.08, 0.05, 0.03],
  flute: [1, 0.12, 0.07, 0.02],
  gedackt: [1, 0.02, 0.18, 0.01, 0.06],
  string: [0.7, 0.65, 0.55, 0.45, 0.36, 0.28, 0.22, 0.17, 0.12, 0.09, 0.07, 0.05],
  celeste: [0.7, 0.6, 0.5, 0.4, 0.3, 0.22, 0.16, 0.1],
  trumpet: [0.8, 0.9, 0.85, 0.7, 0.55, 0.42, 0.32, 0.24, 0.18, 0.13, 0.09, 0.06],
  oboe: [0.4, 0.7, 1, 0.75, 0.4, 0.25, 0.18, 0.1, 0.06],
  mixture: [0, 0, 0.8, 0.9, 0, 0.7, 0, 0.8, 0, 0, 0, 0.5, 0, 0, 0, 0.4],
  pad: [1, 0.5, 0.33, 0.12, 0.08]
};
const PLUCKED = new Set(['harpsi', 'harpsiBright', 'lute', 'piano']);

export const frequency = (midi, footage = 8, a4 = 440) => a4 * Math.pow(2, (midi - 69) / 12) * (8 / footage);

export class Engine {
  constructor() {
    this.voices = new Map();
    this.waves = new Map();
    this.buffers = new Map();
    this.settings = { volume: 0.7, swell: 1, reverb: 0.3, tremulant: false, a4: 440 };
  }

  // Browsers only allow sound after a click or key press, so this runs on the first one.
  start() {
    if (!this.ctx) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      this.ctx = ctx;
      this.master = ctx.createGain();
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.ratio.value = 12;
      this.master.connect(limiter).connect(ctx.destination);
      this.out = limiter; // everything heard, for the recorder (lib/recorder.js)

      this.bus = ctx.createGain();
      this.dry = ctx.createGain();
      this.wet = ctx.createGain();
      const convolver = ctx.createConvolver();
      convolver.buffer = this.impulse(2.8);
      this.bus.connect(this.dry).connect(this.master);
      this.bus.connect(convolver).connect(this.wet).connect(this.master);

      // Enclosed (swell) division: filter, volume and the tremulant.
      this.box = ctx.createBiquadFilter();
      this.box.type = 'lowpass';
      this.boxGain = ctx.createGain();
      this.trem = ctx.createGain();
      this.box.connect(this.boxGain).connect(this.trem).connect(this.bus);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 5.4;
      this.tremDepth = ctx.createGain();
      this.tremDepth.gain.value = 0;
      lfo.connect(this.tremDepth).connect(this.trem.gain);
      lfo.start();
      this.apply(this.settings);
      if (this.onstart) this.onstart(ctx);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  apply(settings) {
    Object.assign(this.settings, settings);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const { volume, swell, reverb, tremulant } = this.settings;
    this.master.gain.setTargetAtTime(volume, t, 0.02);
    this.wet.gain.setTargetAtTime(reverb, t, 0.05);
    this.dry.gain.setTargetAtTime(1 - reverb * 0.35, t, 0.05);
    this.box.frequency.setTargetAtTime(700 * Math.pow(2, swell * 4.5), t, 0.03);
    this.boxGain.gain.setTargetAtTime(0.3 + 0.7 * swell, t, 0.03);
    this.tremDepth.gain.setTargetAtTime(tremulant ? 0.22 : 0, t, 0.05);
  }

  impulse(seconds) {
    const rate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(2, Math.floor(rate * seconds), rate);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3) * 0.35;
      }
    }
    return buffer;
  }

  wave(tone) {
    if (!this.waves.has(tone)) {
      const h = HARMONICS[tone];
      const real = new Float32Array(h.length + 1);
      const imag = new Float32Array(h.length + 1);
      h.forEach((v, i) => (imag[i + 1] = v));
      this.waves.set(tone, this.ctx.createPeriodicWave(real, imag));
    }
    return this.waves.get(tone);
  }

  // A struck or plucked string: decaying harmonics, higher ones fading faster.
  pluck(tone, freq) {
    const key = `${tone}:${freq.toFixed(2)}`;
    if (this.buffers.has(key)) return this.buffers.get(key);
    const rate = this.ctx.sampleRate;
    const piano = tone === 'piano';
    const seconds = piano ? Math.min(6, 2 + 600 / freq) : tone === 'lute' ? 1.2 : 2.8;
    const buffer = this.ctx.createBuffer(1, Math.floor(rate * seconds), rate);
    const data = buffer.getChannelData(0);
    const count = Math.min(piano ? 10 : 24, Math.floor(rate / 2.2 / freq));
    for (let n = 1; n <= count; n++) {
      const amp = piano ? 1 / Math.pow(n, 1.8) : tone === 'harpsiBright' ? 0.75 / Math.pow(n, 0.65)
        : tone === 'lute' ? 1 / Math.pow(n, 1.5) : 0.9 / Math.pow(n, 0.9);
      const decay = (piano ? 4.2 : tone === 'lute' ? 1.8 : 3.6) / seconds * (1 + n * (tone === 'lute' ? 0.9 : 0.22));
      // Strings are slightly inharmonic: each partial sits a little sharp.
      const step = (2 * Math.PI * freq * n * Math.sqrt(1 + 0.00012 * n * n)) / rate;
      const fade = Math.exp(-decay / rate);
      let env = amp * 0.45;
      for (let i = 0; i < data.length && env > 0.00005; i++) {
        data[i] += Math.sin(step * i) * env;
        env *= fade;
      }
    }
    const attack = Math.floor(rate * (piano ? 0.004 : 0.001));
    for (let i = 0; i < attack; i++) data[i] *= i / attack;
    if (this.buffers.size > 300) this.buffers.delete(this.buffers.keys().next().value);
    this.buffers.set(key, buffer);
    return buffer;
  }

  // Start loading the recordings that these stops use.
  preload(stops) {
    for (const stop of stops) {
      if (stop.pack) loadRank(stop.pack);
      if (stop.below) loadRank(stop.below[1]);
    }
  }

  // A recorded note: attack, then the sustain loop until the key is let go, then the recorded release,
  // which carries the room's own reverberation.
  sampled(key, stop, midi, found, enclosed) {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const { note, rank, semitones } = found;
    const rate = Math.pow(2, semitones / 12) * (this.settings.a4 / 440);
    const level = stop.vol * rank.gain * 0.5;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t); // the attack now starts mid-sound (samples.js), so fade in over 2 ms
    gain.gain.linearRampToValueAtTime(level, t + 0.002);
    const src = ctx.createBufferSource();
    src.buffer = rank.buffer;
    src.playbackRate.value = rate;
    if (note.loop) {
      src.loop = true;
      src.loopStart = note.loop[0];
      src.loopEnd = note.loop[1];
      src.start(t, note.start);
    } else {
      src.start(t, note.start, note.end - note.start);
    }
    src.connect(gain);
    const dest = enclosed ? this.box : this.bus;
    gain.connect(dest);
    this.voices.set(key, { gain, out: gain, sources: [src], release: stop.damp ?? 0.08, recorded: { rank, note, rate, level, dest } });
  }

  noteOn(key, { stop, midi }, enclosed) {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    if (stop.pack) {
      if (stop.from && midi < stop.from) return; // a rank that has no pipes this low
      const pack = stop.below && midi < stop.below[0] ? stop.below[1] : stop.pack;
      const found = sampleFor(pack, midi + (stop.at || 0));
      if (found) return found.far ? undefined : this.sampled(key, stop, midi, found, enclosed);
      loadRank(pack);
    }
    const freq = frequency(midi, stop.footage, this.settings.a4);
    if (freq > ctx.sampleRate / 2.3) return;
    const gain = ctx.createGain();
    const sources = [];
    let out = gain;
    let release = 0.12;
    const level = stop.vol * 0.09 * Math.min(1.25, Math.pow(260 / freq, 0.18));

    if (PLUCKED.has(stop.tone)) {
      const src = ctx.createBufferSource();
      src.buffer = this.pluck(stop.tone, freq);
      src.connect(gain);
      sources.push(src);
      gain.gain.value = level * 3;
      release = stop.tone === 'piano' ? 0.25 : 0.09;
    } else {
      const analog = ['saw', 'square', 'sub', 'pad'].includes(stop.tone);
      const detunes = stop.tone === 'celeste' ? [0, 11] : stop.tone === 'pad' ? [-9, 9] : stop.tone === 'saw' ? [-4, 4] : [(midi % 5) - 2];
      for (const cents of detunes) {
        const osc = ctx.createOscillator();
        if (stop.tone === 'saw') osc.type = 'sawtooth';
        else if (stop.tone === 'square') osc.type = 'square';
        else if (stop.tone === 'sub') osc.type = 'triangle';
        else osc.setPeriodicWave(this.wave(stop.tone));
        osc.frequency.value = freq;
        osc.detune.value = cents;
        osc.connect(gain);
        sources.push(osc);
      }
      const attack = stop.tone === 'pad' ? 0.35 : freq < 100 ? 0.09 : 0.035;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(level / Math.sqrt(detunes.length), t + attack);
      if (analog) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.value = stop.tone === 'saw' ? 4 : 0.7;
        filter.frequency.setValueAtTime(Math.min(12000, freq * 10), t);
        filter.frequency.setTargetAtTime(Math.min(9000, freq * 3.5), t, 0.25);
        gain.connect(filter);
        out = filter;
        release = stop.tone === 'pad' ? 0.6 : 0.18;
      }
    }
    out.connect(enclosed ? this.box : this.bus);
    sources.forEach((src) => src.start(t));
    this.voices.set(key, { gain, out, sources, release });
  }

  noteOff(key) {
    const v = this.voices.get(key);
    if (!v) return;
    this.voices.delete(key);
    const t = this.ctx.currentTime;
    const rec = v.recorded;
    if (rec?.note.release) {
      // Fade the held sound out quickly while the recorded release takes over.
      const [from, to] = rec.note.release;
      const tail = this.ctx.createBufferSource();
      tail.buffer = rec.rank.buffer;
      tail.playbackRate.value = rec.rate;
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(0, t);
      tg.gain.linearRampToValueAtTime(rec.level, t + 0.02);
      tail.connect(tg).connect(rec.dest);
      tail.start(t, from, to - from);
      tail.onended = () => tg.disconnect();
      v.release = 0.05;
    }
    v.gain.gain.cancelScheduledValues(t);
    v.gain.gain.setValueAtTime(v.gain.gain.value, t);
    v.gain.gain.setTargetAtTime(0, t, v.release / 3);
    v.sources.forEach((src) => src.stop(t + v.release * 2.5));
    v.sources[0].onended = () => v.out.disconnect();
  }

  // Start what is newly wanted and release what is no longer wanted.
  sync(wanted, enclosedDivisions) {
    if (!this.ctx) return;
    for (const key of [...this.voices.keys()]) if (!wanted.has(key)) this.noteOff(key);
    for (const [key, voice] of wanted) {
      if (!this.voices.has(key)) this.noteOn(key, voice, enclosedDivisions.has(voice.division));
    }
  }

  stopAll() {
    for (const key of [...this.voices.keys()]) this.noteOff(key);
  }
}

let shared;
export const engine = () => {
  if (!shared) {
    shared = new Engine();
    if (typeof window !== 'undefined') window.__pipewell = shared; // for tests and the browser console
  }
  return shared;
};
