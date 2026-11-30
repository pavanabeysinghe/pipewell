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

// The harpsichord, chapel, piano and synth pictures are kept as finished files in public/art.

// App icon: plum tile, rose pipes.
writeFileSync('public/icons/icon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#3D1E4A"/><path d="M128 392V232M192 392V160M256 392V104M320 392V160M384 392V232M96 400h320" stroke="#F2A3B8" stroke-width="34" stroke-linecap="round" fill="none"/></svg>');
