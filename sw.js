// Guarda la app en el celular para que funcione sin cable después de la primera carga.
const CACHE = 'pieza-v4';
const LIB_HOSTS = ['cdn.jsdelivr.net', 'storage.googleapis.com'];
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const cacheFirst = (req, key) => caches.open(CACHE).then(async c => (await c.match(key)) || fetch(req).then(r => { if (r.ok) c.put(key, r.clone()); return r; }));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (LIB_HOSTS.includes(url.hostname)) return e.respondWith(cacheFirst(e.request, url.href));        // librerías desde internet
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith('/status') || url.pathname.startsWith('/ws-')) return;
  const key = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;   // sin ?t=... ni ?movil=1
  if (url.pathname.startsWith('/cdn/')) return e.respondWith(cacheFirst(e.request, key));              // librerías desde la PC
  // la app: primero la PC (versión nueva); si no hay cable, la copia guardada
  e.respondWith(caches.open(CACHE).then(c => fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(async () => (await c.match(key)) || Response.error())));
});
