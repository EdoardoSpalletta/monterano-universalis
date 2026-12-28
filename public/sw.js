// Il gioco resta sul dispositivo e parte anche senza rete. Versione ed elenco dei file li scrive scripts/build.mjs.
const V = '__VERSIONE__', FILE = __FILE__;
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('monterano-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : null) || fetch(e.request))); });
