"use strict";
/* NUR ZIKR v2 */
const CFG = {
  API: "",               // Cloudflare Worker siltemesi (statistika + jámáát zikri). Bos bolsa: tek jergilikli.
  BOT: "nur_zikr_bot",
  VER: "2.0"
};
const D = window.NZ_DATA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const TG = (window.Telegram && Telegram.WebApp && Telegram.WebApp.platform && Telegram.WebApp.platform !== "unknown") ? Telegram.WebApp : null;
const tgv = v => !!(TG && TG.isVersionAtLeast && TG.isVersionAtLeast(v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtN = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/* ---------- ikonkalar ---------- */
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  beads: '<g fill="currentColor" stroke="none"><circle cx="12" cy="3.2" r="1.6"/><circle cx="16.6" cy="4.8" r="1.6"/><circle cx="19.2" cy="8.9" r="1.6"/><circle cx="18.4" cy="13.6" r="1.6"/><circle cx="7.4" cy="4.8" r="1.6"/><circle cx="4.8" cy="8.9" r="1.6"/><circle cx="5.6" cy="13.6" r="1.6"/><circle cx="9" cy="16.8" r="1.6"/><circle cx="15" cy="16.8" r="1.6"/></g><path d="M12 17.2v1.6M10.3 22h3.4l-.6-3h-2.2z"/>',
  mosque: '<path d="M3 21h18M5 21V11M19 21V11M5 11V8.5M19 11V8.5M7.5 21v-5a4.5 4.5 0 0 1 9 0v5M12 4.5c-2.6 1.7-4 3.4-4 5.5h8c0-2.1-1.4-3.8-4-5.5zM12 2.5v2"/>',
  book: '<path d="M3 5.5c3-1.2 6-1.2 9 .8 3-2 6-2 9-.8v13.5c-3-1.2-6-1.2-9 .8-3-2-6-2-9-.8zM12 6.3V20"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  share: '<path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6 6 0 0 1 3.5 5.8"/>',
  flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.8 2.5-5 .5 1.8 1.5 2.5 2.5 2.5C12 8 11 6 12 3z"/>',
  reset: '<path d="M4 4v6h6"/><path d="M20 12a8 8 0 0 0-14.6-4.5L4 10M4 14a8 8 0 0 0 14.6 4.5"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M12 8.5v6M9 11.5h6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9S9.5 5.7 12 3z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r=".8"/>',
  quote: '<path d="M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6"/>',
  send: '<path d="M21 3 3 10.5l7 2.5 2.5 7z"/><path d="m21 3-11 10"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  vib: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 8v8M20 8v8"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>'
};
const ic = (n, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- saqlaw: localStorage + Telegram CloudStorage ---------- */
const KEYS = { c: "nz_c", s: "nz_s", p: "nz_p", f: "nz_f", r: "nz_r", z: "nz_z" };
const S = {
  c: {},                                   // k -> [sanaq, maqset, jámi]
  s: { d: {}, t: 0, b: 0, j: 0 },          // kúnler, jámi, eń jaqsı seriya, jámáátqa qosılǵan
  p: { city: "nukus", theme: "auto", lang: "l", snd: 1, vib: 1, goal: 100, fs: 1, last: "" },
  f: [], r: {}, z: {}
};
const U = {};
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};
const pack = k => JSON.stringify({ u: U[k] || 0, v: S[k] });
function unpack(raw) { try { const o = JSON.parse(raw); if (o && o.v !== undefined) return o; } catch (e) {} return null; }
function put(k, v) { S[k] = Array.isArray(S[k]) ? (Array.isArray(v) ? v : []) : Object.assign({}, S[k], v); }
function loadLocal() {
  let any = false;
  for (const k in KEYS) { const o = unpack(ls.get(KEYS[k])); if (o) { put(k, o.v); U[k] = o.u; any = true; } }
  if (!any) {                               // v1 den kóshiriw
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
function save(k) {
  U[k] = Date.now(); ls.set(KEYS[k], pack(k)); dirty.add(k);
  clearTimeout(cloudT); cloudT = setTimeout(flushCloud, 1500);
}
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
const PN = ["Tań", "Quyash", "Pesin", "Ásir", "Sham", "Quptan"];
const PI_ = ["moon", "sun", "sun", "sun", "moon", "moon"];
function calc(y, m, d, LAT, LNG) {      // Nókis rásmiy kestesine sáykeslestirilgen (Hanafiy ásir)
  const Dd = Date.UTC(y, m, d, 12) / 864e5 + 2440587.5 - 2451545;
  const g = (357.529 + .98560028 * Dd) % 360, q = (280.459 + .98564736 * Dd) % 360;
  const L = (q + 1.915 * sin(g) + .02 * sin(2 * g)) % 360, e = 23.439 - 3.6e-7 * Dd;
  let RA = Math.atan2(cos(e) * sin(L), cos(L)) / R / 15; RA = ((RA % 24) + 24) % 24;
  const dec = Math.asin(sin(e) * sin(L)) / R;
  let eq = q / 15 - RA; eq = ((eq + 12) % 24 + 24) % 24 - 12;
  const noon = 12 + TZ - LNG / 15 - eq;
  const H = a => Math.acos((sin(-a) - sin(LAT) * sin(dec)) / (cos(LAT) * cos(dec))) / R / 15;
  const A = Math.atan(1 / (2 + Math.tan(Math.abs(LAT - dec) * R))) / R;
  const asr = Math.acos((sin(A) - sin(LAT) * sin(dec)) / (cos(LAT) * cos(dec))) / R / 15;
  return [noon - H(15.7), noon - H(.833) - 1.5 / 60, noon, noon + asr, noon + H(.833) + 5 / 60, noon + H(15.1)];
}
const nowL = () => new Date(Date.now() + TZ * 36e5);
const dkey = n => n.toISOString().slice(0, 10);
const timesFor = dt => { const c = city(); return calc(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), c[2], c[3]); };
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

/* ---------- maǵlıwmatlar ---------- */
const ITEMS = [];
D.DZ.forEach((d, i) => ITEMS.push({ k: "d" + i, ar: d[1], lat: d[0], mean: i < 5 ? d[2] : "", g: d[3], type: i < 5 ? "z" : "s" }));
D.N.forEach((l, i) => { const [a, t, m] = l.split("|"); ITEMS.push({ k: "n" + (i + 1), ar: a, lat: t, mean: m, g: 33, type: "n", no: i + 1 }); });
const IT = Object.fromEntries(ITEMS.map(x => [x.k, x]));
const DUAS = D.DU.map((d, i) => ({ k: "u" + i, t: d[0], ar: d[1], lat: d[2], tr: d[3] }));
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
function trimDays() { const ks = Object.keys(S.s.d).sort(); while (ks.length > 120) delete S.s.d[ks.shift()]; }

/* ---------- haptik, dawıs ---------- */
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
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = done ? "sine" : "square"; o.frequency.setValueAtTime(done ? 660 : 1900, t);
    if (done) o.frequency.setValueAtTime(990, t + .14);
    g.gain.setValueAtTime(done ? .22 : .11, t); g.gain.exponentialRampToValueAtTime(.001, t + (done ? .5 : .045));
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + (done ? .52 : .05));
  } catch (e) {}
}
function toast(m) { const o = $("#toast"); if (o) o.remove(); const e = document.createElement("div"); e.id = "toast"; e.textContent = m; document.body.appendChild(e); setTimeout(() => e.remove(), 2200); }

/* ---------- tema ---------- */
function applyTheme() {
  const t = S.p.theme;
  const dark = t === "dark" || (t === "auto" && (TG && TG.colorScheme ? TG.colorScheme === "dark" : !matchMedia("(prefers-color-scheme: light)").matches));
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const bg = dark ? "#0a1220" : "#f5f1e8";
  const m = $('meta[name="theme-color"]'); if (m) m.content = bg;
  if (TG) try { if (tgv("6.1")) { TG.setHeaderColor(bg); TG.setBackgroundColor(bg); } if (tgv("7.10")) TG.setBottomBarColor(bg); } catch (e) {}
}

