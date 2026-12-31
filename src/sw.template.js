// Service worker: the app works offline and opens instantly after the first visit.
// Stale-while-revalidate: answer from the cache, fetch the new version in the background.
const CACHE = 'learn-audio-tuning-__BUILD__';
const FILES = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const path = new URL(req.url).pathname;
  // app pages share the one shell; files such as /llms.txt or /robots.txt keep their own entry
  const shell = req.mode === 'navigate' && !/\.\w+$/.test(path);
  const key = shell ? '/' : req;
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const hit = await c.match(key);
      const fresh = fetch(req)
        .then((res) => {
          const html = (res.headers.get('content-type') || '').includes('text/html');
          if (res.ok && (!shell || html)) c.put(key, res.clone());
          return res;
        })
        .catch(() => hit);
      e.waitUntil(fresh.catch(() => {})); // let the background refresh finish saving
      return hit || fresh;
    }),
  );
});
