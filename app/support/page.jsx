import Shell from '../../components/Shell';
import Compatibility from '../../components/Compatibility';
import RestoreBackup from '../../components/RestoreBackup';
import { SUPPORT_EMAIL, SISTER } from '../../lib/brand';

export const metadata = { title: 'Support | Pipewell' };

const HELP = [
  ['No sound?', 'Click a stop or a key once, so the browser is allowed to play audio. Check that at least one stop is drawn and the volume is up.'],
  ['Delay when playing', 'Use wired headphones or speakers. Bluetooth adds a noticeable delay.'],
  ['MIDI keyboard not found', 'Plug it in, press Connect MIDI and allow access. Chrome and Edge support MIDI.'],
  ['Recording what you play', 'Press Record on the instrument page, play, then press Stop. The recording is saved to your downloads as a WAV file named after the instrument and the time, and it holds exactly what you hear, demo songs and sheet music included. It is made on your device and nothing is uploaded. Silence before the first note is left out, and a recording stops by itself after an hour (about 5 MB a minute). Sound played by the keyboard’s own voices (Keyboard speakers) is not in it.'],
  ['Playing through your keyboard’s speakers', 'Connect a keyboard such as a Yamaha by USB and press Keyboard speakers on the instrument page. Pipewell sends the notes your stops and couplers make, and gives each family of stops its own voice on the keyboard: principals and mixtures a church organ, stopped flutes (gedackts) a soft drawbar organ, open flutes a flute, strings strings, trumpets a trumpet, oboes and krummhorns an oboe. The keyboard has only its own built-in voices, so it sounds like the organ only roughly. To hear the recorded organ itself on the keyboard, use Organ sound on the keyboard instead (see below). You hear a short note when it connects. While it is on, the keyboard’s own sound (Local Control) is switched off, so its keys play the stops you have drawn, and it comes back on when you turn the button off or leave the page. If more than one output is listed, choose the one with the keyboard’s plain name, not the one ending in 2. Still silent? Turn up the keyboard’s volume and unplug any headphones.'],
  ['The recorded organ on your keyboard’s speakers', 'Press Organ sound on the keyboard on the instrument page. The organ’s own recorded sound, at full quality, then plays on the keyboard’s speakers, and the keyboard’s own voice is switched off so its keys play only the organ. Connect this device’s headphone socket to the keyboard’s AUX IN with a stereo 3.5 mm cable, and keep the USB cable in for the keys. Some keyboards also take sound over USB (USB audio); choose them in the list of sound outputs. Leave the keyboard’s Melody Suppressor off.'],
  ['Transposing', 'Transpose in the sound bar moves everything you play. The small number beside each keyboard’s name moves that manual alone, for example to play a melody an octave up on one manual.'],
  ['Playing without internet', 'On the instrument list choose Save for offline while you are online. This saves the recorded organs and piano too (about 370 MB). Stops you have already played are kept for offline use anyway.'],
  ['A stop sounds thin at first', 'Recorded stops download the first time you draw them, and play a synthesised stand-in for a second or two until they arrive. After that they load from this device.'],
  ['Why the stops look different on each organ', 'Each recorded organ shows its stops the way its real console does: knobs on jambs either side of the keys, rows of tablets over the keys, or foot levers for the couplers. A drawn knob is lit in gold, a coupler in green. On a wide screen the keys sit between the jambs and every stop fits on screen at once, sized to the window. On a phone the jambs stack, left side first.'],
  ['Touch screens and touch laptops', 'Tap a knob to draw it, even while other fingers hold keys. On a wide touch laptop the keys already sit between the stops. On a smaller or squarer touch screen the keys stay at the bottom of the screen while you draw stops; turn off Keys at bottom under the sound controls to put them back in the page.'],
  ['Saved settings', 'Your stops, levels, memories and MIDI setup stay in this browser, and clearing browser data removes them. When a Sign in link shows at the top of the page, you can sign in with the same account as Scan Cleaner to keep them on all your devices. Signing in is optional, and Pipewell works the same without it.']
];

export default function Page() {
  return (
    <Shell>
      <div className="page narrow">
        <header className="page-head"><div><h1>Support</h1><p>What you need, and answers to common questions.</p></div></header>
        <Compatibility />
        {HELP.map(([q, a]) => (<section className="card" key={q}><h2>{q}</h2><p>{a}</p>{q === 'Saved settings' && <RestoreBackup />}</section>))}
        <section className="card">
          <h2>Still stuck?</h2>
          <p>Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. The same address answers for <a href={SISTER.url}>{SISTER.name}</a>.</p>
        </section>
      </div>
    </Shell>
  );
}