/* ---------- router ---------- */
const TABS = [["home", "Bas bet", "home"], ["tasbeh", "Tasbeh", "beads"], ["namaz", "Namaz", "mosque"], ["duwa", "Duwa", "book"], ["more", "Kóbirek", "grid"]];
let tab = "home", stack = [], seg = { tasbeh: "z", duwa: "d" }, q = { tasbeh: "", duwa: "" };
const PAGES = {};
function go(t) { tab = t; stack = []; render(); scrollTo(0, 0); hap("sel"); }
function open(p) { stack.push(p); render(); scrollTo(0, 0); }
function back() {
  if ($("#shv")) return $("#shv").remove(), syncBack();
  if ($("#sheet")) return closeSheet();
  if (!$("#ctr").classList.contains("hide")) return closeCounter();
  if (stack.length) { stack.pop(); render(); scrollTo(0, 0); }
}
function syncBack() {
  const need = stack.length || !$("#ctr").classList.contains("hide") || $("#sheet") || $("#shv");
  if (TG && tgv("6.1")) try { need ? TG.BackButton.show() : TG.BackButton.hide(); } catch (e) {}
}
function render() {
  const page = stack.length ? stack[stack.length - 1] : tab;
  stopQibla();
  const P = PAGES[page]; const r = P();
  $("#top").innerHTML = (stack.length ? `<button id="bk" data-a="back" aria-label="Artqa">${ic("left")}</button>` : "") +
    `<div class="tt"><h1>${r.t}</h1>${r.s ? `<small>${r.s}</small>` : ""}</div>` +
    `<button class="chipbtn" data-a="lang">${ic("globe")}${S.p.lang === "c" ? "Кир" : "Lat"}</button>`;
  $("#view").innerHTML = `<div class="view">${r.h}</div>`;
  $$("#nav button").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
  if (r.after) r.after();
  syncBack();
}

/* ---------- BAS BET ---------- */
function greet() { return "Assalawma áleykum"; }
function heroHTML(full) {
  const p = nextP(), c = city();
  return `<div class="hero">
    <button class="pill" data-a="city">${ic("pin")}${esc(c[1])}</button>
    <div class="lbl">${ic("bell")}Keyingi: ${PN[p.i]} · ${hm(p.T[p.i])}</div>
    <div class="big num" id="cd">${hms(p.left)}</div>
    <div class="sub">${full ? "Namazǵa qalǵan waqıt" : `${H0.d} ${HM[H0.m - 1]} ${H0.y} · ${WDL[N0.getUTCDay()]}`}</div>
    ${artSVG()}
    <div class="ptimes">${p.T.map((t, j) => `<div class="${j === p.i ? "on" : ""}">${PN[j]}<b class="num">${hm(t)}</b></div>`).join("")}</div>
  </div>`;
}
function artSVG() {
  return `<svg class="art" viewBox="0 0 400 118" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="mg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0a2236" stop-opacity=".0"/><stop offset=".35" stop-color="#081a2b" stop-opacity=".85"/><stop offset="1" stop-color="#06121f"/></linearGradient></defs>
  <g fill="#f4d98c" opacity=".7"><circle cx="40" cy="14" r="1"/><circle cx="96" cy="30" r="1.3"/><circle cx="150" cy="10" r=".9"/><circle cx="250" cy="22" r="1.1"/><circle cx="318" cy="12" r="1"/><circle cx="372" cy="34" r="1.3"/></g>
  <path fill="url(#mg)" d="M0 118V84h28V58l4-8 4 8v26h24V70c0-14 18-24 18-24s18 10 18 24v14h22V60c0-24 42-38 42-38s4 3 4 3V10l2-6 2 6v15s38 14 38 35v24h22V70c0-14 18-24 18-24s18 10 18 24v14h24V58l4-8 4 8v26h28v34z"/>
  <g fill="#f4d98c" opacity=".85"><rect x="196" y="74" width="8" height="16" rx="4"/><rect x="74" y="74" width="5" height="10" rx="2.5"/><rect x="321" y="74" width="5" height="10" rx="2.5"/></g></svg>`;
}
function ringSVG(v, g) {
  const p = Math.min(1, v / g), C = 2 * Math.PI * 40;
  return `<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="var(--sf2)" stroke-width="10"/><circle cx="50" cy="50" r="40" fill="none" stroke="url(#rgg)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}" transform="rotate(-90 50 50)"/><defs><linearGradient id="rgg"><stop offset="0" stop-color="#2bb489"/><stop offset="1" stop-color="#f1cf72"/></linearGradient></defs><text x="50" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="var(--tx)" font-family="Manrope,sans-serif">${Math.round(p * 100)}%</text></svg>`;
}
function jamaatHTML() {
  const live = !!CFG.API && JM.ok, p = live ? Math.min(1, JM.total / JM.goal) : 0;
  return `<div class="card">
    <div style="display:flex;align-items:center;gap:10px"><div class="ib" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(43,180,137,.13);color:var(--em)">${ic("users")}</div>
    <div style="flex:1"><b style="font-size:18px">${esc(JM.title)}</b><br><small class="mut">${live ? `${fmtN(JM.people)} adam qatnasıp atır` : "Birgelikte salawat aytamız"}</small></div></div>
    ${live ? `<div class="bar"><i style="width:${(p * 100).toFixed(2)}%"></i></div><div style="display:flex;justify-content:space-between;font-size:15px"><b class="num">${fmtN(JM.total)}</b><span class="mut num">/ ${fmtN(JM.goal)}</span></div>` : `<p class="note" style="margin:10px 0 0">Ulıwma sanaq server jalǵanǵanda kórinedi.</p>`}
    <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px;gap:10px"><span class="mut" style="font-size:15px">Siziń úlesińiz: <b class="gold num">${fmtN(S.s.j)}</b></span><button class="btn" data-a="openz" data-k="d5">${ic("heart")}Salawat aytıw</button></div>
  </div>`;
}
PAGES.home = () => {
  const r = ramadan(), st = streak(), tn = todayN(), hd = HADS[dayOfYear() % HADS.length], last = IT[S.p.last];
  const banner = r && r.td ? `<div class="banner" data-a="page" data-p="ramazan">${ic("moon")}<div style="flex:1">Ramazan ${r.td.n}-kúni · Saharlik <b>${hm(timesFor(new Date(r.td.t))[0])}</b> · Iftar <b>${hm(timesFor(new Date(r.td.t))[4])}</b></div>${ic("right", "chev")}</div>`
    : r && r.pre ? `<div class="banner" data-a="page" data-p="ramazan">${ic("moon")}<div style="flex:1">Ramazan baslanıwına <b>${r.start} kún</b> qaldı. Tayarlıq kóriń!</div>${ic("right", "chev")}</div>` : "";
  return {
    t: greet(), s: `${N0.getUTCDate()} ${GM[N0.getUTCMonth()]} · ${H0.d} ${HM[H0.m - 1]} ${H0.y}`,
    h: banner + heroHTML(false) +
      `<div class="card goal"><div>${ringSVG(tn, S.p.goal)}</div><div class="gt"><span>Búgingi zikr</span><br><b class="num">${fmtN(tn)}</b> <span>/ ${S.p.goal}</span><br>${st ? `<span class="streak">${ic("flame")}${st} kún izbe-iz</span>` : `<span class="mut" style="font-size:14px">Maqsetke jetip, seriya baslań</span>`}</div></div>
      <button class="btn gold w" data-a="openz" data-k="${last ? last.k : "d0"}" style="margin-bottom:12px">${ic("beads")}${last ? "Dawam etiw: " + esc(last.lat.length > 22 ? last.lat.slice(0, 22) + "…" : last.lat) : "Zikr baslaw"}</button>` +
      `<div class="qg">
        <button data-a="page" data-p="qibla"><span class="ib">${ic("compass")}</span>Qıbla</button>
        <button data-a="page" data-p="kalendar"><span class="ib">${ic("cal")}</span>Kalendar</button>
        <button data-a="page" data-p="ramazan"><span class="ib">${ic("moon")}</span>Ramazan</button>
        <button data-a="page" data-p="stats"><span class="ib">${ic("chart")}</span>Statistika</button>
        <button data-a="page" data-p="zakat"><span class="ib">${ic("coins")}</span>Zakat</button>
        <button data-a="page" data-p="favs"><span class="ib">${ic("star")}</span>Saylanǵan</button>
      </div>` +
      `<div class="sec">Jamaat zikri</div>` + jamaatHTML() +
      `<div class="sec">Búgingi hadis <a data-a="page" data-p="hadis">Barlıǵı</a></div>
      <div class="card"><div class="gold">${ic("quote")}</div><div class="hq">${esc(hd.t)}</div><span class="src">${ic("check")}Sahıyh · ${esc(hd.s)}</span></div>
      <button class="btn ghost w" data-a="shareapp">${ic("send")}Dostlarǵa usınıs etiw</button>`
  };
};
function dayOfYear() { return Math.floor((Date.UTC(N0.getUTCFullYear(), N0.getUTCMonth(), N0.getUTCDate()) - Date.UTC(N0.getUTCFullYear(), 0, 0)) / 864e5); }

