// Mein Führerschein – damit die App auch ohne Internet startet.
// Neue Fassung hochgeladen? Dann hier die Nummer um 1 erhöhen.
const STAND = 'mfs-1';
const DATEIEN = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(STAND).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((alle) => Promise.all(alle.filter((k) => k !== STAND).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Seite: erst aus dem Internet (dann ist sie immer aktuell), sonst die gespeicherte.
// Bilder und Manifest: erst die gespeicherten.
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((antwort) => {
      const kopie = antwort.clone();
      caches.open(STAND).then((c) => c.put('./index.html', kopie));
      return antwort;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then((da) => da || fetch(r)));
});
