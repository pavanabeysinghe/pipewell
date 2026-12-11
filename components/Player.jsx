'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { findInstrument, allIds, SOURCES } from '../lib/instruments';
import { onSamples, progress } from '../lib/samples';
import { engine } from '../lib/engine';
import { route } from '../lib/routing';
import { DEMOS, schedule } from '../lib/demos';
import { loadMappings, saveMappings, divisionFor, parse } from '../lib/midi';
import { midiOut, channelsFor, programFor, sounding as pitchOf } from '../lib/midiout';
import { audioOut } from '../lib/audioout';
import { recorder, clock } from '../lib/recorder';
import Keyboard from './Keyboard';
import Console from './Console';
import { tap } from '../lib/tap';
import { consoleFor } from '../lib/consoles';

// Computer keys: the lower rows play the first manual, the upper rows the second (or an octave higher).
const LOWER = ['KeyZ', 'KeyS', 'KeyX', 'KeyD', 'KeyC', 'KeyV', 'KeyG', 'KeyB', 'KeyH', 'KeyN', 'KeyJ', 'KeyM', 'Comma', 'KeyL', 'Period', 'Semicolon', 'Slash'];
const UPPER = ['KeyQ', 'Digit2', 'KeyW', 'Digit3', 'KeyE', 'KeyR', 'Digit5', 'KeyT', 'Digit6', 'KeyY', 'Digit7', 'KeyU', 'KeyI', 'Digit9', 'KeyO', 'Digit0', 'KeyP'];

// Sheet music: Scan Cleaner's practice tool (pavan.website, the sister site) reads a PDF, photos or a
// MusicXML file on the device, in a frame on this page, and sends the notes here as MIDI messages, each
// with how long until it should sound. They play on the first manual with the stops that are drawn.
const SCORE_SITE = 'https://pavan.website';
const SCORE_URL = `${SCORE_SITE}/practice?embed=pipewell`;

const stored = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const store = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

// Wide landscape screens (16:9, 16:10) play the organ as a console: jambs either side of the keys,
// filling the screen, with the presets on a rail above.
const STAGE = '(min-width: 1200px) and (min-aspect-ratio: 4/3)';
function useMedia(query) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const m = matchMedia(query);
    const set = () => setMatch(m.matches);
    set();
    m.addEventListener('change', set);
    return () => m.removeEventListener('change', set);
  }, [query]);
  return match;
}

