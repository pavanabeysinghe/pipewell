import Shell from '../../components/Shell';
import Compatibility from '../../components/Compatibility';
import { SUPPORT_EMAIL, SISTER } from '../../lib/brand';

export const metadata = { title: 'Support | Pipewell' };

const HELP = [
  ['No sound?', 'Click a stop or a key once, so the browser is allowed to play audio. Check that at least one stop is drawn and the volume is up.'],
  ['Delay when playing', 'Use wired headphones or speakers. Bluetooth adds a noticeable delay.'],
  ['MIDI keyboard not found', 'Plug it in, press Connect MIDI and allow access. Chrome and Edge support MIDI.'],
  ['Playing without internet', 'On the instrument list choose Save for offline while you are online.'],
  ['Saved settings', 'Your stops and presets stay in this browser only. Clearing browser data removes them.']
];

export default function Page() {
  return (
    <Shell>
      <div className="page narrow">
        <header className="page-head"><div><h1>Support</h1><p>What you need, and answers to common questions.</p></div></header>
        <Compatibility />
        {HELP.map(([q, a]) => (<section className="card" key={q}><h2>{q}</h2><p>{a}</p></section>))}
        <section className="card">
          <h2>Still stuck?</h2>
          <p>Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. The same address answers for <a href={SISTER.url}>{SISTER.name}</a>.</p>
        </section>
      </div>
    </Shell>
  );
}
