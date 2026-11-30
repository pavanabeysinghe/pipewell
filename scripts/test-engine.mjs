// Checks the key routing, presets and demos without a browser.
import assert from 'node:assert/strict';
import { INSTRUMENTS, allIds } from '../lib/instruments.js';
import { route } from '../lib/routing.js';
import { DEMOS, schedule } from '../lib/demos.js';

const organ = INSTRUMENTS[0];
const held = new Map([['great', new Set([60])]]);

let r = route(organ, held, new Set(['g-principal', 's-oboe']), false);
assert.deepEqual([...r.voices.keys()], ['g-principal:60']);

r = route(organ, held, new Set(['g-principal', 's-oboe', 'sw-gt']), false);
assert.ok(r.voices.has('s-oboe:60'));
assert.equal(r.lit.swell[60], 'coupled');

r = route(organ, held, new Set(['p-subbass']), true);
assert.deepEqual([...r.voices.keys()], ['p-subbass:48']);
assert.equal(r.lit.pedal[48], 'auto');

// Per-manual transpose moves only that manual's pipes; the key shown stays where it was pressed.
r = route(organ, held, new Set(['g-principal']), false, { great: 2 });
assert.deepEqual([...r.voices.keys()], ['g-principal:62']);
assert.equal(r.lit.great[60], 'played');

for (const inst of INSTRUMENTS) {
  const ids = allIds(inst);
  assert.equal(new Set(ids).size, ids.length, `${inst.id} has duplicate ids`);
  for (const list of [inst.defaults, ...Object.values(inst.presets)]) {
    if (list !== '*') for (const id of list) assert.ok(ids.includes(id), `${inst.id}: unknown ${id}`);
  }
  for (const demo of DEMOS) {
    const open = new Map();
    for (const e of schedule(demo, inst)) {
      const key = `${e.division}:${e.midi}`;
      open.set(key, (open.get(key) || 0) + (e.on ? 1 : -1));
      const [lo, hi] = inst.divisions.find((d) => d.id === e.division).range;
      assert.ok(e.midi >= lo && e.midi <= hi);
    }
    assert.ok([...open.values()].every((v) => v === 0), `${inst.id}/${demo.id} leaves notes held`);
  }
}
console.log('All checks passed.');
