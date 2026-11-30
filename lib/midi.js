// MIDI keyboards: which channel (and optionally which device) plays which division.
const KEY = 'pw.midi-mappings';

export const loadMappings = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};
export const saveMappings = (all) => {
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {}
};

// Without a saved mapping: channel 1 is the first manual, 2 the next, 3 the pedal.
export function divisionFor(inst, mapping, device, channel) {
  const exact = inst.divisions.find((d) => mapping[d.id]?.channel === channel && mapping[d.id]?.device === device);
  if (exact) return exact.id;
  const ordered = [...inst.divisions.filter((d) => !d.pedal), ...inst.divisions.filter((d) => d.pedal)];
  const free = ordered.filter((d) => !mapping[d.id]);
  if (!free.length) return null;
  return (free[channel] || free[0]).id;
}

export function parse(data) {
  const [status, one, two = 0] = data;
  const type = status & 0xf0;
  const channel = status & 0x0f;
  if (type === 0x90 && two > 0) return { kind: 'on', channel, note: one };
  if (type === 0x80 || (type === 0x90 && two === 0)) return { kind: 'off', channel, note: one };
  if (type === 0xb0) return { kind: 'control', channel, control: one, value: two / 127 };
  return null;
}
