// Opens from the saved copy, so it works offline, and refreshes that copy in the
// background: a new calendar shows up the second time the app is opened.
const CACHE = 'recycled-v1';
const SHELL = ['./', 'schedule.js', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const own = new URL(e.request.url).origin === location.origin;
  const fresh = fetch(e.request, own ? { cache: 'no-cache' } : {}).then(async r => {
    if (r.ok || r.type === 'opaque') await (await caches.open(CACHE)).put(e.request, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(e.request).then(hit => hit || fresh));
});
