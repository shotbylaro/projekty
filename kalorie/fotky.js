// Fotky postavy zůstávají jen v telefonu (IndexedDB): nezálohují se a nikam se neposílají.
const otevri = () => new Promise((ok, ne) => {
  const r = indexedDB.open('kalorie-fotky', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('fotky', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => ne(r.error);
});

async function transakce(rezim, fn) {
  const db = await otevri();
  try {
    return await new Promise((ok, ne) => {
      const t = db.transaction('fotky', rezim), r = fn(t.objectStore('fotky'));
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => ne(t.error);
    });
  } finally { db.close(); }
}

export const vsechny = () => transakce('readonly', (s) => s.getAll());
export const pridej = (fotka) => transakce('readwrite', (s) => s.put(fotka));
export const smaz = (id) => transakce('readwrite', (s) => s.delete(id));
export const smazVse = () => transakce('readwrite', (s) => s.clear());