/* ---------- TASBEH ---------- */
function zItem(x) {
  return `<div class="card tap zk" data-a="openz" data-k="${x.k}"><div class="zt"><div class="ar">${x.ar}</div><b>${esc(x.lat)}</b>${x.mean ? `<small>${esc(x.mean)}</small>` : ""}</div>
  <div class="zm"><button class="star${isFav(x.k) ? " on" : ""}" data-a="fav" data-k="${x.k}" aria-label="Saylaw">${ic("star")}</button>${tot(x.k) ? `<span class="cnt num">${fmtN(tot(x.k))}</span>` : ""}</div></div>`;
}
function nItem(x) {
  return `<div class="card tap nm" data-a="openz" data-k="${x.k}"><span class="no">${x.no}${tot(x.k) ? " · " + fmtN(tot(x.k)) : ""}</span><button class="star${isFav(x.k) ? " on" : ""}" data-a="fav" data-k="${x.k}" aria-label="Saylaw">${ic("star")}</button><div class="ar">${x.ar}</div><b>${esc(x.lat)}</b><span>${esc(x.mean)}</span></div>`;
}
function tasbehList() {
  const s = seg.tasbeh, qq = norm(q.tasbeh);
  let L = ITEMS.filter(x => s === "f" ? isFav(x.k) : x.type === s);
  if (qq) L = ITEMS.filter(x => norm(x.lat + " " + x.mean + " " + (x.no || "")).includes(qq) || x.ar.includes(q.tasbeh));
  if (!L.length) return `<div class="card mut" style="text-align:center">${s === "f" && !qq ? "Saylanǵanlar ázirshe bos. Juldızsha ★ basıp qosıń." : "Hesh nárse tabılmadı"}</div>`;
  const names = L.filter(x => x.type === "n"), other = L.filter(x => x.type !== "n");
  return other.map(zItem).join("") + (names.length ? `<div class="nmg">${names.map(nItem).join("")}</div>` : "");
}
PAGES.tasbeh = () => ({
  t: "Zikr tasbeh", s: `Búgin ${fmtN(todayN())} zikr · maqset ${S.p.goal}`,
  h: `<div class="seg" data-g="tasbeh">${[["z", "Zikrler"], ["s", "Salawatlar"], ["n", "99 at"], ["f", "★ Saylanǵan"]].map(([k, l]) => `<button class="${seg.tasbeh === k ? "on" : ""}" data-a="seg" data-v="${k}">${l}</button>`).join("")}</div>
  <div class="search">${ic("search")}<input id="qs" data-g="tasbeh" placeholder="Izlew: Rahman, salawat, keshirim…" value="${esc(q.tasbeh)}" autocomplete="off"></div>
  <div id="lst">${tasbehList()}</div>`
});

/* ---------- NAMAZ ---------- */
PAGES.namaz = () => {
  const p = nextP(), c = city(), n = nowL();
  const rows = p.T.map((t, j) => `<div class="rowt${j === p.i ? " on" : ""}"><span class="ps">${ic(PI_[j])}${PN[j]}</span><b>${hm(t)}</b></div>`).join("");
  const y = n.getUTCFullYear(), m = n.getUTCMonth(), dn = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  let tb = `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:15px;text-align:center" class="num"><tr class="mut"><th style="padding:6px 2px">Kún</th>${PN.map(x => `<th>${x}</th>`).join("")}</tr>`;
  for (let d = 1; d <= dn; d++) { const T = calc(y, m, d, c[2], c[3]); tb += `<tr style="${d === n.getUTCDate() ? "background:rgba(43,180,137,.15);font-weight:800" : ""}"><td style="padding:7px 2px">${d}</td>${T.map(t => `<td>${hm(t)}</td>`).join("")}</tr>`; }
  tb += "</table></div>";
  return {
    t: "Namaz waqıtları", s: `${c[1]} · ${N0.getUTCDate()} ${GM[N0.getUTCMonth()]}, ${WDL[N0.getUTCDay()]}`,
    h: `<div class="hero" style="padding-bottom:96px"><button class="pill" data-a="city">${ic("pin")}${esc(c[1])}</button><div class="lbl">${ic("bell")}Keyingi: ${PN[p.i]}</div><div class="big num" id="cd">${hms(p.left)}</div><div class="sub">${PN[p.i]} waqtı ${hm(p.T[p.i])} da kiredi</div>${artSVG()}</div>
    <div class="card">${rows}</div>
    <div class="card tap li" data-a="remind" style="padding:14px"><span class="ib">${ic("bell")}</span><span class="lt"><b>Namaz eskertiwleri</b><small>Bot namazdan aldın xabar jiberedi</small></span>${ic("right", "chev")}</div>
    <div class="card tap li" data-a="page" data-p="qibla" style="padding:14px"><span class="ib">${ic("compass")}</span><span class="lt"><b>Qıbla baǵdarı</b><small>${Math.round(bearing(c[2], c[3], KAABA[0], KAABA[1]))}° · kompas penen tabıw</small></span>${ic("right", "chev")}</div>
    <details class="dw"><summary><span class="t">${GM[m]} ayınıń kestesi</span>${ic("right", "chev")}</summary><div class="bd">${tb}</div></details>
    <p class="note">Waqıtlar ${esc(c[1])} koordinataları boyınsha esaplanadı hám Nókistiń rásmiy kestesine sáykeslestirilgen (Hanafiy ásir). Basqa qalalarda 1–2 minut parıq bolıwı múmkin.</p>`
  };
};

/* ---------- DUWA ---------- */
function duaHTML(x) {
  return `<details class="dw"><summary><span class="t">${esc(x.t)}</span><button class="star${isFav(x.k) ? " on" : ""}" data-a="fav" data-k="${x.k}">${ic("star")}</button>${ic("right", "chev")}</summary><div class="bd"><div class="ar">${x.ar}</div><p class="tr">${esc(x.lat)}</p><p class="mn">${esc(x.tr)}</p></div></details>`;
}
function hadHTML(x, i) {
  return `<div class="card"><div style="display:flex;gap:8px;align-items:flex-start"><b class="gold" style="font-size:15px;min-width:24px">${i + 1}.</b><div style="flex:1;font-size:18px;line-height:1.55">${esc(x.t)}</div><button class="star${isFav(x.k) ? " on" : ""}" data-a="fav" data-k="${x.k}">${ic("star")}</button></div><span class="src" style="margin-top:8px">${ic("check")}${esc(x.s)}</span></div>`;
}
function duwaList() {
  const s = seg.duwa, qq = norm(q.duwa);
  if (s === "h") { let L = HADS.map((x, i) => [x, i]); if (qq) L = L.filter(([x]) => norm(x.t + x.s).includes(qq)); return L.map(([x, i]) => hadHTML(x, i)).join("") || `<div class="card mut">Tabılmadı</div>`; }
  if (s === "r") return D.DR.map((d, i) => duaHTML({ k: "r" + i, t: d[0], ar: d[1], lat: d[2], tr: d[3] })).join("");
  let L = DUAS; if (s === "f") L = L.filter(x => isFav(x.k));
  if (qq) L = DUAS.filter(x => norm(x.t + " " + x.lat + " " + x.tr).includes(qq));
  return L.map(duaHTML).join("") || `<div class="card mut" style="text-align:center">${s === "f" ? "Saylanǵan duwalar joq. ★ basıp qosıń." : "Tabılmadı"}</div>`;
}
PAGES.duwa = () => ({
  t: "Duwalar hám hadisler", s: `${DUAS.length} duwa · ${HADS.length} sahıyh hadis`,
  h: `<div class="seg" data-g="duwa">${[["d", "Duwalar"], ["h", "Hadisler"], ["r", "Ramazan"], ["f", "★ Saylanǵan"]].map(([k, l]) => `<button class="${seg.duwa === k ? "on" : ""}" data-a="seg" data-v="${k}">${l}</button>`).join("")}</div>
  <div class="search">${ic("search")}<input id="qs" data-g="duwa" placeholder="Izlew: uyqı, sapar, tamaq…" value="${esc(q.duwa)}" autocomplete="off"></div>
  <div id="lst">${duwaList()}</div>`
});

