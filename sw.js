// NUR ZIKR 2.0 offline: bir márte ashılǵannan keyin internetsiz de isleydi (suwretler index.html ishinde)
const V = "nurzikr-v2.0.4";
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => Promise.allSettled(["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"].map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const put = (r, res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; };
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (/\/(jamaat|ping|stats)$/.test(u.pathname)) return;
  if (r.mode === "navigate" || u.origin === location.origin) { e.respondWith(fetch(r).then(res => put(r, res)).catch(() => caches.match(r).then(m => m || caches.match("index.html")))); return; }
  if (/fonts\.(googleapis|gstatic)\.com|telegram\.org/.test(u.host)) e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => put(r, res))));
});
