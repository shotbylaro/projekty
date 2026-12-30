// Offline: odpoví z mezipaměti a na pozadí si stáhne novou verzi (projeví se při dalším otevření).
const CACHE = 'maturov';
const SOUBORY = ['./', 'index.html', 'logika.js', 'data.js', 'manifest.webmanifest', 'ikona.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SOUBORY)).then(() => self.skipWaiting())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const mam = await c.match(e.request, { ignoreSearch: true });
    const sit = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!mam) return sit;
    e.waitUntil(sit.catch(() => {}));
    return mam;
  }));
});
