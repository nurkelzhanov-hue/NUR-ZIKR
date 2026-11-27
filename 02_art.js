/* NUR ZIKR 2.0 — asset kartası (hár asset óz maqsetinde) */
const AS = "assets/";
const asset = p => (window.NZ_ASSETS && NZ_ASSETS[p]) || AS + p;   // suwretler index.html ishinde (bir fayl)
const IMG = {
  bg: { home: "backgrounds/home.webp", tasbeh: "backgrounds/tasbeh.webp", namaz: "backgrounds/namaz.webp", dua: "backgrounds/dua.webp", qibla: "backgrounds/qibla.webp", pattern: "backgrounds/pattern.webp" },
  dua: { tan: "dua/tan.webp", kesh: "dua/kesh.webp", uyqi: "dua/uyqi.webp", tamaq: "dua/tamaq.webp", jol: "dua/jol.webp", ata: "dua/ata.webp", saw: "dua/saw.webp", juma: "dua/juma.webp", basqa: "dua/basqa.webp" },
  beads: ["beads/bead0.png", "beads/bead1.png", "beads/bead2.png", "beads/bead3.png", "beads/bead4.png"],
  tassels: ["tassels/gold.png", "tassels/green.png", "tassels/brown.png"]
};
const BEAD_N = ["Altın", "Aǵash", "Mramor", "Malaxit", "Oniks"], TAS_N = ["Altın", "Jasıl", "Qońır"];
const url = p => `url('${asset(p)}')`;
const bgi = p => `background-image:${url(p)}`;
/* altın ikonkalar (asset-kit PNG) */
const gi = (n, c = "gi") => `<img class="${c}" src="${asset(`icons/${n}.png`)}" alt="" draggable="false">`;
const pi = j => `<img src="${asset(`prayer/${j === 0 || j >= 4 ? "moon" : "sun"}.png`)}" alt="">`;
/* metall gradient (SVG ikonkalar ushın) */
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="gmet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".45" stop-color="#F2C75C"/><stop offset=".8" stop-color="#C9952F"/><stop offset="1" stop-color="#F5D27A"/></linearGradient>
  <linearGradient id="gring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#18B889"/><stop offset=".35" stop-color="#F2C75C"/><stop offset="1" stop-color="#E6B54B"/></linearGradient></defs></svg>`);
const BGK = { home: ["home", 0], tasbeh: ["tasbeh", 1], namaz: ["namaz", 1], dua: ["dua", 1], names: ["pattern", 2], qibla: ["qibla", 1], stats: ["pattern", 2], more: ["pattern", 2], ramazan: ["dua", 1], plain: ["pattern", 2] };
function setBg(kind) {
  const b = $("#bg"); if (b.dataset.k === kind) return; b.dataset.k = kind;
  const [img, mode] = BGK[kind] || BGK.plain;
  b.innerHTML = mode === 2 ? `<div class="pt" style="${bgi(IMG.bg[img])}"></div>` : `<div class="ph${mode ? " dim" : ""}" style="${bgi(IMG.bg[img])}"></div>`;
}
/* nomer medalyonı */
const MED = '<svg viewBox="0 0 40 40"><g fill="none" stroke="url(#gmet)" stroke-width="1.4"><rect x="9" y="9" width="22" height="22" rx="1.5"/><rect x="9" y="9" width="22" height="22" rx="1.5" transform="rotate(45 20 20)"/></g><circle cx="20" cy="20" r="9.5" fill="#0F2134"/></svg>';
const med = n => `<span class="med">${MED}<span>${n}</span></span>`;
/* monshaq hám shashaq suwretleri (canvas ushın aldın júklenedi) */
const SPR = { beads: IMG.beads.map(p => { const i = new Image(); i.src = asset(p); i.onload = () => { if (typeof drawRing === "function" && curPage() === "tasbeh") drawRing(); }; return i; }),
  tassels: IMG.tassels.map(p => { const i = new Image(); i.src = asset(p); i.onload = () => { if (typeof drawRing === "function" && curPage() === "tasbeh") drawRing(); }; return i; }) };
