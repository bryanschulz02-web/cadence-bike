/* Haalt altijd eerst de nieuwste versie op en valt zonder internet terug op de laatste kopie.
   Op dit webadres draait ook Cadence: ruim daarom alleen eigen kopieën op. */
const CACHE = "cadence-bike-v1", FILES = ["./", "index.html", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("cadence-bike-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const own = new URL(e.request.url).origin === self.location.origin;
  if (e.request.method !== "GET" || !own) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => { const c = await caches.open(CACHE); return await c.match(e.request) || (e.request.mode === "navigate" ? await c.match("index.html") : undefined) || Response.error(); }));
});
