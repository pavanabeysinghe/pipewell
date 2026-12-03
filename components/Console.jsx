'use client';
import { useLayoutEffect, useRef } from 'react';
import { tap } from '../lib/tap';
// An organ's stops laid out as on its real console (see lib/consoles.js): jambs either side of the
// manuals, tablets over the keys, or foot levers for the couplers. On a phone the jambs stack.

const REED = new Set(['trumpet', 'oboe']);

// "Trompeta de batalla 8' (treble)" -> name "Trompeta de batalla (treble)", pitch "8'"
export function splitName(full) {
  let rest = full, note = '';
  const paren = rest.match(/\s*(\([^)]*\))$/);
  if (paren) { note = ` ${paren[1]}`; rest = rest.slice(0, paren.index); }
  const pitch = rest.match(/\s+((?:\d+\s)?[\d⅓⅔⅗⅕½/ ]+'|[IVX]+(?:[-–][IVX]+)?)$/);
  if (!pitch) return { name: rest + note, pitch: '' };
  return { name: rest.slice(0, pitch.index) + note, pitch: pitch[1] };
}

function Knob({ item, kind, coupler, on, toggle, level, setLevel, red }) {
  const { name, pitch } = splitName(item.name);
  // Long words get a smaller face so they stay inside the knob.
  const longest = Math.max(...name.split(/[\s-]+/).map((w) => w.length));
  const fit = longest > 12 ? 'fit-2' : longest > 10 ? 'fit-1' : '';
  const cls = `knob k-${kind} ${coupler ? 'coupler' : ''} ${red && REED.has(item.tone) ? 'reed' : ''} ${fit}`;
  return (
    <div className="knob-wrap">
      <button type="button" className={cls} aria-pressed={on} title={item.name} {...tap(() => toggle(item.id))}>
        {kind === 'shank' || kind === 'square'
          ? <><span className="cap" aria-hidden="true" /><span className="plate"><span className="nm">{name}</span>{pitch && <span className="ft"> {pitch}</span>}</span></>
          : <span className="face"><span className="nm">{name}</span>{pitch && <span className="ft">{pitch}</span>}</span>}
      </button>
      {setLevel && !coupler && (
        <input type="range" min="0" max="1.5" step="0.05" aria-label={`${item.name} level`} title="Stop level"
          value={level ?? 1} onChange={(e) => setLevel(item.id, Number(e.target.value))} />
      )}
    </div>
  );
}

// Shrinks (or grows) an area with CSS zoom until everything in it shows without scrolling.
function fitZoom(el, max = 1.25, min = 0.4) {
  const fits = () => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1;
  el.style.zoom = max;
  if (fits()) return;
  let lo = min, hi = max;
  for (let i = 0; i < 9; i++) {
    const mid = (lo + hi) / 2;
    el.style.zoom = mid;
    if (fits()) lo = mid; else hi = mid;
  }
  el.style.zoom = lo;
}

export default function Console({ inst, cfg, on, toggle, levels, setLevel, stage = false, keys = null, rail = null }) {
  const root = useRef(null);
  // On a wide screen every stop shows at a glance: each jamb (and any tablets over the keys) is sized to fit.
  useLayoutEffect(() => {
    const el = root.current;
    if (!stage || !el) {
      el?.querySelectorAll('.jamb, .above').forEach((x) => { x.style.zoom = ''; });
      return undefined;
    }
    let frame = 0;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => el.querySelectorAll('.jamb, .above').forEach((x) => fitZoom(x, x.classList.contains('above') ? 1 : 1.25)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(frame); };
  }, [stage, inst, Boolean(setLevel)]);

  const kind = cfg.knob;
  const knobOf = (item, coupler) => (
    <Knob key={item.id} item={item} kind={kind} coupler={coupler} on={on.has(item.id)} toggle={toggle}
      level={levels[item.id]} setLevel={setLevel} red={cfg.redReeds} />
  );

  const block = (b, n) => {
    let items, coupler = false, label = b.label;
    if (b.couplers) {
      coupler = true;
      items = b.couplers === '*' ? inst.couplers : b.couplers.map((id) => inst.couplers.find((c) => c.id === id)).filter(Boolean);
      label = label || 'Couplers';
    } else {
      const d = inst.divisions.find((x) => x.id === b.d);
      if (!d) return null;
      items = b.take ? d.stops.slice(...b.take) : d.stops;
      label = label || d.name;
    }
    if (!items.length) return null;
    const count = items.filter((x) => on.has(x.id)).length;
    return (
      <div className={`block ${coupler ? 'couplers' : ''}`} key={n} role="group" aria-label={label}>
        <h3 className="nameplate">{label}<span className="count">{count}/{items.length}</span></h3>
        <div className="knobs" style={{ '--cols': b.cols || items.length }}>{items.map((x) => knobOf(x, coupler))}</div>
      </div>
    );
  };

  const leverIds = cfg.levers === '*' ? inst.couplers.map((c) => c.id) : cfg.levers || [];
  const levers = leverIds.map((id) => inst.couplers.find((c) => c.id === id)).filter(Boolean);
  // Couplers not placed anywhere still get a home, after the right jamb.
  const placed = new Set([...leverIds, ...[...(cfg.left || []), ...(cfg.right || []), ...(cfg.above || [])]
    .flatMap((b) => (b.couplers === '*' ? inst.couplers.map((c) => c.id) : b.couplers || []))]);
  const loose = inst.couplers.filter((c) => !placed.has(c.id)).map((c) => c.id);
  const right = loose.length ? [...(cfg.right || []), { couplers: loose, cols: 1 }] : cfg.right || [];
  const manuals = inst.divisions.filter((d) => !d.pedal).reverse();

  const leverRow = levers.length > 0 && (
    <div className="levers" role="group" aria-label="Couplers">
      <h3 className="nameplate">Couplers<span className="count">{levers.filter((c) => on.has(c.id)).length}/{levers.length}</span></h3>
      <div className="lever-row">
        {levers.map((c) => (
          <button type="button" key={c.id} className="lever" aria-pressed={on.has(c.id)} {...tap(() => toggle(c.id))}>
            <span className="lever-label">{c.name}</span><span className="pedal-foot" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );

  // On a wide screen the keys sit between the jambs, the presets on a rail above, the levers below the keys.
  return (
    <section ref={root} className={`stops console wood-${cfg.wood} knobs-${kind} ${cfg.cap === 'dark' ? 'cap-dark' : ''} jambs-${cfg.jambs || 'flat'} ${stage ? 'staged' : ''} ${!cfg.left?.length && !right.length ? 'no-jambs' : ''}`} aria-label="Stops"
      onContextMenu={(e) => e.preventDefault()}>
      {stage ? rail && <div className="rail">{rail}</div> : cfg.about && <p className="console-about">{cfg.about}</p>}
      <div className="console-body">
        {cfg.left?.length > 0 && <div className="jamb left">{cfg.left.map((b, n) => block(b, `l${n}`))}</div>}
        <div className="desk">
          {cfg.above?.length > 0 && <div className="above">{cfg.above.map((b, n) => block(b, `a${n}`))}</div>}
          {keys || (
            <div className="manuals" aria-hidden="true">
              {manuals.map((d) => <div className="manual" key={d.id}><span>{d.name}</span></div>)}
            </div>
          )}
          {stage && leverRow}
        </div>
        {right.length > 0 && <div className="jamb right">{right.map((b, n) => block(b, `r${n}`))}</div>}
      </div>
      {!stage && leverRow}
    </section>
  );
}
