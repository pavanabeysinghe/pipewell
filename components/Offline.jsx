'use client';
import { useEffect, useState } from 'react';

// Save the whole app for use without internet, install it, and pick up new versions.
export default function Offline() {
  const [state, setState] = useState('checking');
  const [install, setInstall] = useState(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return setState('unsupported');
    const heard = (e) => {
      if (e.data?.type === 'offline-saved') {
        setState('saved');
        navigator.storage?.persist?.();
      }
      if (e.data?.type === 'offline-failed') setState('failed');
    };
    navigator.serviceWorker.addEventListener('message', heard);
    const offer = (e) => { e.preventDefault(); setInstall(e); };
    window.addEventListener('beforeinstallprompt', offer);
    (async () => {
      const keys = await caches.keys();
      let saved = false;
      for (const key of keys.filter((k) => k.startsWith('pipewell-') && k !== 'pipewell-samples')) {
        if ((await (await caches.open(key)).keys()).length > 10) saved = true;
      }
      setState(saved ? 'saved' : 'ready');
    })().catch(() => setState('unsupported'));
    return () => {
      navigator.serviceWorker.removeEventListener('message', heard);
      window.removeEventListener('beforeinstallprompt', offer);
    };
  }, []);

  async function save() {
    setState('saving');
    const registration = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 8000))]);
    if (registration?.active) registration.active.postMessage('save-offline');
    else setState('failed');
  }

  async function remove() {
    for (const key of await caches.keys()) if (key.startsWith('pipewell-')) await caches.delete(key);
    setState('ready');
  }

  const text = {
    checking: 'Checking offline storage…', ready: 'Save every instrument to play without internet.',
    saving: 'Saving…', saved: 'All instruments are saved for offline use.',
    failed: 'Saving didn’t work. Check your connection and free space, then try again.',
    unsupported: 'This browser can’t save the app for offline use.'
  }[state];

  return (
    <div className="offline">
      <span role="status">{text}</span>
      {(state === 'ready' || state === 'failed') && <button type="button" className="chip" onClick={save}>Save for offline</button>}
      {state === 'saved' && <button type="button" className="chip" onClick={remove}>Remove download</button>}
      {install && <button type="button" className="chip" onClick={() => { install.prompt(); setInstall(null); }}>Install app</button>}
    </div>
  );
}