/* ---------- KÓBIREK ---------- */
const li = (a, icn, t, s, p = "") => `<div class="li tap" data-a="${a}" ${p}><span class="ib">${ic(icn)}</span><span class="lt"><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span>${ic("right", "chev")}</div>`;
PAGES.more = () => ({
  t: "Kóbirek", s: "NUR ZIKR v" + CFG.VER,
  h: `<div class="card" style="padding:4px 12px">
      ${li("page", "chart", "Statistika", "Grafik, seriya, eń kóp aytılǵanlar", 'data-p="stats"')}
      ${li("page", "compass", "Qıbla", "Kompas penen baǵdar", 'data-p="qibla"')}
      ${li("page", "cal", "Islam kalendarı", "Hijriy sáneler hám áhmiyetli kúnler", 'data-p="kalendar"')}
      ${li("page", "moon", "Ramazan", "Saharlik, iftar, oraza belgisi", 'data-p="ramazan"')}
      ${li("page", "coins", "Zakat kalkulyatorı", "Nisab hám zakat muǵdarı", 'data-p="zakat"')}
      ${li("page", "star", "Saylanǵanlar", "Zikr, duwa hám hadisler", 'data-p="favs"')}
    </div>
    <div class="card" style="padding:4px 12px">
      ${li("remind", "bell", "Namaz eskertiwleri", "Bot arqalı, qalańızǵa qaray")}
      ${li("sharecard", "share", "Búgingi nátiyjeni bólisiw", "Stories ushın suwret")}
      ${li("shareapp", "send", "Dostlarǵa usınıs etiw", "@" + CFG.BOT)}
      ${li("page", "sliders", "Sazlamalar", "Tema, til, dawıs, maqset", 'data-p="settings"')}
    </div>
    <p class="note" style="text-align:center">NUR ZIKR · Zikr · Duwa · Namaz · Hadis · Kalendar<br>Maǵlıwmatlar Telegram bultında saqlanadı.</p>`
});

/* ---------- STATISTIKA ---------- */
PAGES.stats = () => {
  const n = nowL(), days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(n.getTime() - i * 864e5); days.push([WD[d.getUTCDay()], S.s.d[dkey(d)] || 0]); }
  const mx = Math.max(S.p.goal, ...days.map(d => d[1])), w7 = days.reduce((a, d) => a + d[1], 0);
  let m30 = 0; for (let i = 0; i < 30; i++) m30 += S.s.d[dkey(new Date(n.getTime() - i * 864e5))] || 0;
  const top = ITEMS.filter(x => tot(x.k)).sort((a, b) => tot(b.k) - tot(a.k)).slice(0, 5), st = streak();
  return {
    t: "Statistika", s: "Siziń zikr jolıńız",
    h: `<div class="kpis"><div class="kpi"><span>Búgin</span><b class="num gold">${fmtN(days[6][1])}</b></div><div class="kpi"><span>Seriya</span><b class="num">${st} <small style="font-size:15px" class="mut">kún</small></b></div>
      <div class="kpi"><span>7 kún</span><b class="num">${fmtN(w7)}</b></div><div class="kpi"><span>30 kún</span><b class="num">${fmtN(m30)}</b></div>
      <div class="kpi"><span>Jámi</span><b class="num em">${fmtN(S.s.t)}</b></div><div class="kpi"><span>Eń uzın seriya</span><b class="num">${S.s.b} <small style="font-size:15px" class="mut">kún</small></b></div></div>
      <div class="sec">Sońǵı 7 kún</div>
      <div class="card"><div class="chart">${days.map(([l, v]) => `<div><i class="${v < S.p.goal ? "lo" : ""}" style="height:${Math.max(3, v / mx * 100)}%"><em>${v || ""}</em></i><span>${l}</span></div>`).join("")}</div><p class="note">Altın baǵana — kúnlik maqsetke (${S.p.goal}) jetken kún.</p></div>
      <div class="sec">Eń kóp aytılǵanlar</div>
      <div class="card" style="padding:4px 14px">${top.length ? top.map(x => `<div class="rowt" data-a="openz" data-k="${x.k}" style="font-size:17px;cursor:pointer"><span>${esc(x.lat)}</span><b class="gold">${fmtN(tot(x.k))}</b></div>`).join("") : `<p class="mut">Ázirshe zikr joq</p>`}</div>
      <button class="btn gold w" data-a="sharecard">${ic("share")}Nátiyjeni bólisiw</button>`
  };
};

/* ---------- KALENDAR ---------- */
let mo = 0;
PAGES.kalendar = () => {
  const f = new Date(Date.UTC(N0.getUTCFullYear(), N0.getUTCMonth() + mo, 1, 12)), Y = f.getUTCFullYear(), M = f.getUTCMonth(), n = new Date(Date.UTC(Y, M + 1, 0)).getUTCDate(), w = (f.getUTCDay() + 6) % 7;
  let h = ["Dú", "Si", "Sá", "Pi", "Ju", "Sh", "Ye"].map(x => `<div class="hd">${x}</div>`).join("") + "<div></div>".repeat(w);
  for (let d = 1; d <= n; d++) { const t = Date.UTC(Y, M, d, 12), x = hj(t), ev = EV.some(e => e[1] == x.m && e[2] == x.d); h += `<div class="${t == B ? "td" : ""}${ev ? " ev" : ""}">${d}<small>${x.d == 1 ? HM[x.m - 1].slice(0, 5) : x.d}</small></div>`; }
  const evs = EV.map(e => { const a = HA.find(x => x[0] >= 0 && x[1].m == e[1] && x[1].d == e[2]); return a ? [e[0], a[0]] : null; }).filter(Boolean).sort((a, b) => a[1] - b[1]);
  return {
    t: "Islam kalendarı", s: `${H0.d} ${HM[H0.m - 1]} ${H0.y} h.`,
    h: `<div class="hero" style="padding-bottom:20px"><div class="lbl">${ic("moon")}Búgingi hijriy sáne</div><div class="big sm">${H0.d} ${HM[H0.m - 1]}</div><div class="sub">${H0.y} hijriy jıl · ${fmtD(B)} ${N0.getUTCFullYear()}</div></div>
    <div class="card"><div class="mh"><button class="ibtn" data-a="mo" data-v="-1">${ic("left")}</button><b>${GM[M]} ${Y}</b><button class="ibtn" data-a="mo" data-v="1">${ic("right")}</button></div><div class="cal">${h}</div></div>
    <div class="sec">Aldaǵı áhmiyetli kúnler</div>
    <div class="card" style="padding:4px 14px">${evs.map(e => `<div class="rowt" style="font-size:17px"><span>${e[0]}<br><small class="mut">${fmtD(B + e[1] * 864e5)}, ${WDL[new Date(B + e[1] * 864e5).getUTCDay()]}</small></span><b class="gold" style="font-size:17px">${e[1] ? e[1] + " kún" : "búgin"}</b></div>`).join("")}</div>
    <p class="note">Kúnler ay kóriniwine qaray 1 kúnge parıq qılıwı múmkin.</p>`
  };
};

