'use client';
import { useEffect, useRef, useState } from 'react';
import { config, signedIn, accountUrl, sync, savedUser, pending, forget, track, signedInProperty, noteLogin } from '../lib/account';

// The Sign in link in the header, and settings sync for people who sign in. Shows nothing unless
// accounts are turned on at pavan.website.
export default function Account() {
  const [on, setOn] = useState(false);
  const [user, setUser] = useState(null);
  const [inNow, setIn] = useState(false);
  const [asking, setAsking] = useState(null);
  const [fresh, setFresh] = useState(false);
  const [href, setHref] = useState('https://pavan.website/account');
  const dlg = useRef(null);

  useEffect(() => {
    let alive = true, timer = null;
    const hidden = () => { if (document.visibilityState === 'hidden') sync({ keepalive: true }); };
    const choose = () => { setUser(null); return new Promise((resolve) => setAsking(() => resolve)); };
    const run = async () => {
      const r = await sync({ choose });
      if (!alive) return;
      if (!r) { if (!signedIn()) { forget(); setIn(false); setUser(null); } return; }
      setUser(r.user);
      if (r.changed.includes('pw.theme')) { const t = localStorage.getItem('pw.theme'); if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t; }
      // Settings for the organ that is open were changed by another device: offer a reload.
      if (r.changed.length && location.pathname.startsWith('/play')) setFresh(true);
    };
    config().then((yes) => {
      if (!alive || !yes) return;
      setOn(true);
      setHref(accountUrl());
      signedInProperty(signedIn());
      if (!signedIn()) { forget(); return; }
      noteLogin();
      setIn(true);
      setUser(savedUser());
      run();
      document.addEventListener('visibilitychange', hidden);
      timer = setInterval(() => { if (pending()) run(); }, 60e3);
    });
    return () => { alive = false; clearInterval(timer); document.removeEventListener('visibilitychange', hidden); };
  }, []);

  useEffect(() => { if (asking && dlg.current && !dlg.current.open) dlg.current.showModal(); }, [asking]);
  const answer = (v) => { dlg.current?.close(); const r = asking; setAsking(null); r?.(v); };

  if (!on) return null;
  const name = user?.name || user?.email || '';
  return (
    <>
      {inNow
        ? <a className="acct-link acct-in" href={href} onClick={() => track('account_link_click', { from_path: location.pathname })} aria-label={`Your account${name ? ', ' + name : ''}`} title="Your account">{name ? name.trim()[0].toUpperCase() : 'A'}</a>
        : <a className="acct-link" href={href} onClick={() => track('sign_in_link_click', { from_path: location.pathname })} title="Optional: keep your settings on all your devices">Sign in</a>}
      {asking && (
        <dialog ref={dlg} className="acct-dialog" aria-labelledby="acctChooseT" onCancel={(e) => { e.preventDefault(); answer(null); }}>
          <h2 id="acctChooseT">Which settings should this device use?</h2>
          <p>Your account already has settings from another device, and this device has its own. Keeping this device’s settings replaces the ones in your account.</p>
          <p className="acct-note">If you use your synced settings, this device keeps a backup copy of its own.</p>
          <div className="acct-actions">
            <button type="button" className="btn primary" onClick={() => answer(false)}>Keep this device’s settings</button>
            <button type="button" className="btn" onClick={() => answer(true)}>Use my synced settings</button>
          </div>
        </dialog>
      )}
      {fresh && (
        <div className="toast" role="status">
          <span>Settings from your other device are ready</span>
          <button type="button" onClick={() => location.reload()}>Reload</button>
        </div>
      )}
    </>
  );
}
