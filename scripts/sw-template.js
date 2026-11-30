/* Offline support. Pages are fetched fresh when online; built files come from the cache. */
const CACHE = 'pipewell-__VERSION__';
const FILES = __FILES__;
// Recorded instruments. Their file names carry a content hash, so they never need checking again and
// live in their own cache that survives site updates.
const SAMPLE_CACHE = 'pipewell-samples';
const SAMPLES = __SAMPLES__;

async function saveSamples() {
  const cache = await caches.open(SAMPLE_CACHE);
  const have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
  const missing = SAMPLES.filter((p) => !have.has(p));
  // A few at a time, so a slow connection still makes steady progress.
  for (let i = 0; i < missing.length; i += 4) await cache.addAll(missing.slice(i, i + 4));
}

self.addEventListener('message', (event) => {
  if (event.data === 'update') self.skipWaiting();
  if (event.data === 'save-offline') {
    event.waitUntil(
      caches.open(CACHE)
        .then((cache) => cache.addAll(FILES))
        .then(saveSamples)
        .then(() => event.source.postMessage({ type: 'offline-saved' }))
        .catch(() => event.source.postMessage({ type: 'offline-failed' }))
    );
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((k) => k.startsWith('pipewell-') && k !== CACHE && k !== SAMPLE_CACHE);
    // Someone who saved the app for offline use keeps it saved after an update.
    let wasSaved = false;
    for (const key of old) if ((await (await caches.open(key)).keys()).length >= FILES.length / 2) wasSaved = true;
    if (wasSaved) await (await caches.open(CACHE)).addAll(FILES);
    await Promise.all(old.map((k) => caches.delete(k)));
    // Drop recordings this version no longer uses; fetch any new ones if the app was saved for offline use.
    const samples = await caches.open(SAMPLE_CACHE);
    const keep = new Set(SAMPLES);
    for (const req of await samples.keys()) if (!keep.has(new URL(req.url).pathname)) await samples.delete(req);
    if (wasSaved) await saveSamples().catch(() => {});
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/samples/')) {
    event.respondWith((async () => {
      const cache = await caches.open(SAMPLE_CACHE);
      const fresh = () => fetch(request).then((res) => {
        if (res.ok) cache.put(url.pathname, res.clone());
        return res;
      });
      // The index changes when recordings change: ask the network first. Recordings never change.
      if (url.pathname.endsWith('.json')) return fresh().catch(async () => (await cache.match(url.pathname)) || Response.error());
      return (await cache.match(url.pathname)) || fresh();
    })());
    return;
  }
  if (request.mode === 'navigate') {
    const path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
    event.respondWith(fetch(request).catch(async () => (await caches.match(path)) || (await caches.match('/')) || Response.error()));
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)));
});