/* ---------- RAMAZAN ---------- */
PAGES.ramazan = () => {
  const r = ramadan();
  if (!r) return { t: "Ramazan", h: `<div class="card">Maǵlıwmat joq</div>` };
  const T = d => timesFor(new Date(d.t));
  const key = String(r.year), done = S.r[key] || [];
  let top;
  if (r.td) { const tt = T(r.td); top = `<div class="hero" style="padding-bottom:20px"><div class="lbl">${ic("moon")}Ramazan ${r.td.n}-kúni · ${esc(city()[1])}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><div><div class="sub">Saharlik (awız jabıw)</div><div class="big num" style="font-size:38px">${hm(tt[0])}</div></div><div><div class="sub">Iftar (awız ashıw)</div><div class="big num" style="font-size:38px">${hm(tt[4])}</div></div></div></div>`; }
  else if (r.start > 0) top = `<div class="hero" style="padding-bottom:20px"><div class="lbl">${ic("moon")}Ramazan ${r.year}</div><div class="big">${r.start} kún</div><div class="sub">qaldı · baslanıwı ${fmtD(B + r.start * 864e5)} (shama menen)</div></div>`;
  else top = `<div class="hero" style="padding-bottom:20px"><div class="lbl">${ic("moon")}Ramazan ${r.year}</div><div class="big">Tamamlandı</div><div class="sub">Alla orazalarıńızdı qabıl etsin</div></div>`;
  const active = r.start <= 0;
  const grid = r.days.map(d => { const fut = d.t > B; return `<button class="${done.includes(d.n) ? "on" : ""}${d.t == B ? " td" : ""}" data-a="rday" data-v="${d.n}" ${fut || !active ? "disabled" : ""}>${d.n}</button>`; }).join("");
  const showInfo = r.td || r.pre || r.start <= 0;
  return {
    t: "Ramazan", s: r.td ? `${r.td.n}-kún · ${done.length} oraza belgilendi` : "Mubarak ay",
    h: top + `<div class="sec">Oraza belgisi <span class="gold">${done.length}/${r.days.length}</span></div><div class="card"><div class="rt">${grid}</div><p class="note">${active ? "Tutqan orazańızdı belgilep barıń." : "Ramazan baslanǵanda belgilew ashıladı."}</p></div>` +
      (showInfo ? `<div class="sec">Ramazan duwaları</div>` + D.DR.map((d, i) => duaHTML({ k: "r" + i, t: d[0], ar: d[1], lat: d[2], tr: d[3] })).join("") +
        `<details class="dw"><summary><span class="t">Saharlik / iftar kestesi</span>${ic("right", "chev")}</summary><div class="bd">${r.days.map(d => { const t = T(d); return `<div class="rowt" style="font-size:16px${d.t == B ? ";color:var(--em);font-weight:800" : ""}"><span>${d.n}-Ramazan · ${fmtD(d.t)}</span><span class="num">${hm(t[0])} / <b style="font-size:17px">${hm(t[4])}</b></span></div>`; }).join("")}</div></details>`
        : `<p class="note">Oraza duwaları hám keste Ramazanǵa bir hápte qalǵanda ashıladı.</p>`)
  };
};

/* ---------- ZAKAT ---------- */
const ZF = [["cash", "Naq aqsha (sum)"], ["bank", "Bank hám kartadaǵı aqsha (sum)"], ["goldv", "Altın-zergerlik bahası (sum)"], ["trade", "Sawda tovarları bahası (sum)"], ["owed", "Basqalardan alatın qarız (sum)"], ["debt", "Óziń tólewiń kerek qarız (sum)"]];
function zakatCalc() {
  const z = S.z, v = k => +(String(z[k] || "").replace(/\s/g, "")) || 0;
  const net = v("cash") + v("bank") + v("goldv") + v("trade") + v("owed") - v("debt");
  const nis = 85 * v("gp");
  return { net, nis, due: nis > 0 && net >= nis ? net * .025 : 0 };
}
function zakatRes() {
  const r = zakatCalc();
  if (!r.nis) return `<p class="mut" style="margin:0">Nisabtı esaplaw ushın 1 gramm altın bahasın kirgiziń.</p>`;
  return `<div class="rowt" style="font-size:17px"><span>Jámi mal</span><b class="num">${fmtN(r.net)}</b></div><div class="rowt" style="font-size:17px"><span>Nisab (85 g altın)</span><b class="num">${fmtN(r.nis)}</b></div>` +
    (r.due ? `<div style="margin-top:12px;text-align:center"><div class="mut">Tólenetuǵın zakat (2.5%)</div><div style="font-size:36px;font-weight:800" class="gold num">${fmtN(r.due)} sum</div></div>` : `<p style="margin:12px 0 0;font-weight:700" class="em">Mal nisabqa jetpeydi — zakat parız emes.</p>`);
}
PAGES.zakat = () => ({
  t: "Zakat kalkulyatorı", s: "Nisab · 2.5%",
  h: `<div class="card">${ZF.map(([k, l]) => `<div class="fld"><label>${l}</label><input inputmode="numeric" data-z="${k}" value="${esc(S.z[k] || "")}" placeholder="0"></div>`).join("")}
    <div class="fld"><label>1 gramm altın bahası (sum)</label><input inputmode="numeric" data-z="gp" value="${esc(S.z.gp || "")}" placeholder="mısalı 1 300 000"></div></div>
    <div class="card" id="zr">${zakatRes()}</div>
    <p class="note">Zakat mal nisabqa jetip, bir hijriy jıl ótkende parız boladı. Altın bahasın bankten yamasa bazardan anıqlań. Anıq jaǵdaylar ushın imamnan sorań.</p>`
});

/* ---------- SAYLANǴANLAR ---------- */
PAGES.favs = () => {
  const z = ITEMS.filter(x => isFav(x.k)), d = DUAS.filter(x => isFav(x.k)), h = HADS.map((x, i) => [x, i]).filter(([x]) => isFav(x.k));
  const empty = !z.length && !d.length && !h.length;
  return {
    t: "Saylanǵanlar", s: `${z.length + d.length + h.length} element`,
    h: empty ? `<div class="card" style="text-align:center"><div class="gold" style="margin:6px 0">${ic("star")}</div>Ázirshe bos. Zikr, duwa yamasa hadistiń ★ belgisin basıń.</div>` :
      (z.filter(x => x.type !== "n").map(zItem).join("") + (z.some(x => x.type === "n") ? `<div class="nmg">${z.filter(x => x.type === "n").map(nItem).join("")}</div>` : "") +
        (d.length ? `<div class="sec">Duwalar</div>` + d.map(duaHTML).join("") : "") + (h.length ? `<div class="sec">Hadisler</div>` + h.map(([x, i]) => hadHTML(x, i)).join("") : ""))
  };
};
PAGES.hadis = () => ({ t: "Sahıyh hadisler", s: "Buxariy hám Muslim", h: HADS.map(hadHTML).join("") });

/* ---------- SAZLAMALAR ---------- */
const swRow = (k, l, icn) => `<div class="li"><span class="ib">${ic(icn)}</span><span class="lt"><b>${l}</b></span><label class="sw"><input type="checkbox" data-set="${k}" ${S.p[k] ? "checked" : ""}><i></i></label></div>`;
PAGES.settings = () => ({
  t: "Sazlamalar", s: "",
  h: `<div class="sec">Kórinis</div><div class="card"><div class="seg" style="margin:0">${[["auto", "Avto"], ["light", "Jaqtı"], ["dark", "Qarańǵı"]].map(([k, l]) => `<button class="${S.p.theme === k ? "on" : ""}" data-a="theme" data-v="${k}">${l}</button>`).join("")}</div></div>
  <div class="sec">Til</div><div class="card"><div class="seg" style="margin:0"><button class="${S.p.lang !== "c" ? "on" : ""}" data-a="setlang" data-v="l">Latın</button><button class="${S.p.lang === "c" ? "on" : ""}" data-a="setlang" data-v="c">Кирилл</button></div></div>
  <div class="sec">Tasbeh</div><div class="card" style="padding:4px 12px">${swRow("snd", "Dawıs (tıq-tıq)", "bell")}${swRow("vib", "Vibraciya", "vib")}${tgv("8.0") ? swRow("fs", "Toliq ekran", "expand") : ""}</div>
  <div class="sec">Kúnlik maqset</div><div class="card"><div class="chips">${[33, 100, 300, 500, 1000].map(g => `<button class="${S.p.goal === g ? "on" : ""}" data-a="goal" data-v="${g}">${g}</button>`).join("")}</div></div>
  <div class="sec">Qala</div><div class="card tap li" data-a="city" style="padding:12px"><span class="ib">${ic("pin")}</span><span class="lt"><b>${esc(city()[1])}</b><small>Namaz waqıtları hám qıbla</small></span>${ic("right", "chev")}</div>
  ${tgv("8.0") ? `<div class="card tap li" data-a="home2" style="padding:12px"><span class="ib">${ic("phone")}</span><span class="lt"><b>Bas ekranǵa qosıw</b><small>Telefon ekranında ikonka</small></span>${ic("right", "chev")}</div>` : ""}
  <div class="card tap li" data-a="resetall" style="padding:12px"><span class="ib" style="color:#e57373">${ic("reset")}</span><span class="lt"><b>Statistikanı nollew</b><small>Barlıq sanaqlar óshiriledi</small></span></div>
  <p class="note" style="text-align:center">NUR ZIKR v${CFG.VER} · @${CFG.BOT}</p>`
});

