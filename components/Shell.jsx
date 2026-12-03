'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BRAND, SISTER, SHEET_MUSIC, AUTHOR } from '../lib/brand';
import Account from './Account';

const Moon = () => (
  <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>
);
const Sun = () => (
  <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>
);

// The page frame: the same header and footer pattern as Scan Cleaner.
export default function Shell({ children }) {
  const path = usePathname();

  // Touch screens, laptops included: remember whether a finger or a mouse was last used, so hover
  // highlights don't stick after a tap (see site.css, data-input).
  useEffect(() => {
    const seen = (e) => { document.documentElement.dataset.input = e.pointerType === 'mouse' ? 'mouse' : 'touch'; };
    window.addEventListener('pointerdown', seen, { capture: true, passive: true });
    return () => window.removeEventListener('pointerdown', seen, { capture: true });
  }, []);

  // Follows the device until a choice is made, then remembers it.
  function toggleTheme() {
    const root = document.documentElement;
    const now = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = now === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('pw.theme', next); } catch {}
  }

  const here = (href) => (path === href || (href === '/' && path.startsWith('/play')) ? 'page' : undefined);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="wrap">
        <header className="top">
          <Link className="wordmark" href="/" aria-label={`${BRAND}, home`}>Pipe<b>well</b></Link>
          <nav className="nav" aria-label="Pages">
            <Link href="/" aria-current={here('/')}>Instruments</Link>
            <Link href="/support/" aria-current={here('/support/')}>Support</Link>
            <a className="sister" href={SISTER.url}>{SISTER.name}</a>
            <Account />
            <button type="button" className="theme-toggle" aria-label="Switch between light and dark" title="Light or dark" onClick={toggleTheme}><Moon /><Sun /></button>
          </nav>
        </header>
      </div>
      <main id="main" className="wrap">{children}</main>
      <footer className="site">
        <div className="wrap">
          <div>
            <p>Every sound plays in this browser tab, from recordings of real instruments or synthesis. Nothing you play is recorded or uploaded, and your stops and presets stay in this browser unless you sign in to sync them.</p>
            <p className="credit" style={{ marginTop: 10 }}>Made by <a href={AUTHOR.url} rel="noopener" target="_blank">{AUTHOR.name}</a>, who also makes <a href={SISTER.url}>{SISTER.name}</a>.</p>
          </div>
          <nav className="foot-links" aria-label="Site">
            <Link href="/">Instruments</Link>
            <Link href="/support/">Support</Link>
            <Link href="/credits/">Credits</Link>
            <a href="https://pavan.website/privacy#pipewell">Privacy</a>
            <span className="sep" />
            <a href={SISTER.url}>{SISTER.name}: clean up scanned PDFs</a>
            <a href={SHEET_MUSIC}>Sheet music reader</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
