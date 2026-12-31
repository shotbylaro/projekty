// Offline: odpoví z mezipaměti a na pozadí si stáhne novou verzi (projeví se při dalším otevření).
const CACHE = 'maturov-6';
const SOUBORY = ['./', 'index.html', 'logika.js', 'modely.js', 'svet.js', 'data.js', 'manifest.webmanifest', 'ikona.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SOUBORY)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('maturov') && n !== CACHE).map(n => caches.delete(n))))));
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