/* ---------- QÍBLA ---------- */
let qOn = false, qHead = null;
function qHandler(e) {
  let h = null;
  if (e && e.webkitCompassHeading != null) h = e.webkitCompassHeading;
  else if (e && e.alpha != null && (e.absolute || e.type === "deviceorientationabsolute")) h = 360 - e.alpha;
  if (h != null) setHead(h);
}
function tgHandler() { const a = TG.DeviceOrientation.alpha; if (a != null) setHead(360 - a / R); }
function setHead(h) {
  qHead = (h + 360) % 360;
  const dial = $("#dial"); if (!dial) return;
  dial.style.transform = `rotate(${-qHead}deg)`;
  const b = bearing(city()[2], city()[3], KAABA[0], KAABA[1]), diff = Math.abs(((b - qHead + 540) % 360) - 180);
  const ok = diff < 5, box = $(".qb");
  if (box && ok !== box.classList.contains("ok")) { box.classList.toggle("ok", ok); if (ok) hap("ok"); }
  const s = $("#qst"); if (s) s.textContent = ok ? "Qıblaǵa qaradıńız ✓" : `Telefondı burıń: ${Math.round(diff)}°`;
}
async function startQibla() {
  try {
    if (tgv("8.0") && TG.DeviceOrientation) {
      TG.onEvent("deviceOrientationChanged", tgHandler);
      TG.DeviceOrientation.start({ refresh_rate: 60, need_absolute: true }, ok => { if (!ok) webQibla(); });
      qOn = true; $("#qst").textContent = "Telefondı tegis uslap, burıń"; return;
    }
  } catch (e) {}
  webQibla();
}
async function webQibla() {
  try {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") { const r = await DeviceOrientationEvent.requestPermission(); if (r !== "granted") throw 0; }
    addEventListener("deviceorientationabsolute", qHandler); addEventListener("deviceorientation", qHandler); qOn = true;
    $("#qst").textContent = "Telefondı tegis uslap, burıń";
    setTimeout(() => { if (qHead == null && $("#qst")) $("#qst").textContent = "Kompas sensorı tabılmadı. Baǵdardı gradus boyınsha tabıń."; }, 2500);
  } catch (e) { const s = $("#qst"); if (s) s.textContent = "Kompasqa ruxsat berilmedi"; }
}
function stopQibla() {
  if (!qOn) return; qOn = false; qHead = null;
  try { if (TG && TG.DeviceOrientation) { TG.DeviceOrientation.stop(); TG.offEvent("deviceOrientationChanged", tgHandler); } } catch (e) {}
  removeEventListener("deviceorientationabsolute", qHandler); removeEventListener("deviceorientation", qHandler);
}
PAGES.qibla = () => {
  const c = city(), b = Math.round(bearing(c[2], c[3], KAABA[0], KAABA[1]));
  const dirs = ["Arqa", "Arqa-shıǵıs", "Shıǵıs", "Qubla-shıǵıs", "Qubla", "Qubla-batıs", "Batıs", "Arqa-batıs"];
  let ticks = ""; for (let i = 0; i < 72; i++) { const l = i % 9 === 0 ? 10 : 5; ticks += `<line x1="100" y1="12" x2="100" y2="${12 + l}" stroke="${i % 18 === 0 ? "var(--gold)" : "var(--mut)"}" stroke-width="${i % 9 === 0 ? 2 : 1}" transform="rotate(${i * 5} 100 100)"/>`; }
  return {
    t: "Qıbla", s: `${c[1]} → Mekke`,
    h: `<div class="card"><div class="qb"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="var(--sf2)"/><g id="dial" class="dial" style="transform-origin:100px 100px">${ticks}
      <text x="100" y="38" text-anchor="middle" font-size="15" font-weight="800" fill="#e57373" font-family="Manrope,sans-serif">A</text>
      <g transform="rotate(${b} 100 100)"><line x1="100" y1="100" x2="100" y2="36" stroke="var(--gold)" stroke-width="3.5" stroke-linecap="round"/><g class="kaaba" transform="translate(88 18)"><rect width="24" height="22" rx="3" fill="#111"/><rect y="6" width="24" height="4" fill="#d4a53a"/></g></g></g>
      <circle cx="100" cy="100" r="7" fill="var(--gold)"/><path d="M100 2 94 14h12z" fill="var(--em)"/></svg></div>
      <div class="qinfo"><b class="num">${b}°</b><div class="mut">${dirs[Math.round(b / 45) % 8]} baǵdarı (arqadan saat tili boyınsha)</div><div id="qst" style="margin-top:8px;font-weight:800" class="em">Kompastı iske qosıń</div></div>
      <button class="btn w" data-a="qstart" style="margin-top:14px">${ic("compass")}Kompastı qosıw</button></div>
      <p class="note">Telefondı tegis (stolǵa qoyǵanday) uslań, temir buyımlardan alıs turıń. Kaaba belgisi joqarıdaǵı jasıl belgige túskende — qıbla.</p>`
  };
};

/* ---------- qala tańlaw (sheet) ---------- */
function sheet(h) { closeSheet(); const e = document.createElement("div"); e.id = "sheet"; e.innerHTML = `<div class="sh"><div class="grab"></div>${h}</div>`; e.onclick = ev => { if (ev.target === e) closeSheet(); }; document.body.appendChild(e); syncBack(); }
function closeSheet() { const e = $("#sheet"); if (e) e.remove(); syncBack(); }
function citySheet() { sheet(`<h3>Qalańızdı saylań</h3>${CITIES.map(c => `<button class="opt${c[0] === S.p.city ? " on" : ""}" data-a="setcity" data-v="${c[0]}">${esc(c[1])}${c[0] === S.p.city ? ic("check") : ""}</button>`).join("")}`); }

/* ---------- TASBEH SANAǴÍSHÍ ---------- */
let cur = null, lit = -1;
function openCounter(k) {
  cur = IT[k]; if (!cur) return;
  S.p.last = k; save("p");
  const c = cnt(k), ar = cur.ar, L = ar.length;
  $("#zar").textContent = ar; $("#zar").className = "ar" + (L > 80 ? " s" : L > 24 ? " m" : "");
  $(".txt").classList.toggle("lg", L > 80);
  $("#zlat").textContent = cur.lat; $("#zmn").textContent = cur.mean || ""; $("#zmn").classList.toggle("hide", !cur.mean);
  $("#zst").classList.toggle("on", isFav(k));
  $("#fin").classList.toggle("on", c[0] >= c[1]);
  $("#cset").classList.add("hide");
  $("#ctr").classList.remove("hide"); document.body.style.overflow = "hidden";
  lit = -1; updC(); syncBack();
  if (tgv("7.7")) try { TG.disableVerticalSwipes(); } catch (e) {}
}
function closeCounter() {
  $("#ctr").classList.add("hide"); document.body.style.overflow = ""; cur = null; syncBack(); render(); jmFlush();
}
function updC() {
  const c = cnt(cur.k);
  $("#cn").textContent = c[0]; $("#cg").textContent = "/ " + c[1]; $("#ztg").textContent = c[1];
  $("#ctot").textContent = `Jámi: ${fmtN(c[2])} · búgin ${fmtN(todayN())}`;
  drawRing(c);
}
function drawRing(c) {
  const cv = $("#ring"), box = cv.parentElement, W = box.clientWidth, H = box.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
  const Rr = Math.min(W * .36, H * .38), cx = W / 2, cy = H / 2 - Rr * .06, N = 33, on = Math.round(c[0] * N / c[1]);
  x.strokeStyle = "rgba(241,207,114,.28)"; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, Rr, 0, 7); x.stroke();
  const br = Math.max(6, Rr * .085);
  for (let i = 0; i < N; i++) {
    const a = Math.PI / 2 + (i + .5) * 2 * Math.PI / N, bx = cx + Rr * Math.cos(a), by = cy + Rr * Math.sin(a), l = i < on;
    const g = x.createRadialGradient(bx - br / 3, by - br / 3, br / 6, bx, by, br);
    g.addColorStop(0, l ? "#fff6c9" : "#9b6a45"); g.addColorStop(1, l ? "#d9a316" : "#3b2416");
    x.fillStyle = g; x.shadowColor = "#ffcf3f"; x.shadowBlur = l ? (i === on - 1 ? 22 : 10) : 0;
    x.beginPath(); x.arc(bx, by, i === on - 1 && lit !== on ? br * 1.18 : br, 0, 7); x.fill();
  }
  x.shadowBlur = 0; lit = on;
  const ty = cy + Rr + br * 1.2;
  x.fillStyle = "#d9a93a"; x.beginPath(); x.arc(cx, ty, br * .9, 0, 7); x.fill();
  x.beginPath(); x.moveTo(cx - br * .8, ty + br * .8); x.lineTo(cx + br * .8, ty + br * .8); x.lineTo(cx + br * .45, ty + br * 3.3); x.lineTo(cx - br * .45, ty + br * 3.3); x.closePath(); x.fill();
}
function tapC() {
  const c = cnt(cur.k);
  if (c[0] >= c[1]) { c[0] = 0; $("#fin").classList.remove("on"); }
  c[0]++; c[2]++;
  const k = dkey(nowL()), before = S.s.d[k] || 0; S.s.d[k] = before + 1; S.s.t++;
  if (cur.type === "s") { S.s.j++; jq++; }
  const done = c[0] >= c[1];
  clk(done);
  if (done) { hap("ok"); $("#fin").classList.add("on"); }
  else if (c[0] % 33 === 0) hap("mid"); else hap("light");
  if (before < S.p.goal && before + 1 >= S.p.goal) { toast("Kúnlik maqset orınlandı! Alla qabıl etsin"); streak(); }
  trimDays(); save("c"); save("s"); updC();
  const b = $("#cn"); b.classList.add("pp"); setTimeout(() => b.classList.remove("pp"), 90);
}
function stepC(d) {
  const L = ITEMS.filter(x => x.type === cur.type), i = L.findIndex(x => x.k === cur.k);
  openCounter(L[(i + d + L.length) % L.length].k); hap("sel");
}

