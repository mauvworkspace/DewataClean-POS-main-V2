// Service worker Dewata Clean: file view di-cache per versi; index.html selalu coba jaringan dulu.
const C = 'dc-static-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin && u.searchParams.has('v')) {            // view per versi: cache dulu
    e.respondWith(caches.open(C).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
  } else if (u.origin === location.origin) {                                // index.html, config.js: jaringan dulu, cache sebagai cadangan
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); if (res.ok) caches.open(C).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r)));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {        // font: pakai cache sambil menyegarkan
    e.respondWith(caches.open(C).then(c => c.match(r).then(hit => { const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit); return hit || net; })));
  }
});
