// Draws the original illustrations used on instrument tiles, and the app icon.
import { writeFileSync } from 'node:fs';
const W = 720, H = 900;
const r = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const save = (name, defs, body) => writeFileSync(`public/art/${name}.svg`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`);

// Timber concert hall: dark organ loft, rows of pipes, wooden tiers and a warm stage floor.
save('hall',
  grad('wall', [[0, '#7a461c'], [0.35, '#a05a1c'], [0.62, '#b86820'], [1, '#8f511b']]) +
  grad('floor', [[0, '#b98a4c'], [0.4, '#caa366'], [1, '#6e5030']]) +
  grad('pipe', [[0, '#4b443c'], [0.45, '#b9ab98'], [1, '#4b443c']], 1, 0),
  r(0, 0, W, 730, 'url(#wall)') +
  many(60, (i) => r(i * 12, 0, 4, 730, i % 3 ? '#00000022' : '#ffb25a22')) +
  r(112, 78, 496, 190, '#120d0a') +
  many(30, (i) => r(166 + i * 12, 96 + (i % 5) * 2, 8, 168 - (i % 5) * 2, 'url(#pipe)')) +
  many(4, (i) => r(0, 22 + i * 3 + (i > 1 ? 140 : 0), W, 3, '#241810')) +
  many(7, (i) => r(40 + i * 104, 0, 3, 200 + (i % 3) * 30, '#8c8580')) +
  many(13, (i) => `<g transform="translate(${20 + i * 56} ${176 + (i % 3) * 16}) rotate(${(i % 2 ? 1 : -1) * 18})">${r(0, 0, 18, 28, '#19120e', 'rx="5"')}</g>`) +
  r(66, 336, 42, 130, '#1b100a', 'rx="6"') + r(612, 326, 42, 140, '#1b100a', 'rx="6"') +
  many(9, (i) => r(0, 392 + i * 34, W, 12, i % 2 ? '#d18a3a88' : '#5a2f1077')) +
  r(0, 556, W, 170, '#a4581a') + many(48, (i) => r(i * 15, 566, 5, 160, '#6d350d66')) +
  r(0, 726, W, 174, 'url(#floor)') +
  '<path d="M16 792 q70 -34 158 -14 l-6 38 -140 18z" fill="#24150c"/>' + r(40, 826, 8, 62, '#1c1008') + r(140, 812, 8, 60, '#1c1008') +
  r(336, 830, 20, 10, '#4a3018'));

// Tonewheel organ: a wooden console on a dim club stage, drawbars up top and a rotary cabinet beside it.
save('tonewheel',
  grad('club', [[0, '#1a1918'], [0.6, '#33302b'], [1, '#24221f']]) +
  grad('wood', [[0, '#8a4f24'], [0.5, '#a8662e'], [1, '#6e3c1a']], 1, 0) +
  grad('glow', [[0, '#d9b87744'], [1, '#d9b87700']]),
  r(0, 0, W, H, 'url(#club)') +
  '<ellipse cx="300" cy="170" rx="260" ry="150" fill="url(#glow)"/>' +
  r(0, 700, W, 200, '#1f1d1b') + many(12, (i) => r(i * 60, 700, 2, 200, '#00000033')) +
  // Console body
  r(70, 330, 430, 360, 'url(#wood)', 'rx="10"') + r(60, 312, 450, 34, '#5a3016', 'rx="8"') +
  r(96, 360, 378, 70, '#2b1a12', 'rx="4"') +
  many(9, (i) => r(112 + i * 22, 366, 12, 26 + (i * 7) % 30, ['#6b4a2a', '#6b4a2a', '#e9e2d4', '#e9e2d4', '#1c1c1c', '#e9e2d4', '#1c1c1c', '#1c1c1c', '#e9e2d4'][i], 'rx="2"')) +
  many(9, (i) => r(320 + i * 16, 366, 10, 20 + (i * 11) % 24, i % 3 ? '#e9e2d4' : '#1c1c1c', 'rx="2"')) +
  // Two manuals
  r(92, 448, 386, 40, '#f4efe4') + many(28, (i) => r(92 + i * 13.8, 448, 1, 40, '#b8b0a2')) +
  many(28, (i) => ([1, 2, 4, 5, 6].includes(i % 7) ? r(92 + i * 13.8 - 4, 448, 8, 24, '#1c1714') : '')) +
  r(92, 498, 386, 40, '#f4efe4') + many(28, (i) => r(92 + i * 13.8, 498, 1, 40, '#b8b0a2')) +
  many(28, (i) => ([1, 2, 4, 5, 6].includes(i % 7) ? r(92 + i * 13.8 - 4, 498, 8, 24, '#1c1714') : '')) +
  r(90, 560, 30, 130, '#5a3016') + r(450, 560, 30, 130, '#5a3016') +
  many(10, (i) => r(140 + i * 30, 664, 22, 26, '#3b2010', 'rx="3"')) +
  // Rotary cabinet
  r(540, 300, 140, 400, 'url(#wood)', 'rx="8"') + r(556, 330, 108, 140, '#1c120e', 'rx="6"') +
  many(7, (i) => r(560, 340 + i * 18, 100, 6, '#3a2418')) +
  r(556, 500, 108, 170, '#1c120e', 'rx="6"') + '<circle cx="610" cy="585" r="44" fill="#2e1d15"/><circle cx="610" cy="585" r="14" fill="#5a3a28"/>');

// Electric piano: a tine piano on its stand with a small amplifier, under a warm studio lamp.
save('epiano',
  grad('studio', [[0, '#1c1b1a'], [0.55, '#3a3630'], [1, '#262320']]) +
  grad('lid', [[0, '#c9473f'], [1, '#8e2a25']]) +
  grad('lamp', [[0, '#f3e2bd44'], [1, '#f3e2bd00']]),
  r(0, 0, W, H, 'url(#studio)') +
  '<path d="M360 0 L180 520 L540 520 Z" fill="url(#lamp)"/>' + r(352, 0, 16, 60, '#120a14') + '<ellipse cx="360" cy="66" rx="44" ry="16" fill="#2a1a2c"/>' +
  r(0, 720, W, 180, '#1c1020') + many(8, (i) => r(0, 730 + i * 22, W, 2, '#ffffff0a')) +
  // Piano body
  r(70, 420, 580, 46, 'url(#lid)', 'rx="10"') + r(70, 460, 580, 92, '#1c1719', 'rx="8"') +
  r(96, 470, 528, 66, '#f4efe4') + many(38, (i) => r(96 + i * 13.9, 470, 1, 66, '#b8b0a2')) +
  many(38, (i) => ([1, 2, 4, 5, 6].includes(i % 7) ? r(96 + i * 13.9 - 4, 470, 8, 40, '#1c1714') : '')) +
  many(4, (i) => `<circle cx="${110 + i * 26}" cy="443" r="7" fill="#e9e2d4"/>`) +
  // Stand
  '<path d="M150 552 L110 720 M570 552 L610 720 M150 552 L610 720 M570 552 L110 720" stroke="#0e0a0f" stroke-width="12" stroke-linecap="round"/>' +
  // Amplifier
  r(500, 600, 150, 120, '#2a2026', 'rx="8"') + r(512, 612, 126, 76, '#3c2f36', 'rx="4"') +
  many(6, (i) => r(516, 618 + i * 12, 118, 4, '#251c22')) + many(4, (i) => `<circle cx="${528 + i * 30}" cy="704" r="5" fill="#d9b877"/>`));

// The harpsichord, chapel, piano and synth pictures are kept as finished files in public/art.

// App icon: graphite tile, brass pipes.
writeFileSync('public/icons/icon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#262523"/><path d="M128 392V232M192 392V160M256 392V104M320 392V160M384 392V232M96 400h320" stroke="#D9B877" stroke-width="34" stroke-linecap="round" fill="none"/></svg>');