/* ---------- JAMAAT ZIKRI ---------- */
const JM = { ok: false, title: "Jamaat salawatı", total: 0, goal: 1000000, people: 0 };
let jq = 0;
function jmLoad() {
  if (!CFG.API) return;
  fetch(CFG.API + "/jamaat").then(r => r.json()).then(o => { Object.assign(JM, o, { ok: true }); if (tab === "home" && !stack.length && cur == null) render(); }).catch(() => {});
}
function jmFlush(keep) {
  if (!CFG.API || !jq || !TG || !TG.initData) return;
  const add = jq; jq = 0;
  fetch(CFG.API + "/jamaat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ initData: TG.initData, add }), keepalive: !!keep })
    .then(r => r.json()).then(o => Object.assign(JM, o, { ok: true })).catch(() => { jq += add; });
}

/* ---------- bólisiw ---------- */
function shareApp() {
  const url = "https://t.me/" + CFG.BOT, txt = "NUR ZIKR — zikr tasbeh, namaz waqıtları, duwalar hám hadisler bir jerde. Qosılıń!";
  const link = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(cvIf(txt))}`;
  if (TG && tgv("6.1")) TG.openTelegramLink(link); else if (navigator.share) navigator.share({ text: txt, url }).catch(() => {}); else open2(link);
}
function open2(u) { try { window.open(u, "_blank"); } catch (e) {} }
const cvIf = s => S.p.lang === "c" ? cv(s) : s;
async function shareCard(item) {
  try { await document.fonts.load("800 60px Manrope"); await document.fonts.load("60px Amiri"); } catch (e) {}
  const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#12584d"); g.addColorStop(.45, "#0b2438"); g.addColorStop(1, "#060e1b"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(244,217,140,${.2 + rnd() * .6})`; x.beginPath(); x.arc(rnd() * W, rnd() * H * .7, rnd() * 2.4 + .4, 0, 7); x.fill(); }
  x.strokeStyle = "rgba(241,207,114,.55)"; x.lineWidth = 3; x.beginPath(); x.moveTo(140, 1560); x.lineTo(140, 700); x.quadraticCurveTo(140, 420, 540, 300); x.quadraticCurveTo(940, 420, 940, 700); x.lineTo(940, 1560); x.stroke();
  x.fillStyle = "#f4d98c"; x.shadowColor = "#f1cf72"; x.shadowBlur = 50; x.beginPath(); x.arc(540, 470, 70, 0, 7); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#0e3141"; x.beginPath(); x.arc(572, 448, 64, 0, 7); x.fill();
  x.textAlign = "center"; x.fillStyle = "#fff"; const T = s => cvIf(s);
  const st = streak(), tn = todayN();
  if (item) {
    x.font = "92px Amiri, serif"; x.fillStyle = "#f4d98c"; wrapAr(x, item.ar, 540, 760, 760, 140);
    x.fillStyle = "#fff"; x.font = "800 56px Manrope, sans-serif"; x.fillText(T(item.lat.length > 30 ? item.lat.slice(0, 30) + "…" : item.lat), 540, 1040);
    x.fillStyle = "#c9d3e0"; x.font = "600 44px Manrope, sans-serif"; x.fillText(T(`${fmtN(tot(item.k))} ret ayttım`), 540, 1120);
  } else {
    x.fillStyle = "#c9d3e0"; x.font = "700 52px Manrope, sans-serif"; x.fillText(T("Búgin men"), 540, 760);
    x.fillStyle = "#f4d98c"; x.font = "800 220px Manrope, sans-serif"; x.fillText(fmtN(tn), 540, 980);
    x.fillStyle = "#fff"; x.font = "800 64px Manrope, sans-serif"; x.fillText(T("zikr ayttım"), 540, 1080);
  }
  if (st) { x.fillStyle = "rgba(241,207,114,.16)"; rr(x, 330, 1190, 420, 96, 48); x.fill(); x.fillStyle = "#f4d98c"; x.font = "800 46px Manrope, sans-serif"; x.fillText(T(`${st} kún izbe-iz`), 540, 1253); }
  x.fillStyle = "#f4d98c"; x.font = "64px Amiri, serif"; x.fillText("سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", 540, 1440);
  x.fillStyle = "#fff"; x.font = "800 72px Manrope, sans-serif"; spaced(x, "NUR ZIKR", 540, 1700, 18);
  x.fillStyle = "#97a3b6"; x.font = "600 40px Manrope, sans-serif"; x.fillText("@" + CFG.BOT, 540, 1770);
  const url = c.toDataURL("image/png");
  try {
    const blob = await new Promise(r => c.toBlob(r, "image/png")), f = new File([blob], "nur-zikr.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: "NUR ZIKR · t.me/" + CFG.BOT }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  const o = document.createElement("div"); o.id = "shv";
  o.innerHTML = `<img src="${url}" alt="NUR ZIKR"><p>Suwretti basıp turıp saqlań, keyin Stories ke qoyıń</p><div class="row2"><a class="btn gold" href="${url}" download="nur-zikr.png">${ic("share")}Júklep alıw</a><button class="btn ghost" data-a="shareapp">${ic("send")}Siltemeni jiberiw</button><button class="btn ghost" data-a="closeshv">${ic("x")}Jabıw</button></div>`;
  document.body.appendChild(o); syncBack();
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function spaced(x, s, cx, y, sp) { const w = [...s].reduce((a, ch) => a + x.measureText(ch).width + sp, -sp); let p = cx - w / 2; x.textAlign = "left"; for (const ch of s) { x.fillText(ch, p, y); p += x.measureText(ch).width + sp; } x.textAlign = "center"; }
function wrapAr(x, s, cx, y, mw, lh) { const ws = s.split(" "), L = []; let l = ""; ws.forEach(w => { const t = l ? l + " " + w : w; if (x.measureText(t).width > mw && l) { L.push(l); l = w; } else l = t; }); L.push(l); const sl = L.slice(0, 3); x.direction = "rtl"; sl.forEach((t, i) => x.fillText(t, cx, y + i * lh - (sl.length - 1) * lh / 2)); x.direction = "ltr"; }

/* ---------- Latın ↔ Kirill ---------- */
const CM = { a: "а", á: "ә", b: "б", d: "д", e: "е", f: "ф", g: "г", ǵ: "ғ", h: "ҳ", i: "и", ı: "ы", j: "ж", k: "к", q: "қ", l: "л", m: "м", n: "н", ń: "ң", o: "о", ó: "ө", p: "п", r: "р", s: "с", t: "т", u: "у", ú: "ү", v: "в", w: "ў", x: "х", y: "й", z: "з", c: "ц" }, DG = { sh: "ш", ch: "ч", ya: "я", yu: "ю", kh: "х", gh: "ғ", dh: "з" };
const cv = s => s.replace(/sh|ch|ya|yu|kh|gh|dh|[a-záǵńóúı]/gi, m => { const l = m.toLowerCase(), r = DG[l] || CM[l]; return r ? (m[0] !== m[0].toLowerCase() ? r.toUpperCase() : r) : m; });
const MM = new WeakMap(); let CY = false;
function px(n) {
  const p = n.parentNode; if (!p || (p.closest && p.closest("[translate=no],.ar,script,style"))) return;
  let r = MM.get(n); if (!r || (n.nodeValue !== r.o && n.nodeValue !== r.c)) { r = { o: n.nodeValue }; MM.set(n, r); }
  r.c = CY ? cv(r.o) : r.o; if (n.nodeValue !== r.c) n.nodeValue = r.c;
}
function walk(root) { const w = document.createTreeWalker(root, 4), a = []; let n; while ((n = w.nextNode())) a.push(n); a.forEach(px); }
function phs(root) { $$("[placeholder]", root).forEach(e => { e.dataset.ph = e.dataset.ph || e.placeholder; e.placeholder = CY ? cv(e.dataset.ph) : e.dataset.ph; }); }
function setLang(c) { CY = c; S.p.lang = c ? "c" : "l"; walk(document.body); phs(document); document.documentElement.lang = c ? "kaa-Cyrl" : "kaa-Latn"; }

/* ---------- hádiyseler ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-a]"); if (!t) return;
  const a = t.dataset.a, v = t.dataset.v, k = t.dataset.k;
  if (a === "fav") { e.preventDefault(); e.stopPropagation(); const on = togFav(k); t.classList.toggle("on", on); if (stack[stack.length - 1] === "favs") render(); return; }
  switch (a) {
    case "back": back(); break;
    case "go": go(t.dataset.t); break;
    case "page": open(t.dataset.p); break;
    case "openz": openCounter(k); break;
    case "lang": case "setlang": { const c = a === "lang" ? S.p.lang !== "c" : v === "c"; setLang(c); save("p"); render(); break; }
    case "city": citySheet(); break;
    case "setcity": S.p.city = v; save("p"); closeSheet(); render(); hap("sel"); toast(cvIf("Qala: " + city()[1])); break;
    case "seg": { const g = t.parentElement.dataset.g; seg[g] = v; q[g] = ""; render(); break; }
    case "mo": mo += +v; render(); break;
    case "theme": S.p.theme = v; save("p"); applyTheme(); render(); break;
    case "goal": S.p.goal = +v; save("p"); render(); break;
    case "rday": { const r = ramadan(), key = String(r.year), L = S.r[key] || (S.r[key] = []), n = +v, i = L.indexOf(n); i < 0 ? L.push(n) : L.splice(i, 1); save("r"); hap("sel"); render(); break; }
    case "qstart": startQibla(); break;
    case "remind": { const u = `https://t.me/${CFG.BOT}?start=eskertiw_${S.p.city}`; if (TG && tgv("6.1")) { TG.openTelegramLink(u); try { TG.close(); } catch (e) {} } else open2(u); break; }
    case "shareapp": shareApp(); break;
    case "sharecard": shareCard(null); break;
    case "sharez": shareCard(cur); break;
    case "closeshv": $("#shv") && $("#shv").remove(); syncBack(); break;
    case "home2": try { TG.addToHomeScreen(); } catch (e) {} break;
    case "resetall": if (t.dataset.c) { S.c = {}; S.s = { d: {}, t: 0, b: 0, j: 0 }; save("c"); save("s"); toast(cvIf("Statistika nollendi")); render(); } else { t.dataset.c = 1; t.querySelector("b").textContent = cvIf("Tastıyıqlaw ushın jáne basıń"); hap("mid"); } break;
  }
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "qs") { const g = t.dataset.g; q[g] = t.value; $("#lst").innerHTML = g === "tasbeh" ? tasbehList() : duwaList(); return; }
  if (t.dataset.z) { S.z[t.dataset.z] = t.value; save("z"); $("#zr").innerHTML = zakatRes(); }
});
document.addEventListener("change", e => {
  const t = e.target; if (!t.dataset.set) return;
  S.p[t.dataset.set] = t.checked ? 1 : 0; save("p");
  if (t.dataset.set === "fs") fullscreen();
  if (t.dataset.set === "vib" && t.checked) hap("mid");
});

/* tasbeh ekranı */
$("#ctr").addEventListener("pointerdown", e => {
  if (e.target.closest("button,#cset,#fin .row2,a")) return;
  if (!$("#cset").classList.contains("hide")) { $("#cset").classList.add("hide"); return; }
  e.preventDefault(); tapC();
});
$("#zx").onclick = () => closeCounter();
$("#zst").onclick = () => { $("#zst").classList.toggle("on", togFav(cur.k)); };
$("#zgr").onclick = () => { $("#cset").classList.toggle("hide"); $("#csn").checked = !!S.p.snd; $("#csv").checked = !!S.p.vib; };
$("#csn").onchange = e => { S.p.snd = e.target.checked ? 1 : 0; save("p"); };
$("#csv").onchange = e => { S.p.vib = e.target.checked ? 1 : 0; save("p"); };
$("#crz").onclick = () => { cnt(cur.k)[0] = 0; $("#fin").classList.remove("on"); save("c"); updC(); $("#cset").classList.add("hide"); };
$("#ztgw").onclick = () => { const c = cnt(cur.k), o = [33, 99, 100, 500, 1000], i = o.indexOf(c[1]); c[1] = o[(i + 1) % o.length]; c[0] = Math.min(c[0], c[1]); $("#fin").classList.toggle("on", c[0] >= c[1] && c[0] > 0); save("c"); updC(); hap("sel"); };
$("#zpv").onclick = () => stepC(-1); $("#znx").onclick = () => stepC(1);
$("#zsh").onclick = () => shareCard(cur);
addEventListener("resize", () => { if (cur) drawRing(cnt(cur.k)); });

/* nav */
$("#nav .in").innerHTML = TABS.map(([k, l, i]) => `<button data-a="go" data-t="${k}"><span class="ic">${ic(i)}</span>${l}</button>`).join("");

/* waqıt jańalaw */
setInterval(() => {
  const e = $("#cd"); if (!e) return;
  const p = nextP(); e.textContent = hms(p.left);
  if (p.left === 0) setTimeout(render, 1500);
}, 1000);
document.addEventListener("visibilitychange", () => { if (document.hidden) { jmFlush(true); flushCloud(); } });
setInterval(() => jmFlush(), 15000);

/* ---------- Telegram ---------- */
function fullscreen() {
  if (!tgv("8.0")) return;
  const mob = ["android", "ios"].includes(TG.platform);
  try { if (S.p.fs && mob && !TG.isFullscreen) TG.requestFullscreen(); else if (!S.p.fs && TG.isFullscreen) TG.exitFullscreen(); } catch (e) {}
}
function initTG() {
  if (!TG) return;
  try { TG.ready(); TG.expand(); } catch (e) {}
  fullscreen();
  try { if (tgv("6.1")) TG.BackButton.onClick(back); } catch (e) {}
  try { TG.onEvent("themeChanged", () => { if (S.p.theme === "auto") applyTheme(); }); } catch (e) {}
  if (tgv("6.2")) try { TG.enableClosingConfirmation && 0; } catch (e) {}
  loadCloud(() => { applyTheme(); if (S.p.lang === "c") setLang(true); render(); });
  if (CFG.API && TG.initData) {
    const ping = o => fetch(CFG.API + "/ping", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ initData: TG.initData, open: o }), keepalive: true }).catch(() => {});
    ping(true); setInterval(() => { if (!document.hidden) ping(false); }, 120000);
  }
}

/* ---------- start ---------- */
loadLocal();
applyTheme();
try { matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => S.p.theme === "auto" && !TG && applyTheme()); } catch (e) {}
new MutationObserver(ms => { if (!CY) return; ms.forEach(m => { if (m.type == "characterData") px(m.target); else m.addedNodes.forEach(x => { if (x.nodeType == 3) px(x); else if (x.nodeType == 1) { walk(x); phs(x); } }); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
if (S.p.lang === "c") setLang(true);
const hh = (location.hash || "").slice(1); if (TABS.some(t => t[0] === hh)) tab = hh; else if (PAGES[hh]) stack = [hh];
render();
initTG();
jmLoad();
const sp = $("#sp"); setTimeout(() => { sp.style.opacity = 0; sp.style.pointerEvents = "none"; setTimeout(() => sp.remove(), 500); }, 1100);
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
