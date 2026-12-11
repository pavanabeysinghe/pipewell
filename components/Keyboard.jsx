'use client';
import { useRef, useEffect, useCallback, useSyncExternalStore } from 'react';

const BLACK = new Set([1, 3, 6, 8, 10]);
const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const NONE = {};

// An on-screen keyboard. Mouse and touch can slide across keys.
// lit: { now: { divisionId: { midi: kind } }, subs } from the player, read here so only the keys redraw.
export default function Keyboard({ division, lit: store, onDown, onUp }) {
  const [low, high] = division.range;
  const subscribe = useCallback((f) => { store.subs.add(f); return () => store.subs.delete(f); }, [store]);
  const read = () => store.now[division.id] || NONE;
  const lit = useSyncExternalStore(subscribe, read, read);
  const pointers = useRef(new Map());
  const scroller = useRef(null);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2 * (division.pedal ? 0 : 1);
  }, [division]);

  const whites = [];
  for (let n = low; n <= high; n++) if (!BLACK.has(n % 12)) whites.push(n);
  const width = 100 / whites.length;
  const keys = [];
  let index = 0;
  for (let n = low; n <= high; n++) {
    const black = BLACK.has(n % 12);
    const style = black ? { left: `${index * width - width * 0.31}%`, width: `${width * 0.62}%` }
      : { left: `${index * width}%`, width: `${width}%` };
    if (!black) index++;
    keys.push({ n, black, style });
  }

  const keyAt = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    return el?.dataset.division === division.id ? Number(el.dataset.note) : null;
  };
  const move = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    const before = pointers.current.get(e.pointerId);
    const now = keyAt(e);
    if (now === before) return;
    if (before !== null) onUp(division.id, before);
    if (now !== null) onDown(division.id, now);
    pointers.current.set(e.pointerId, now);
  };
  const end = (e) => {
    const note = pointers.current.get(e.pointerId);
    if (note !== undefined && note !== null) onUp(division.id, note);
    pointers.current.delete(e.pointerId);
  };

  return (
    <div className="keyboard-scroll" ref={scroller}>
      <div className={`keyboard ${division.pedal ? 'pedalboard' : ''}`} style={{ minWidth: whites.length * (division.pedal ? 30 : 22) }}
        onPointerDown={(e) => {
          const note = keyAt(e);
          if (note === null || e.button > 0) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          pointers.current.set(e.pointerId, note);
          onDown(division.id, note);
        }}
        onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
        onContextMenu={(e) => e.preventDefault()}>
        {keys.map(({ n, black, style }) => (
          <button key={n} type="button" tabIndex={-1} style={style} data-note={n} data-division={division.id}
            aria-label={`${division.name} ${NAMES[n % 12]}${Math.floor(n / 12) - 1}`}
            className={`key ${black ? 'black' : 'white'} ${lit[n] || ''}`}>
            {n % 12 === 0 ? `C${n / 12 - 1}` : ''}
          </button>
        ))}
      </div>
    </div>
  );
}
