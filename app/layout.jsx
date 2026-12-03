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

// Google Analytics, set up the same way as on pavan.website (same property): loads after the page,
// and in the EEA, UK and Switzerland it stores nothing until consent is given.
const GA = 'G-94LY9DVZBC';
const analytics = `addEventListener("load",function(){(window.requestIdleCallback||setTimeout)(function(){var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id=${GA}";document.head.appendChild(s);},{timeout:4000});});
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'],wait_for_update:500});
gtag('js',new Date());gtag('config','${GA}');`;

export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script dangerouslySetInnerHTML={{ __html: analytics }} />
        <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>
        {children}
        <Register />
      </body>
    </html>
  );
}
