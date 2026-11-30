/* Offline support. Pages are fetched fresh when online; built files come from the cache. */
const CACHE = 'pipewell-__VERSION__';
const FILES = __FILES__;

self.addEventListener('message', (event) => {
  if (event.data === 'update') self.skipWaiting();
  if (event.data === 'save-offline') {
    event.waitUntil(
      caches.open(CACHE)
        .then((cache) => cache.addAll(FILES))
        .then(() => event.source.postMessage({ type: 'offline-saved' }))
        .catch(() => event.source.postMessage({ type: 'offline-failed' }))
    );
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((k) => k.startsWith('pipewell-') && k !== CACHE);
    // Someone who saved the app for offline use keeps it saved after an update.
    let wasSaved = false;
    for (const key of old) if ((await (await caches.open(key)).keys()).length >= FILES.length / 2) wasSaved = true;
    if (wasSaved) await (await caches.open(CACHE)).addAll(FILES);
    await Promise.all(old.map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (request.mode === 'navigate') {
    const path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
    event.respondWith(fetch(request).catch(async () => (await caches.match(path)) || (await caches.match('/')) || Response.error()));
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)));
});
