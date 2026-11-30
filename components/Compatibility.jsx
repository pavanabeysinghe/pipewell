import { InfoIcon, HeadsetIcon, BrowserMark, DesktopMark, LaptopMark } from './Icons';

export default function Compatibility() {
  return (
    <section className="card card-notice">
      <header>
        <div className="card-title"><InfoIcon /> <span>What works best</span></div>
        <p>Pipewell runs in any modern browser. These give the lowest delay.</p>
      </header>
      <ul className="requirements">
        <li className="requirement"><strong>Browser</strong>
          <ul><li><BrowserMark />Chrome or Edge (needed for MIDI keyboards)</li></ul>
        </li>
        <li className="rule" role="separator" />
        <li className="requirement"><strong>Devices</strong>
          <ul><li><DesktopMark />Windows</li><li><LaptopMark />macOS</li><li><BrowserMark />ChromeOS</li></ul>
        </li>
        <li className="rule" role="separator" />
        <li className="requirement"><strong>Audio</strong>
          <ul><li><HeadsetIcon />Wired headphones or speakers. Bluetooth adds delay.</li></ul>
        </li>
      </ul>
    </section>
  );
}
