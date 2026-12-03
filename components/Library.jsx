'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { INSTRUMENTS } from '../lib/instruments';
import { SISTER } from '../lib/brand';
import Offline from './Offline';

export default function Library() {
  const [query, setQuery] = useState('');
  const [last, setLast] = useState(null);
  useEffect(() => {
    try { setLast(localStorage.getItem('pw.last')); } catch {}
  }, []);
  const found = INSTRUMENTS.filter((i) => `${i.name} ${i.type} ${i.place}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="page">
      <section className="hero">
        <p className="overline">Free virtual instruments</p>
        <h1>Play pipe organs <em>in your browser</em>.</h1>
        <p className="lede">Fourteen recorded church organs, from Sweden, Germany, the Netherlands, England, Caen and Notre-Dame de Paris, including the Görlitz Sun Organ, a recorded grand piano, and synthesised instruments. Draw stops, couple manuals and play with the mouse, touch, your computer keys or a MIDI keyboard. Save them once and they work offline.</p>
        <ul className="trust"><li>Recorded pipe organs</li><li>No sign-in needed</li><li>Works offline</li><li>MIDI keyboards</li></ul>
      </section>

      <header className="page-head">
        <div>
          <h2 className="section">Choose an instrument</h2>
          <p>Pick one to open its stops and keyboards.</p>
        </div>
        <input type="search" aria-label="Search instruments" placeholder="Search instruments" value={query} onChange={(e) => setQuery(e.target.value)} />
      </header>
      <ul className="library">
        {found.map((i) => (
          <li key={i.id}>
            <Link href={`/play/?organ=${i.id}`}>
              <img src={`/art/${i.art}.svg`} alt="" width="720" height="900" />
              <div>
                <h2>{i.name}</h2>
                <p>{i.type} · {i.place}</p>
                <p className="small">{i.credit}</p>
                {last === i.id && <span className="badge">Last played</span>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {!found.length && <p className="empty">No instrument matches “{query}”.</p>}
      <Offline />

      <section className="sister-card" aria-label={SISTER.name}>
        <div>
          <h2>Playing from scanned sheet music?</h2>
          <p>{SISTER.name} cleans up scans and phone photos of scores, reads them and plays them back. Also free, and nothing leaves your device.</p>
        </div>
        <a className="btn" href={SISTER.url}>Open {SISTER.name}</a>
      </section>
    </div>
  );
}
