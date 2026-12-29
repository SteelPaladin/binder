// Newest version when online, last saved version when offline.
const CACHE = 'binder-v12', FILES = ['./', 'app.css', 'app.js', 'config.js', 'cards.js', 'stage.js', 'catalogue.json', 'manifest.webmanifest', 'vendor/font.css', 'vendor/hanken-grotesk-latin-wght-normal.woff2', 'vendor/three-0.149.0.min.js', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('binder-') && n != CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin || /^\/(search|match|item|img|health)\b/.test(new URL(e.request.url).pathname)) return;
  e.respondWith((async () => { const c = await caches.open(CACHE); try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; } catch (err) { return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode == 'navigate' && await c.match('./')) || Response.error(); } })());
});
