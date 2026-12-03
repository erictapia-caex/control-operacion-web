const CACHE = 'ro-v46';
const ARCHIVOS = ['./', 'index.html', 'manifest.json', 'icono-192.png', 'icono-512.png', 'banner.jpg', 'icono-maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // La app y version.json siempre se piden frescos (sin caché) para traer la última versión
  const fresco = e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html') || u.pathname.endsWith('version.json');
  e.respondWith(
    fetch(e.request, fresco ? { cache: 'no-store' } : undefined).then(r => { if (!u.pathname.endsWith('version.json')) { const c = r.clone(); caches.open(CACHE).then(k => k.put(fresco ? 'index.html' : e.request, c)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
