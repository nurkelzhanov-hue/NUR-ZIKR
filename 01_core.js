"use strict";
/* NUR ZIKR 2.0 — tiykarǵı modul: sazlamalar, ikonkalar, saqlaw, namaz, hijriy, maǵlıwmatlar */
const CFG = {
  API: "",                                   // Cloudflare Worker (statistika + jamaat zikri). Bos bolsa — tek jergilikli.
  BOT: "nur_zikr_bot",
  VER: "2.1"
};
const D = window.NZ_DATA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const TG = (window.Telegram && Telegram.WebApp && Telegram.WebApp.platform && Telegram.WebApp.platform !== "unknown") ? Telegram.WebApp : null;
const tgv = v => !!(TG && TG.isVersionAtLeast && TG.isVersionAtLeast(v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtN = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/* ---------- ikonkalar (24x24, sızıq) ---------- */
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  beads: '<circle cx="13.71" cy="3.82" r="1.45"/><circle cx="16.67" cy="5.53" r="1.45"/><circle cx="18.38" cy="8.49" r="1.45"/><circle cx="18.38" cy="11.91" r="1.45"/><circle cx="16.67" cy="14.87" r="1.45"/><circle cx="13.71" cy="16.58" r="1.45"/><circle cx="10.29" cy="16.58" r="1.45"/><circle cx="7.33" cy="14.87" r="1.45"/><circle cx="5.62" cy="11.91" r="1.45"/><circle cx="5.62" cy="8.49" r="1.45"/><circle cx="7.33" cy="5.53" r="1.45"/><circle cx="12" cy="17.3" r="1.2"/><path d="M11.2 18.5h1.6l.9 3.3h-3.4z"/>',
  mosque: '<path d="M3 21h18M4.5 21V10.5M19.5 21V10.5M4.5 10.5 4.5 7.5M19.5 10.5V7.5M3.8 10.5h1.4M18.8 10.5h1.4M7.5 21v-6.5a4.5 4.5 0 0 1 9 0V21M12 4.2c-2.7 1.6-4.2 3.4-4.2 5.8h8.4c0-2.4-1.5-4.2-4.2-5.8zM12 2v2.2M10.5 21v-3a1.5 1.5 0 0 1 3 0v3"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  hands: '<path d="M12 21V9.6c0-1.6-.5-3.1-1.6-4.3L9.3 4.1a.9.9 0 0 0-1.5.8l.4 3.8-2.6 3.1a3 3 0 0 0-.7 1.9v3l-1.6 1.6"/><path d="M12 21V9.6c0-1.6.5-3.1 1.6-4.3l1.1-1.2a.9.9 0 0 1 1.5.8l-.4 3.8 2.6 3.1a3 3 0 0 1 .7 1.9v3l1.6 1.6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  zakat: '<ellipse cx="12" cy="6.5" rx="7" ry="2.6"/><path d="M5 6.5v4c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-4M5 10.5v4c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-4M5 14.5v3c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-3"/>',
  chart: '<path d="M5 20v-6M10 20V9M15 20v-8M20 20V5M3 20.5h18"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  share: '<path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  right: '<path d="m9 6 6 6-6 6"/>', left: '<path d="m15 6-6 6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6 6 0 0 1 3.5 5.8"/>',
  flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.8 2.5-5 .5 1.8 1.5 2.5 2.5 2.5C12 8 11 6 12 3z"/>',
  reset: '<path d="M4 4v6h6"/><path d="M20 12a8 8 0 0 0-14.6-4.5L4 10M4 14a8 8 0 0 0 14.6 4.5"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M12 8.5v6M9 11.5h6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  sunrise: '<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 4v4M5.6 9.6l1.4 1.4M18.4 9.6 17 11M2 14h2M20 14h2M9.5 6.5 12 4l2.5 2.5"/>',
  sunset: '<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 4v4M5.6 9.6l1.4 1.4M18.4 9.6 17 11M2 14h2M20 14h2M9.5 5.5 12 8l2.5-2.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9S9.5 5.7 12 3z"/>',
  quote: '<path d="M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6"/>',
  send: '<path d="M21 3 3 10.5l7 2.5 2.5 7z"/><path d="m21 3-11 10"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  vol: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 5M22 9l-5 5"/>',
  vib: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 8v8M20 8v8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', pause: '<path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" fill="currentColor"/>',
  prev: '<path d="M18 5v14L8 12zM6 5v14"/>', next: '<path d="M6 5v14l10-7zM18 5v14"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>', tap: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11M12 10V8.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-4.6-2.2L4 15.5a1.5 1.5 0 0 1 2.3-1.9L9 16"/>',
  font: '<path d="M4 20 9.5 5h1L16 20M6.2 15h7.6M17 9h4M19 7v4"/>', kaaba: '<path d="M4 8 12 4l8 4v11l-8 3-8-3z"/><path d="M4 8l8 3 8-3M12 11v11M4 12l8 3 8-3"/>',
  lantern: '<path d="M12 2v2M9 4h6l1 3H8zM8 7c-1.5 2-1.5 8 0 11h8c1.5-3 1.5-9 0-11M9 18l-1 3h8l-1-3M12 10v4"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r=".8"/>',
  hadis: '<path d="M5 4h11l3 3v13H5z"/><path d="M15 4v4h4M8 11h8M8 14h8M8 17h5"/>'
};
const ic = (n, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- saqlaw: localStorage + Telegram CloudStorage ---------- */
const KEYS = { c: "nz_c", s: "nz_s", p: "nz_p", f: "nz_f", r: "nz_r", z: "nz_z", u: "nz_u", q: "nz_q", n: "nz_n", dr: "nz_dr", w: "nz_w" };
const S = {
  c: {},                                                    // zikr: k -> [sanaq, maqset, jámi]
  s: { d: {}, t: 0, b: 0, j: 0 },                           // kúnler, jámi, eń uzın seriya, jamaatqa qosılǵan
  p: { city: "nukus", lang: "l", snd: 1, vib: 1, goal: 100, fs: 1, rem: 0, bead: 0, tas: 0, last: "d0", mad: "h", adj: [0, 0, 0, 0, 0, 0] },
  f: [], r: {}, z: {},
  u: [],                                                    // óz zikrlerim: {id, lat, ar, mean, g}
  q: {},                                                    // eski nusqa maǵlıwmatı (saqlanadı, óshirilmeydi)
  n: {},                                                    // namaz belgisi: sáne -> [indeksler]
  dr: {},                                                   // oqılǵan dualar: sáne -> [dua kodları]
  w: { b: 0, tot: 0, d: {}, bon: { last: "", st: 0 }, tk: {}, h: [], ton: "", sh: 0, ok: 0, q: 0 } // NUR hamyan
};
const U = {};
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const pack = k => JSON.stringify({ u: U[k] || 0, v: S[k] });
function unpack(raw) { try { const o = JSON.parse(raw); if (o && o.v !== undefined) return o; } catch (e) {} return null; }
function put(k, v) { S[k] = Array.isArray(S[k]) ? (Array.isArray(v) ? v : []) : Object.assign({}, S[k], v); }
function loadLocal() {
  let any = false;
  for (const k in KEYS) { const o = unpack(ls.get(KEYS[k])); if (o) { put(k, o.v); U[k] = o.u; any = true; } }
  if (!Array.isArray(S.p.adj) || S.p.adj.length !== 6) S.p.adj = [0, 0, 0, 0, 0, 0];
  if (!any) {                                               // 1.0 nusqadan kóshiriw
    try {
      const C = JSON.parse(ls.get("tsb2") || "{}");
      for (const k in C) { S.c[k] = [C[k].n || 0, C[k].g || 33, C[k].t || 0]; S.s.t += C[k].t || 0; }
      if (ls.get("lang") === "c") S.p.lang = "c";
      if (ls.get("snd") === "0") S.p.snd = 0;
      if (ls.get("vib") === "0") S.p.vib = 0;
      if (Object.keys(C).length) { save("c"); save("s"); save("p"); }
    } catch (e) {}
  }
}
let cloudT = null; const dirty = new Set();
const cloudOK = () => tgv("6.9") && TG.CloudStorage;
function save(k) { U[k] = Date.now(); ls.set(KEYS[k], pack(k)); dirty.add(k); clearTimeout(cloudT); cloudT = setTimeout(flushCloud, 1500); }
function flushCloud() {
  if (!cloudOK()) { dirty.clear(); return; }
  dirty.forEach(k => { try { TG.CloudStorage.setItem(KEYS[k], pack(k), () => {}); } catch (e) {} });
  dirty.clear();
}
function loadCloud(cb) {
  if (!cloudOK()) return;
  try {
    TG.CloudStorage.getItems(Object.values(KEYS), (err, vals) => {
      if (err || !vals) return;
      let ch = false;
      for (const k in KEYS) {
        const o = unpack(vals[KEYS[k]]);
        if (o && o.u > (U[k] || 0)) { put(k, o.v); U[k] = o.u; ls.set(KEYS[k], vals[KEYS[k]]); ch = true; }
        else if ((U[k] || 0) > (o ? o.u : 0)) dirty.add(k);
      }
      if (dirty.size) flushCloud();
      if (ch) cb();
    });
  } catch (e) {}
}

/* ---------- qalalar hám namaz waqıtları ---------- */
const CITIES = [
  ["nukus", "Nókis", 42.4600, 59.6100], ["xojeli", "Xojeli", 42.4017, 59.4522], ["shimbay", "Shımbay", 42.9450, 59.7800],
  ["kegeyli", "Kegeyli", 42.7767, 59.6078], ["qonirat", "Qońırat", 43.0458, 58.8417], ["moynaq", "Moynaq", 43.7683, 59.0214],
  ["taqiyatas", "Taqıyatas", 42.3200, 59.5700], ["shomanay", "Shomanay", 42.6400, 58.9200], ["qanlikol", "Qanlıkól", 42.8300, 59.0000],
  ["qaraozek", "Qaraózek", 43.0300, 60.0300], ["taxtakopir", "Taxtakópir", 43.0170, 60.2830], ["mangit", "Mańǵıt (Ámiwdárya)", 42.1156, 60.0597],
  ["beruniy", "Beruniy", 41.6911, 60.7525], ["tortkul", "Tórtkúl", 41.5500, 61.0000], ["bostan", "Bóstan (Ellikqala)", 41.8500, 60.9300],
  ["urgench", "Úrgenish", 41.5500, 60.6333], ["xiywa", "Xiywa", 41.3783, 60.3639], ["tashkent", "Tashkent", 41.3111, 69.2797]
];
const TZ = 5, R = Math.PI / 180, KAABA = [21.4225, 39.8262];
const sin = x => Math.sin(x * R), cos = x => Math.cos(x * R);
const city = () => CITIES.find(c => c[0] === S.p.city) || CITIES[0];
const PN = ["Tań", "Quyash", "Pesin", "Ásir", "Sham", "Qúptan"];
const PI_ = ["sunrise", "sun", "sun", "sun", "sunset", "moon"];
function calc(y, m, d, LAT, LNG, mad, adj) {      // Nókis rásmiy kestesine sáykeslestirilgen astronomiyalıq esaplaw
  const Dd = Date.UTC(y, m, d, 12) / 864e5 + 2440587.5 - 2451545;
  const g = (357.529 + .98560028 * Dd) % 360, q = (280.459 + .98564736 * Dd) % 360;
  const L = (q + 1.915 * sin(g) + .02 * sin(2 * g)) % 360, e = 23.439 - 3.6e-7 * Dd;
  let RA = Math.atan2(cos(e) * sin(L), cos(L)) / R / 15; RA = ((RA % 24) + 24) % 24;
  const dec = Math.asin(sin(e) * sin(L)) / R;
  let eq = q / 15 - RA; eq = ((eq + 12) % 24 + 24) % 24 - 12;
  const noon = 12 + TZ - LNG / 15 - eq;
  const H = a => Math.acos((sin(-a) - sin(LAT) * sin(dec)) / (cos(LAT) * cos(dec))) / R / 15;
  const A = Math.atan(1 / ((mad === "s" ? 1 : 2) + Math.tan(Math.abs(LAT - dec) * R))) / R;
  const asr = Math.acos((sin(A) - sin(LAT) * sin(dec)) / (cos(LAT) * cos(dec))) / R / 15;
  const T = [noon - H(15.7), noon - H(.833) - 1.5 / 60, noon, noon + asr, noon + H(.833) + 5 / 60, noon + H(15.1)];
  return adj ? T.map((t, i) => t + (adj[i] || 0) / 60) : T;
}
const nowL = () => new Date(Date.now() + TZ * 36e5);
const dkey = n => n.toISOString().slice(0, 10);
const timesFor = dt => { const c = city(); return calc(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), c[2], c[3], S.p.mad, S.p.adj); };
const hm = t => { const m = Math.round(t * 60); return String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
function nextP() {
  const n = nowL(), T = timesFor(n), h = n.getUTCHours() + n.getUTCMinutes() / 60 + n.getUTCSeconds() / 3600;
  let i = T.findIndex(t => t > h), nt;
  if (i < 0) { i = 0; nt = timesFor(new Date(n.getTime() + 864e5))[0] + 24; } else nt = T[i];
  return { i, T, left: Math.max(0, Math.round((nt - h) * 3600)) };
}
const hms = s => [s / 3600 | 0, (s / 60) % 60 | 0, s % 60].map(v => String(v).padStart(2, "0")).join(":");
function bearing(a, b, c, d) {
  const y = Math.sin((d - b) * R) * Math.cos(c * R);
  const x = Math.cos(a * R) * Math.sin(c * R) - Math.sin(a * R) * Math.cos(c * R) * Math.cos((d - b) * R);
  return (Math.atan2(y, x) / R + 360) % 360;
}

/* ---------- hijriy kalendar ---------- */
const HM = ["Muharram", "Safar", "Rabiul-awwal", "Rabiul-axir", "Jumadul-ula", "Jumadul-axira", "Rajab", "Shaban", "Ramazan", "Shawwal", "Zul-qada", "Zul-hijja"];
const GM = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr"];
const WD = ["Ye", "Dú", "Si", "Sá", "Pi", "Ju", "Sh"];
const WDL = ["Yekshembi", "Dúyshembi", "Siyshembi", "Sárshembi", "Piyshembi", "Juma", "Shembi"];
let hf = null; try { hf = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" }); } catch (e) {}
const hj = t => { const o = { d: 1, m: 1, y: 0 }; try { hf.formatToParts(new Date(t)).forEach(p => { if (p.type == "day") o.d = +p.value; if (p.type == "month") o.m = +p.value; if (p.type == "year") o.y = parseInt(p.value); }); } catch (e) {} return o; };
const N0 = nowL(), B = Date.UTC(N0.getUTCFullYear(), N0.getUTCMonth(), N0.getUTCDate(), 12), H0 = hj(B);
const fmtD = t => { const d = new Date(t); return d.getUTCDate() + " " + GM[d.getUTCMonth()]; };
const HA = []; for (let k = -30; k <= 420; k++) HA.push([k, hj(B + k * 864e5)]);
const EV = [["Hijriy jańa jıl", 1, 1], ["Áshúra kúni", 1, 10], ["Mawlid", 3, 12], ["Rajab baslanadı", 7, 1], ["Miraj keshesi", 7, 27], ["Barat keshesi", 8, 15], ["Ramazan baslanadı", 9, 1], ["Qadir keshesi", 9, 27], ["Oraza hayıt", 10, 1], ["Arafa kúni", 12, 9], ["Qurban hayıt", 12, 10]];
const RS = HA.find(x => x[0] >= -29 && x[1].m == 9 && x[1].d == 1);
function ramadan() {
  if (!RS) return null;
  const days = [];
  for (let j = 0; j < 30; j++) { const t = B + (RS[0] + j) * 864e5; if (hj(t).m != 9) break; days.push({ n: j + 1, t }); }
  const td = days.find(r => r.t == B);
  return { start: RS[0], days, td, pre: !td && RS[0] > 0 && RS[0] <= 7, year: hj(B + RS[0] * 864e5).y };
}
const dayOfYear = () => Math.floor((Date.UTC(N0.getUTCFullYear(), N0.getUTCMonth(), N0.getUTCDate()) - Date.UTC(N0.getUTCFullYear(), 0, 0)) / 864e5);

/* ---------- zikr maǵlıwmatları ---------- */
let ITEMS = [], IT = {};
function buildItems() {
  ITEMS = [];
  D.DZ.forEach((d, i) => ITEMS.push({ k: "d" + i, ar: d[1], lat: d[0], mean: i < 5 ? d[2] : "", g: d[3], type: i < 5 ? "z" : "s" }));
  D.N.forEach((l, i) => { const [a, t, m] = l.split("|"); ITEMS.push({ k: "n" + (i + 1), ar: a, lat: t, mean: m, g: 33, type: "n", no: i + 1 }); });
  S.u.forEach(x => ITEMS.push({ k: "c" + x.id, ar: x.ar || "", lat: x.lat, mean: x.mean || "", g: x.g || 33, type: "c" }));
  IT = Object.fromEntries(ITEMS.map(x => [x.k, x]));
}
const HADS = D.HD.map((h, i) => ({ k: "h" + i, t: h[0], s: h[1] }));
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ’'`\-ʼ]/g, "").replace(/ı/g, "i");
const isFav = k => S.f.includes(k);
function togFav(k) { const i = S.f.indexOf(k); if (i < 0) S.f.push(k); else S.f.splice(i, 1); save("f"); hap("sel"); return i < 0; }
const cnt = k => S.c[k] || (S.c[k] = [0, (IT[k] || {}).g || 33, 0]);
const tot = k => (S.c[k] ? S.c[k][2] : 0);

/* ---------- statistika ---------- */
const todayN = () => S.s.d[dkey(nowL())] || 0;
function streak() {
  let s = 0, n = nowL();
  if ((S.s.d[dkey(n)] || 0) < S.p.goal) n = new Date(n.getTime() - 864e5);
  while ((S.s.d[dkey(n)] || 0) >= S.p.goal) { s++; n = new Date(n.getTime() - 864e5); }
  if (s > S.s.b) { S.s.b = s; save("s"); }
  return s;
}
function trimDays(o, max = 120) { const ks = Object.keys(o).sort(); while (ks.length > max) delete o[ks.shift()]; }
const sumDays = (o, n) => { let s = 0; const t = nowL(); for (let i = 0; i < n; i++) { const v = o[dkey(new Date(t.getTime() - i * 864e5))]; s += Array.isArray(v) ? v.length : (v || 0); } return s; };

/* ---------- haptik, dawıs, toast ---------- */
function hap(t) {
  if (!S.p.vib) return;
  try {
    if (tgv("6.1") && TG.HapticFeedback) {
      if (t === "ok") TG.HapticFeedback.notificationOccurred("success");
      else if (t === "sel") TG.HapticFeedback.selectionChanged();
      else TG.HapticFeedback.impactOccurred(t === "mid" ? "medium" : "light");
    } else if (navigator.vibrate) navigator.vibrate(t === "ok" ? [80, 50, 80] : t === "mid" ? 25 : 12);
  } catch (e) {}
}
let AC;
function clk(done) {
  if (!S.p.snd) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime;
    const tone = (f, st, dur, vol, type) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + st); g.gain.setValueAtTime(vol, t + st); g.gain.exponentialRampToValueAtTime(.001, t + st + dur); o.connect(g); g.connect(AC.destination); o.start(t + st); o.stop(t + st + dur + .02); };
    if (done) { tone(880, 0, .6, .16, "sine"); tone(1320, .12, .7, .1, "sine"); tone(1760, .24, .8, .06, "sine"); }
    else { tone(2200, 0, .035, .09, "triangle"); tone(1100, 0, .05, .05, "sine"); }
  } catch (e) {}
}
function toast(m) { const o = $("#toast"); if (o) o.remove(); const e = document.createElement("div"); e.id = "toast"; e.textContent = cvIf(m); document.body.appendChild(e); setTimeout(() => e.remove(), 2300); }

