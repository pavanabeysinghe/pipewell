import './site.css';
import Register from '../components/Register';

export const metadata = {
  title: 'Pipewell: play pipe organs in your browser',
  description: 'Play fourteen recorded church organs from Sweden, Germany, the Netherlands, France and England, a recorded grand piano, and synthesised organs, harpsichord, electric piano and synth in your browser. Free, no sign-in needed, works offline, MIDI keyboards supported.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icons/icon.svg' }
};
export const viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8F7F4' },
    { media: '(prefers-color-scheme: dark)', color: '#141413' }
  ]
};

// Runs before the page is drawn, so a saved light or dark choice doesn't flash.
const boot = `try{var t=localStorage.getItem('pw.theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>
        {children}
        <Register />
      </body>
    </html>
  );
}
