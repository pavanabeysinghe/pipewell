// Buttons that respond to a finger even while other fingers hold keys. Browsers can drop the click
// of a touch made during another touch, so a touch acts on its own lift instead, unless it moved
// (a scroll) or was cancelled; the click that may follow is then ignored. Mouse and keyboard use click.
export function tap(action) {
  return {
    onPointerDown: (e) => {
      if (e.pointerType === 'mouse') return;
      e.currentTarget.dataset.tap = `${e.pointerId} ${e.clientX} ${e.clientY}`;
    },
    onPointerUp: (e) => {
      const el = e.currentTarget, start = el.dataset.tap;
      if (!start) return;
      delete el.dataset.tap;
      const [id, x, y] = start.split(' ').map(Number);
      if (id !== e.pointerId || Math.hypot(e.clientX - x, e.clientY - y) > 14) return;
      el.dataset.tapped = String(Date.now());
      action(e);
    },
    onPointerCancel: (e) => { delete e.currentTarget.dataset.tap; },
    onClick: (e) => {
      const el = e.currentTarget;
      if (Date.now() - Number(el.dataset.tapped || 0) < 800) { delete el.dataset.tapped; return; }
      action(e);
    }
  };
}
