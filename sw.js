// Pretpark Tycoon service worker: altijd eerst online de nieuwste versie, offline uit de cache.
const CACHE = 'pretpark-v4';
const FILES = ['./', './index.html', './style.css', './core.js', './sound.js', './sim.js', './draw.js', './ui.js', './main.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const sameOrigin = req => new URL(req.url).origin === self.location.origin;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    fetch(req, sameOrigin(req) ? { cache: 'no-cache' } : undefined).then(res => {
      if (res && (res.ok || res.type === 'opaque')) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
