// Writes out/sw.js listing every built file, so the whole site can be saved for offline use.
import { readdirSync, readFileSync, writeFileSync, statSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';

const root = new URL('../out/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dir = decodeURIComponent(root);

// A build made on Windows puts some page data in sub-folders (__next.support/__PAGE__.txt) although the
// pages ask for a dotted file name (__next.support.__PAGE__.txt). Add the dotted copies.
const addDotted = (d, parent, prefix) => {
  for (const entry of readdirSync(d, { withFileTypes: true })) {
    const full = join(d, entry.name);
    if (prefix) {
      if (entry.isDirectory()) addDotted(full, parent, `${prefix}.${entry.name}`);
      else copyFileSync(full, join(parent, `${prefix}.${entry.name}`));
    } else if (entry.isDirectory()) {
      if (entry.name.startsWith('__next.')) addDotted(full, d, entry.name);
      else if (entry.name !== '_next') addDotted(full, null, null);
    }
  }
};
addDotted(dir, null, null);

const files = [];
const walk = (d) => {
  for (const name of readdirSync(d)) {
    const full = join(d, name);
    if (statSync(full).isDirectory()) walk(full);
    else files.push(full);
  }
};
walk(dir);

const hash = createHash('sha256');
const urls = [];
const samples = []; // recorded instruments: cached separately, so a site update never downloads them again
for (const file of files.sort()) {
  const path = '/' + relative(dir, file).replaceAll('\\', '/');
  if (path === '/sw.js' || path === '/_headers' || path === '/_redirects' || path.endsWith('.txt') || path.endsWith('.woff')) continue;
  if (path.startsWith('/samples/')) { samples.push(path); continue; }
  hash.update(path).update(readFileSync(file));
  urls.push(path.endsWith('/index.html') ? path.slice(0, -'index.html'.length) : path);
}
const version = hash.digest('hex').slice(0, 12);
const template = readFileSync(new URL('./sw-template.js', import.meta.url), 'utf8');
writeFileSync(join(dir, 'sw.js'), template.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(urls))
  .replace('__SAMPLES__', JSON.stringify(samples)));
console.log(`sw.js: ${urls.length} files and ${samples.length} sample files, version ${version}`);