export default function Player({ id }) {
  const inst = useMemo(() => findInstrument(id), [id]);
  const layout = consoleFor(inst.id);
  const wide = useMedia(STAGE);
  const stage = wide && Boolean(layout);
  const saved = useMemo(() => stored(`pw.organ.${inst.id}`, {}), [inst]);
  const valid = useMemo(() => new Set(allIds(inst)), [inst]);

  const [on, setOn] = useState(() => new Set((saved.on || inst.defaults).filter((x) => valid.has(x))));
  const [levels, setLevels] = useState(saved.levels || {});
  const [settings, setSettings] = useState({ volume: 0.7, swell: 1, reverb: inst.reverb, tremulant: false, a4: 440, ...saved.settings });
  const [autoPedal, setAutoPedal] = useState(Boolean(saved.autoPedal));
  const [transpose, setTranspose] = useState(0);
  const [shift, setShift] = useState(() => saved.shift || {}); // per-manual transpose, in semitones
  const [memories, setMemories] = useState(saved.memories || {});
  const [setting, setSetting] = useState(false);
  const [active, setActive] = useState('');
  // Key colours live outside React state, so a key press redraws only the keys, not the whole page.
  const lit = useRef({ now: {}, subs: new Set() }).current;
  const [playing, setPlaying] = useState(null);
  const [midi, setMidi] = useState({ state: 'off', inputs: [] });
  const [mapping, setMapping] = useState(() => loadMappings()[inst.id] || {});
  const [learning, setLearning] = useState(null);
  const [tuneLevels, setTuneLevels] = useState(Boolean(saved.tuneLevels)); // show a level slider under each stop
  const [dock, setDock] = useState(saved.dock ?? true); // touch laptops: keys docked at the bottom of the screen

  const held = useRef(new Map()); // division -> Map(note -> number of things holding it)
  const sustained = useRef(new Set()); // "division:note" released while the sustain pedal was down
  const sustain = useRef(false);
  const timers = useRef([]);
  const access = useRef(null);
  const connecting = useRef(false);
  const live = useRef({});
  const sent = useRef(new Map()); // "channel:pitch" now held down on the keyboard's own speakers
  const [speakers, setSpeakers] = useState({ want: false, name: '' });

  const update = useCallback(() => {
    const { on, autoPedal, levels, shift } = live.current;
    const notes = new Map([...held.current].map(([d, m]) => [d, new Set(m.keys())]));
    const result = route(inst, notes, on, autoPedal, shift);
    for (const voice of result.voices.values()) {
      voice.stop = { ...voice.stop, vol: voice.stop.vol * (levels[voice.stop.id] ?? 1) };
    }
    const enclosed = new Set(inst.divisions.filter((d) => d.enclosed).map((d) => d.id));
    if (midiOut.port()) {
      // Keyboard speakers: the drawn stops and couplers decide which pitches the keyboard plays.
      // Its Local Control is off meanwhile (lib/midiout.js), so its own keys sound only this way too.
      // Each family of stops plays on its own channel and voice (see channelsFor in lib/midiout.js).
      engine().sync(new Map(), enclosed);
      const channels = channelsFor(inst);
      const want = new Map(); // "channel:pitch" -> [channel, pitch, velocity]
      for (const v of result.voices.values()) {
        const p = pitchOf(v.midi, v.stop.footage);
        const ch = channels.get(programFor(inst.type, v.stop)) ?? 0;
        if (p < 0 || p > 127) continue;
        const vel = Math.max(30, Math.min(127, Math.round(40 + 70 * Math.min(1.2, v.stop.vol))));
        const k = `${ch}:${p}`;
        if (!want.has(k) || want.get(k)[2] < vel) want.set(k, [ch, p, vel]);
      }
      for (const [k, [ch, p]] of sent.current) if (!want.has(k)) midiOut.send([0x80 | ch, p, 0]);
      for (const [k, [ch, p, vel]] of want) if (!sent.current.has(k)) midiOut.send([0x90 | ch, p, vel]);
      sent.current = want;
    } else {
      if (sent.current.size) { midiOut.panic(); sent.current = new Map(); }
      engine().sync(result.voices, enclosed);
    }
    lit.now = result.lit;
    lit.subs.forEach((f) => f());
  }, [inst, lit]);

  const down = useCallback((division, note) => {
    engine().start();
    if (!held.current.has(division)) held.current.set(division, new Map());
    const notes = held.current.get(division);
    const key = `${division}:${note}`;
    if (sustained.current.delete(key)) {
      // Struck again while sustained: sound it afresh.
      notes.delete(note);
      update();
    }
    notes.set(note, (notes.get(note) || 0) + 1);
    update();
  }, [update]);

  const up = useCallback((division, note) => {
    const notes = held.current.get(division);
    if (!notes?.has(note)) return;
    const count = notes.get(note) - 1;
    if (count > 0) notes.set(note, count);
    else if (sustain.current) { notes.set(note, 0); sustained.current.add(`${division}:${note}`); }
    else notes.delete(note);
    update();
  }, [update]);

  const pedalDown = useCallback((value) => {
    sustain.current = value;
    if (value) return;
    for (const key of sustained.current) {
      const [division, note] = key.split(':');
      held.current.get(division)?.delete(Number(note));
    }
    sustained.current.clear();
    update();
  }, [update]);

  const releaseAll = useCallback(() => {
    held.current.clear();
    sustained.current.clear();
    sustain.current = false;
    update();
  }, [update]);

  const stopDemo = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPlaying(null);
    releaseAll();
  }, [releaseAll]);

  // Keep the sound in step with the console, and remember it for next time.
  useEffect(() => {
    live.current = { on, autoPedal, levels, transpose, mapping, learning, shift };
    engine().apply(settings);
    update();
    store(`pw.organ.${inst.id}`, { on: [...on], levels, settings, autoPedal, memories, shift, tuneLevels, dock });
  }, [on, autoPedal, levels, settings, memories, transpose, mapping, learning, shift, tuneLevels, dock, inst, update]);

  // Recorded stops: fetch the samples for whatever is drawn, and show how far loading has got.
  const [loading, setLoading] = useState(null);
  useEffect(() => {
    const drawn = inst.divisions.flatMap((d) => d.stops).filter((x) => x.pack && on.has(x.id));
    engine().preload(drawn);
    const check = () => setLoading(drawn.length ? progress(drawn.map((x) => x.pack)) : null);
    check();
    return onSamples(check);
  }, [inst, on]);

  // On a wide screen the console fills the rest of the window, so stops and keys show together.
  useEffect(() => {
    if (!stage) return undefined;
    const el = document.querySelector('.console.staged');
    if (!el) return undefined;
    const fit = () => {
      const top = el.getBoundingClientRect().top + scrollY;
      el.style.setProperty('--fit', `${Math.max(560, innerHeight - top - 14)}px`);
    };
    fit();
    addEventListener('resize', fit);
    const ro = new ResizeObserver(fit);
    ro.observe(document.querySelector('.player .page-head'));
    return () => { removeEventListener('resize', fit); ro.disconnect(); };
  }, [stage, inst]);

  useEffect(() => {
    document.title = `${inst.name} | Pipewell`;
    try { localStorage.setItem('pw.last', inst.id); } catch {}
  }, [inst]);

  useEffect(() => {
    const manuals = inst.divisions.filter((d) => !d.pedal);
    const pressed = new Map();
    const keydown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, select, textarea')) return;
      if (e.code === 'Space' && inst.sustain) { e.preventDefault(); return pedalDown(true); }
      if (e.code === 'Escape') return stopDemo();
      const low = LOWER.indexOf(e.code);
      const high = UPPER.indexOf(e.code);
      if (low < 0 && high < 0) return;
      e.preventDefault();
      if (e.repeat || pressed.has(e.code)) return;
      const division = low >= 0 ? manuals[0] : manuals[1] || manuals[0];
      const base = low >= 0 ? 48 : manuals[1] ? 60 : 64 - 4;
      const note = base + (low >= 0 ? low : high) + live.current.transpose;
      if (note < division.range[0] || note > division.range[1]) return;
      pressed.set(e.code, [division.id, note]);
      down(division.id, note);
    };
    const keyup = (e) => {
      if (e.code === 'Space' && inst.sustain) return pedalDown(false);
      const was = pressed.get(e.code);
      if (was) { pressed.delete(e.code); up(...was); }
    };
    const blur = () => { pressed.clear(); if (!timers.current.length) releaseAll(); };
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', blur);
    };
  }, [inst, down, up, pedalDown, releaseAll, stopDemo]);

  // Record: what is heard is kept on this device and saved as a WAV file when stopped.
  const [rec, setRec] = useState({ on: false, secs: 0, note: '' });
  const recName = useRef('');
  const stopRecording = useCallback(async () => {
    const got = await recorder.stop();
    if (got) {
      recorder.save(got.blob, recName.current);
      setRec({ on: false, secs: 0, note: `Saved ${clock(got.seconds)}` });
    } else setRec({ on: false, secs: 0, note: 'Nothing played' });
    setTimeout(() => setRec((r) => (r.on ? r : { ...r, note: '' })), 4000);
  }, []);
  const toggleRecording = async () => {
    if (recorder.active()) return stopRecording();
    const e = engine();
    e.start();
    const d = new Date(), two = (n) => String(n).padStart(2, '0');
    recName.current = `${inst.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w .,()'-]+/g, ' ').trim()} ${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}.${two(d.getMinutes())}.wav`;
    setRec({ on: true, secs: 0, note: '' });
    await recorder.start(e.ctx, e.out, () => stopRecording());
  };
  useEffect(() => {
    if (!rec.on) return undefined;
    const t = setInterval(() => setRec((r) => (r.on ? { ...r, secs: recorder.seconds() } : r)), 500);
    return () => clearInterval(t);
  }, [rec.on]);
  // Leaving the organ while recording still saves what was played.
  useEffect(() => () => { if (recorder.active()) stopRecording(); }, [stopRecording]);

  // Organ sound on the keyboard: the chosen output, kept when it was on before.
  const [organOut, setOrganOut] = useState({ on: false, outs: [], picked: '' });
  useEffect(() => {
    const e = engine();
    e.onstart = (ctx) => audioOut.attach(ctx);
    if (e.ctx) audioOut.attach(e.ctx);
    const changed = async () => setOrganOut({ on: audioOut.on(), picked: audioOut.picked(), outs: audioOut.on() ? await audioOut.list(false) : [] });
    const stop = audioOut.listen(changed);
    if (audioOut.on() && navigator.permissions?.query) {
      // Its own voice goes off again, so its keys must reach this page to sound at all.
      navigator.permissions.query({ name: 'midi' }).then((p) => {
        if (p.state !== 'granted') return;
        midiOut.hush(true);
        if (!access.current && !connecting.current) { connecting.current = true; connectMidi().finally(() => { connecting.current = false; }); }
      }).catch(() => {});
    }
    changed();
    return stop;
  }, []);

  // Keyboard speakers: reconnect if it was on before, and choose a matching voice on the keyboard.
  useEffect(() => {
    const changed = () => {
      setSpeakers({ want: midiOut.on(), name: midiOut.port() ? midiOut.name() : '', id: midiOut.port()?.id || '', outs: midiOut.outputs() });
      if (midiOut.port()) midiOut.voice(channelsFor(inst));
      // Its own sound is off now, so its keys must be heard here to sound at all.
      if (midiOut.port() && !access.current && !connecting.current) { connecting.current = true; connectMidi().finally(() => { connecting.current = false; }); }
      sent.current = new Map();
      update();
    };
    const stop = midiOut.listen(changed);
    midiOut.restore();
    changed();
    return stop;
  }, [inst, update]);

  // Sheet music from the frame (see SCORE_SITE): notes, clicks for the count-in and metronome, and the
  // frame's height so it fits without a scroll bar of its own.
  const [sheet, setSheet] = useState(false);
  const [sheetHeight, setSheetHeight] = useState(560);
  useEffect(() => {
    if (!sheet) return undefined;
    const manual = inst.divisions.find((d) => !d.pedal) || inst.divisions[0];
    const sounding = new Map(); // pitch -> [division, note], so a note-off finds its key
    const waiting = new Set();
    const click = (strong) => {
      const ctx = engine().ctx;
      if (!ctx) return;
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = 'square'; o.frequency.value = strong ? 1568 : 1046;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(strong ? 0.09 : 0.06, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.05);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.06);
    };
    const play = (bytes) => {
      const m = parse(bytes);
      if (!m) return;
      if (m.kind === 'control') {
        if (m.control === 123 || m.control === 120) { sounding.clear(); releaseAll(); }
        return;
      }
      if (m.channel === 9) { if (m.kind === 'on') click(m.note === 76); return; }
      if (m.kind === 'on') {
        if (sounding.has(m.note)) up(...sounding.get(m.note));
        let note = m.note + live.current.transpose;
        while (note < manual.range[0]) note += 12;
        while (note > manual.range[1]) note -= 12;
        sounding.set(m.note, [manual.id, note]);
        down(manual.id, note);
      } else if (sounding.has(m.note)) {
        up(...sounding.get(m.note));
        sounding.delete(m.note);
      }
    };
    const onMessage = (e) => {
      if (e.origin !== SCORE_SITE || !e.data || typeof e.data !== 'object') return;
      const { type, bytes, delay, height } = e.data;
      if (type === 'scancleaner-height' && height > 0) setSheetHeight(Math.min(6000, Math.max(320, Math.ceil(height))));
      if (type !== 'scancleaner-midi' || !Array.isArray(bytes)) return;
      engine().start();
      const t = setTimeout(() => { waiting.delete(t); play(bytes); }, Math.min(2000, Math.max(0, Number(delay) || 0)));
      waiting.add(t);
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      waiting.forEach(clearTimeout);
      if (sounding.size) releaseAll();
    };
  }, [sheet, inst, down, up, releaseAll]);

  // Silence everything when leaving the page.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    engine().stopAll();
    if (sent.current.size) midiOut.panic();
    midiOut.release();
    if (access.current) {
      access.current.onstatechange = null;
      access.current.inputs.forEach((input) => (input.onmidimessage = null));
    }
  }, []);

  async function toggleSpeakers() {
    engine().start();
    // From Organ sound: the keyboard's own voice stays off throughout, so it never sounds for a moment.
    const fromOrgan = !midiOut.on() && audioOut.on();
    if (fromOrgan) await audioOut.set(false);
    try { await midiOut.set(!midiOut.on()); } catch { setSpeakers({ want: false, name: '', failed: true }); }
    if (fromOrgan) await midiOut.hush(false);
  }

  // Organ sound on the keyboard: this device's recorded sound goes to the keyboard's speakers (a cable
  // to its AUX IN, or USB audio), and the keyboard's own voice is switched off so its keys play only
  // the organ. Not at the same time as Keyboard speakers, which sends notes for its own voices.
  async function toggleOrganSound() {
    const e = engine();
    e.start();
    const on = !audioOut.on();
    if (on) await midiOut.hush(true); // before Keyboard speakers lets go, so the keyboard's voice stays off
    if (on && midiOut.on()) await midiOut.set(false);
    await audioOut.set(on);
    audioOut.attach(e.ctx);
    if (!on) await midiOut.hush(false);
    if (on && !access.current && midiOut.supported()) connectMidi();
  }

  async function connectMidi() {
    engine().start();
    if (!navigator.requestMIDIAccess) return setMidi({ state: 'unsupported', inputs: [] });
    try {
      const midiAccess = await navigator.requestMIDIAccess();
      access.current = midiAccess;
      const sounding = new Map();
      const listen = () => {
        midiAccess.inputs.forEach((input) => {
          input.onmidimessage = ({ data }) => {
            const m = parse(data);
            if (!m) return;
            const device = input.name;
            const { mapping, learning, transpose } = live.current;
            if (m.kind === 'control') {
              if (m.control === 64) pedalDown(m.value >= 0.5);
              if (m.control === 11) setSettings((s) => ({ ...s, swell: m.value }));
              if (m.control === 7) setSettings((s) => ({ ...s, volume: m.value }));
              if (m.control === 123 || m.control === 120) releaseAll();
              return;
            }
            if (learning && m.kind === 'on') {
              // The channel moves to this division, away from any other.
              const next = Object.fromEntries(Object.entries(mapping).filter(([, v]) => !(v.channel === m.channel && v.device === device)));
              next[learning] = { device, channel: m.channel };
              const all = loadMappings();
              saveMappings({ ...all, [inst.id]: next });
              live.current = { ...live.current, mapping: next, learning: null };
              setMapping(next);
              setLearning(null);
              return;
            }
            const key = `${device}:${m.channel}:${m.note}`;
            if (m.kind === 'on') {
              const division = divisionFor(inst, mapping, device, m.channel);
              const note = m.note + transpose;
              const range = inst.divisions.find((d) => d.id === division)?.range;
              if (!range || note < range[0] || note > range[1] || sounding.has(key)) return;
              sounding.set(key, [division, note]);
              down(division, note);
            } else if (sounding.has(key)) {
              up(...sounding.get(key));
              sounding.delete(key);
            }
          };
        });
        setMidi({ state: 'on', inputs: [...midiAccess.inputs.values()].map((i) => i.name) });
      };
      midiAccess.onstatechange = () => { releaseAll(); sounding.clear(); listen(); };
      listen();
    } catch {
      setMidi({ state: 'denied', inputs: [] });
    }
  }

  function play(demo) {
    stopDemo();
    engine().start();
    setPlaying(demo.id);
    const events = schedule(demo, inst);
    timers.current = events.map((e) => setTimeout(() => (e.on ? down : up)(e.division, e.midi), e.at + 80));
    timers.current.push(setTimeout(stopDemo, events[events.length - 1].at + 1200));
  }

  const toggle = (item) => {
    engine().start();
    setActive('');
    setOn((current) => {
      const next = new Set(current);
      if (!next.delete(item)) next.add(item);
      return next;
    });
  };
  const preset = (name, list) => {
    engine().start();
    setActive(name);
    setOn(new Set(list === '*' ? allIds(inst) : list));
  };
  const memory = (n) => {
    if (setting) {
      setMemories({ ...memories, [n]: [...on] });
      setSetting(false);
      setActive(`m${n}`);
    } else if (memories[n]) preset(`m${n}`, memories[n].filter((x) => valid.has(x)));
  };
  const change = (key, value) => setSettings((s) => ({ ...s, [key]: value }));
  const organ = /organ/i.test(inst.type);
  const vibrato = inst.type === 'Tonewheel organ';
  const slider = (label, key, min = 0, max = 1) => (
    <label className="slider">{label}
      <input type="range" min={min} max={max} step="0.01" value={settings[key]} onChange={(e) => change(key, Number(e.target.value))} />
    </label>
  );

  const presetsBar = (
    <section className="bar" aria-label="Presets">
      <strong>Presets</strong>
      {Object.entries(inst.presets).map(([name, list]) => (
        <button type="button" key={name} className={`chip ${active === name ? 'on' : ''}`} {...tap(() => preset(name, list))}>{name}</button>
      ))}
      <span className="sep" />
      <button type="button" className={`chip ${setting ? 'on' : ''}`} aria-pressed={setting} {...tap(() => setSetting((v) => !v))}>Set</button>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <button type="button" key={n} className={`chip ${active === `m${n}` ? 'on' : ''} ${memories[n] ? '' : 'blank'}`}
          aria-label={`Memory ${n}`} {...tap(() => memory(n))}>{n}</button>
      ))}
      <button type="button" className="chip" {...tap(() => preset('off', []))}>Cancel all</button>
      {setting && <span className="hint">Choose a number to save the current stops.</span>}
    </section>
  );
  const playControls = (
    <>
        {slider('Volume', 'volume')}
        {inst.divisions.some((d) => d.enclosed) && slider(vibrato ? 'Expression' : 'Swell pedal', 'swell')}
        {organ && <button type="button" className={`chip ${settings.tremulant ? 'on' : ''}`} aria-pressed={settings.tremulant}
          title={vibrato ? 'Adds a gentle vibrato' : 'Wavers the Swell division'} disabled={!inst.divisions.some((d) => d.enclosed)} hidden={!inst.divisions.some((d) => d.enclosed)}
          {...tap(() => setSettings((s) => ({ ...s, tremulant: !s.tremulant })))}>{vibrato ? 'Vibrato' : 'Tremulant'}</button>}
        {inst.divisions.some((d) => d.pedal) && <button type="button" className={`chip auto ${autoPedal ? 'on' : ''}`} aria-pressed={autoPedal}
          title="Your lowest note also plays the pedal" {...tap(() => setAutoPedal((v) => !v))}>Auto pedal</button>}
        {inst.sustain && <button type="button" className="chip" onPointerDown={() => pedalDown(true)} onPointerUp={() => pedalDown(false)}
          onPointerLeave={() => pedalDown(false)} onPointerCancel={() => pedalDown(false)} onContextMenu={(e) => e.preventDefault()}>Sustain (hold, or Space)</button>}
        {recorder.supported() && <button type="button" className={`chip rec ${rec.on ? 'on' : ''}`} aria-pressed={rec.on}
          title={rec.on ? 'Stop and save the recording' : 'Record what you play as a WAV file on this device. Nothing is uploaded.'}
          {...tap(toggleRecording)}><span className="dot" aria-hidden="true" />{rec.on ? `Stop ${clock(rec.secs)}` : rec.note || 'Record'}</button>}
    </>
  );
  const keyboards = (
    <section className={`keyboards ${dock && !stage ? 'dock' : ''}`} aria-label="Keyboards">
      {/* Upper manuals on top, the pedal board at the bottom, as on a real console. */}
      {[...inst.divisions.filter((d) => !d.pedal).reverse(), ...inst.divisions.filter((d) => d.pedal)].map((d) => (
          <div key={d.id}>
            <h3>{d.name}
              {inst.divisions.length > 1 && (
                <label className="shift" title={`Transpose the ${d.name} only`}>
                  <span className="sr-only">{d.name} transpose</span>
                  <select value={shift[d.id] || 0} onChange={(e) => { releaseAll(); setShift({ ...shift, [d.id]: Number(e.target.value) }); }}>
                    {Array.from({ length: 25 }, (_, i) => i - 12).map((n) => <option key={n} value={n}>{n === 0 ? '0' : n > 0 ? `+${n}` : n}</option>)}
                  </select>
                </label>
              )}
            </h3>
            <Keyboard division={d} lit={lit} onDown={down} onUp={up} />
          </div>
        ))}
      <p className="hint">
        Play with the mouse, touch, or your computer keys (Z to M and Q to P rows). Key colours:{' '}
        <span className="played-text">gold played</span>, <span className="coupled-text">green coupled</span>, <span className="auto-text">blue auto pedal</span>.
      </p>
    </section>
  );

  return (
    <div className={`page player ${stage ? 'stage' : ''}`}>
      <header className="page-head">
        <div>
          <h1>{inst.name}</h1>
          <p>{inst.type} · {inst.place}{stage && layout?.about ? <span className="about-inline"> · {layout.about}</span> : null}</p>
          {loading && loading.ready + loading.failed < loading.total && (
            <p className="hint loading" role="status">Loading recorded sound: {loading.ready} of {loading.total} stops ready. Stops still loading play a synthesised stand-in.</p>
          )}
          {loading?.failed > 0 && <p className="hint" role="status">Some recordings could not load, so those stops are synthesised. Check your connection.</p>}
        </div>
        <div className="demos" role="group" aria-label="Demo songs">
          <span className="demos-label">Listen</span>
          {DEMOS.map((d) => (
            <button type="button" key={d.id} className={`chip ${playing === d.id ? 'on' : ''}`} title={d.composer}
              onClick={() => (playing === d.id ? stopDemo() : play(d))}>
              {playing === d.id ? '■ ' : '▶ '}{d.title}
            </button>
          ))}
        </div>
      </header>

      {layout ? (
        <Console inst={inst} cfg={layout} on={on} toggle={toggle} levels={levels} stage={stage} keys={stage ? keyboards : null}
          rail={stage ? <>{presetsBar}<section className="bar play" aria-label="Playing">{playControls}</section></> : null}
          setLevel={tuneLevels ? (id, v) => { engine().stopAll(); setLevels((l) => ({ ...l, [id]: v })); } : null} />
      ) : (
      <section className="stops" aria-label="Stops">
        {inst.divisions.map((d) => (
          <div className="division" key={d.id}>
            <h2>{d.name}<span className="count">{d.stops.filter((x) => on.has(x.id)).length} of {d.stops.length} on</span></h2>
            <div className="stop-grid">
              {d.stops.map((stop) => (
                <div className="stop" key={stop.id}>
                  <button type="button" aria-pressed={on.has(stop.id)} {...tap(() => toggle(stop.id))}>{stop.name}</button>
                  {tuneLevels && <input type="range" min="0" max="1.5" step="0.05" aria-label={`${stop.name} level`} title="Stop level"
                    value={levels[stop.id] ?? 1}
                    onChange={(e) => {
                      // Restart this rank so the new level is heard at once.
                      engine().stopAll();
                      setLevels({ ...levels, [stop.id]: Number(e.target.value) });
                    }} />}
                </div>
              ))}
            </div>
          </div>
        ))}
        {inst.couplers.length > 0 && (
          <div className="division couplers">
            <h2>Couplers</h2>
            <div className="stop-grid">
              {inst.couplers.map((c) => (
                <div className="stop" key={c.id}>
                  <button type="button" aria-pressed={on.has(c.id)} {...tap(() => toggle(c.id))}>{c.name}</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
      )}

      {!stage && presetsBar}

      <section className="bar controls" aria-label="Sound">
        {!stage && playControls}
        {slider('Reverb', 'reverb')}
        <button type="button" className={`chip ${tuneLevels ? 'on' : ''}`} aria-pressed={tuneLevels} title="Show a level slider under each stop"
          onClick={() => setTuneLevels(!tuneLevels)}>Stop levels</button>
        <button type="button" className={`chip dock-chip ${dock ? 'on' : ''}`} aria-pressed={dock} title="Keep the keys at the bottom of the screen while you draw stops"
          {...tap(() => setDock((v) => !v))}>Keys at bottom</button>
        <label className="select">Transpose
          <select value={transpose} onChange={(e) => { releaseAll(); setTranspose(Number(e.target.value)); }}>
            {Array.from({ length: 13 }, (_, i) => i - 6).map((n) => <option key={n} value={n}>{n > 0 ? `+${n}` : n}</option>)}
          </select>
        </label>
        <label className="select">Tuning A
          <select value={settings.a4} onChange={(e) => { releaseAll(); change('a4', Number(e.target.value)); }}>
            {[415, 432, 440, 442].map((n) => <option key={n} value={n}>{n} Hz</option>)}
          </select>
        </label>
      </section>

      {!stage && keyboards}

      <section className="card sheet" aria-labelledby="sheet-title">
        <div className="sheet-head">
          <div>
            <h2 id="sheet-title">Sheet music</h2>
            <p>Add a PDF, photos or a MusicXML file. <a href={`${SCORE_SITE}/practice`}>Scan Cleaner</a> reads the score on your device, nothing is uploaded, and it plays here with the stops you have drawn. Turn on Auto pedal for the bass.</p>
          </div>
          <button type="button" className={`chip ${sheet ? 'on' : ''}`} aria-expanded={sheet} aria-controls="sheet-frame"
            onClick={() => { engine().start(); setSheet(!sheet); }}>{sheet ? 'Close sheet music' : 'Play sheet music'}</button>
        </div>
        {sheet && (
          <iframe id="sheet-frame" className="sheet-frame" src={SCORE_URL} title="Scan Cleaner: read and play a score"
            style={{ height: sheetHeight }} allow="camera; microphone; fullscreen; screen-wake-lock" />
        )}
      </section>

      <section className="card midi" aria-label="MIDI keyboard">
        <div>
          <h2>MIDI keyboard</h2>
          <p>
            {midi.state === 'off' && 'Connect a MIDI keyboard or console to play with real keys.'}
            {midi.state === 'unsupported' && 'This browser has no MIDI support. Use Google Chrome or Edge.'}
            {midi.state === 'denied' && 'MIDI access was not allowed. Allow it in the browser’s site settings and try again.'}
            {midi.state === 'on' && (midi.inputs.length ? `Connected: ${midi.inputs.join(', ')}` : 'No device found yet. Plug one in.')}
          </p>
        </div>
        {midiOut.supported() && (
          <div className="speakers">
            <button type="button" className={`chip ${speakers.want ? 'on' : ''}`} aria-pressed={speakers.want} onClick={toggleSpeakers}>Keyboard speakers</button>
            <span className="hint" role="status">
              {speakers.failed ? 'MIDI access was not allowed.'
                : !speakers.want ? 'Play the stops with a USB keyboard’s own built-in voices.'
                : speakers.name ? `Playing through ${speakers.name}.` : 'No keyboard found. Connect one by USB.'}
            </span>
            {speakers.want && speakers.outs?.length > 1 && (
              <label className="out">
                <span className="sr-only">MIDI output</span>
                <select value={speakers.id} onChange={(e) => midiOut.choose(e.target.value)}>
                  {speakers.outs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </label>
            )}
            {speakers.want && speakers.name && (
              <span className="hint">A short note plays when it connects. Its keys now play the drawn stops with the keyboard’s own voices. Silent? Turn up the keyboard’s volume and unplug headphones.</span>
            )}
          </div>
        )}
        <div className="speakers">
          <button type="button" className={`chip ${organOut.on ? 'on' : ''}`} aria-pressed={organOut.on} onClick={toggleOrganSound}>Organ sound on the keyboard</button>
          {audioOut.canChoose() && organOut.on && (
            <label className="out">
              <span className="sr-only">Sound output</span>
              <select value={organOut.picked} onFocus={async () => { const outs = await audioOut.list(true); setOrganOut((o) => ({ ...o, outs })); }} onChange={(e) => audioOut.choose(e.target.value)}>
                <option value="">This device’s sound output</option>
                {organOut.outs.map((o) => <option key={o.deviceId} value={o.deviceId}>{o.label}</option>)}
              </select>
            </label>
          )}
          <span className="hint">
            {organOut.on
              ? 'The recorded organ plays on the keyboard’s speakers, and its own voice is off so its keys play only the organ. Connect this device’s headphone socket to the keyboard’s AUX IN with a stereo cable (or use USB audio if the keyboard has it). Keep the USB cable in for the keys.'
              : 'Hear the recorded organ, at full quality, on the keyboard’s speakers through its AUX IN.'}
          </span>
        </div>
        {midi.state !== 'on' ? <button type="button" className="chip" onClick={connectMidi}>Connect MIDI</button> : (
          <ul>
            {inst.divisions.map((d) => (
              <li key={d.id}>
                <span>{d.name}: {mapping[d.id] ? `${mapping[d.id].device}, channel ${mapping[d.id].channel + 1}` : 'automatic'}</span>
                <button type="button" className={`chip ${learning === d.id ? 'on' : ''}`} onClick={() => setLearning(learning === d.id ? null : d.id)}>
                  {learning === d.id ? 'Press a key…' : 'Assign'}
                </button>
              </li>
            ))}
            <li><button type="button" className="chip" onClick={() => {
              const all = loadMappings();
              delete all[inst.id];
              saveMappings(all);
              setMapping({});
            }}>Reset assignments</button></li>
          </ul>
        )}
      </section>

      {inst.sources?.length > 0 && (
        <p className="hint credits">
          Recorded sound: {inst.sources.map((k, n) => (
            <span key={k}>{n > 0 && '; '}{SOURCES[k].permission
              ? <a href={SOURCES[k].url}>{SOURCES[k].name}</a>
              : <><a href={SOURCES[k].url}>{SOURCES[k].name}</a> by {SOURCES[k].author}, <a href={SOURCES[k].licenceUrl}>{SOURCES[k].licence}</a></>}</span>
          ))}. <a href="/credits/">All credits</a>
        </p>
      )}
    </div>
  );
}
