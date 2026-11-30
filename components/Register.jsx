'use client';
import { useEffect, useState } from 'react';

// Registers offline support and offers a reload when a new version has been published.
export default function Register() {
  const [waiting, setWaiting] = useState(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const hadOne = Boolean(navigator.serviceWorker.controller);
    const register = () => navigator.serviceWorker.register('/sw.js').then((reg) => {
      if (reg.waiting && hadOne) setWaiting(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const next = reg.installing;
        next?.addEventListener('statechange', () => {
          if (next.state === 'installed' && navigator.serviceWorker.controller) setWaiting(next);
        });
      });
    }).catch(() => {});
    // Wait until the page has finished loading, so offline support never competes with it.
    const timer = setTimeout(register, 3000);
    return () => clearTimeout(timer);
  }, []);

  if (!waiting) return null;
  return (
    <div className="toast" role="status">
      <span>New version available</span>
      <button type="button" onClick={() => {
        navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
        waiting.postMessage('update');
      }}>Reload</button>
    </div>
  );
}
