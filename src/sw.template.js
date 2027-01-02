// Service worker: the app works offline and opens instantly after the first visit.
// Stale-while-revalidate: answer from the cache, fetch the new version in the background.
const CACHE = 'learn-audio-tuning-__BUILD__';
const FILES = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];

// shown only when offline and the app is not in the cache (for example after the browser cleared it)
const offlinePage = () =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Offline: Learn audio tuning</title>
<style>body{font:17px/1.5 system-ui,sans-serif;max-width:32em;margin:15vh auto;padding:0 20px;color:#10261f;background:#f7faf5}
@media (prefers-color-scheme:dark){body{color:#e3efe8;background:#0d1a16}}h1{font-size:26px}</style>
<h1>You are offline</h1>
<p>Learn audio tuning needs one visit with a connection to save itself on this device. After that it works offline.</p>
<p>Connect to the internet and reload this page.</p>`,
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );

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
        .catch(() => hit || (shell ? offlinePage() : Response.error()));
      e.waitUntil(fresh.catch(() => {})); // let the background refresh finish saving
      return hit || fresh;
    }),
  );
});
