// NUR ZIKR 2.0 offline: bir márte ashılǵannan keyin internetsiz de isleydi
const V = "nurzikr-v2.0.3";
const A = ["assets/backgrounds/dua.webp", "assets/backgrounds/home.webp", "assets/backgrounds/namaz.webp", "assets/backgrounds/pattern.webp", "assets/backgrounds/qibla.webp", "assets/backgrounds/tasbeh.webp", "assets/beads/bead0.png", "assets/beads/bead1.png", "assets/beads/bead2.png", "assets/beads/bead3.png", "assets/beads/bead4.png", "assets/dua/ata.webp", "assets/dua/basqa.webp", "assets/dua/jol.webp", "assets/dua/juma.webp", "assets/dua/kesh.webp", "assets/dua/saw.webp", "assets/dua/tamaq.webp", "assets/dua/tan.webp", "assets/dua/uyqi.webp", "assets/icons/audio.png", "assets/icons/bell.png", "assets/icons/bookmark.png", "assets/icons/dualar.png", "assets/icons/home.png", "assets/icons/izlew.png", "assets/icons/kobirek.png", "assets/icons/namaz.png", "assets/icons/qayta.png", "assets/icons/qibla.png", "assets/icons/ramazan.png", "assets/icons/sazlamalar.png", "assets/icons/statistika.png", "assets/icons/tasbeh.png", "assets/icons/zakat.png", "assets/logo/logo.png", "assets/nav/dualar.png", "assets/nav/home.png", "assets/nav/kobirek.png", "assets/nav/namaz.png", "assets/nav/tasbeh.png", "assets/ornaments/allah.webp", "assets/ornaments/arch.png", "assets/ornaments/corner.png", "assets/ornaments/divider.png", "assets/ornaments/flower.png", "assets/ornaments/lattice.png", "assets/prayer/moon.png", "assets/prayer/sun.png", "assets/tassels/brown.png", "assets/tassels/gold.png", "assets/tassels/green.png"];
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", ...A];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const put = (r, res) => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; };
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (/\/(jamaat|ping|stats)$/.test(u.pathname)) return;               // server sanaqları keshlenbeydi
  if (u.origin === location.origin && u.pathname.includes("/assets/")) { e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => put(r, res)))); return; }
  if (r.mode === "navigate" || u.origin === location.origin) {
    e.respondWith(fetch(r).then(res => put(r, res)).catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com|telegram\.org/.test(u.host)) e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => put(r, res))));
});