/* ---------- Latın ↔ Kirill (Sazlamalarda) ---------- */
const CM = { a: "а", á: "ә", b: "б", d: "д", e: "е", f: "ф", g: "г", ǵ: "ғ", h: "ҳ", i: "и", ı: "ы", j: "ж", k: "к", q: "қ", l: "л", m: "м", n: "н", ń: "ң", o: "о", ó: "ө", p: "п", r: "р", s: "с", t: "т", u: "у", ú: "ү", v: "в", w: "ў", x: "х", y: "й", z: "з", c: "ц" }, DG = { sh: "ш", ch: "ч", ya: "я", yu: "ю", kh: "х", gh: "ғ", dh: "з" };
const cv = s => s.replace(/sh|ch|ya|yu|kh|gh|dh|[a-záǵńóúı]/gi, m => { const l = m.toLowerCase(), r = DG[l] || CM[l]; return r ? (m[0] !== m[0].toLowerCase() ? r.toUpperCase() : r) : m; });
const cvIf = s => S.p.lang === "c" ? cv(s) : s;
const MM = new WeakMap(); let CY = false;
function px(n) {
  const p = n.parentNode; if (!p || (p.closest && p.closest("[translate=no],.ar,.qr,script,style"))) return;
  let r = MM.get(n); if (!r || (n.nodeValue !== r.o && n.nodeValue !== r.c)) { r = { o: n.nodeValue }; MM.set(n, r); }
  r.c = CY ? cv(r.o) : r.o; if (n.nodeValue !== r.c) n.nodeValue = r.c;
}
function walk(root) { const w = document.createTreeWalker(root, 4), a = []; let n; while ((n = w.nextNode())) a.push(n); a.forEach(px); }
function phs(root) { $$("[placeholder]", root).forEach(e => { e.dataset.ph = e.dataset.ph || e.placeholder; e.placeholder = CY ? cv(e.dataset.ph) : e.dataset.ph; }); }
function setLang(c) { CY = c; S.p.lang = c ? "c" : "l"; walk(document.body); phs(document); document.documentElement.lang = c ? "kaa-Cyrl" : "kaa-Latn"; }
