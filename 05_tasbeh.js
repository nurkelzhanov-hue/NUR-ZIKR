/* NUR ZIKR 2.0 — interaktiv tasbeh (3D altın monshaqlar), jamaat zikri, bólisiw */
let AN = { t: 1, raf: 0 };
function drawRing(force) {
  const cv = $("#ring"); if (!cv || !cur) return;
  const box = cv.parentElement, W = box.clientWidth, H = box.clientHeight, dpr = Math.min(3, devicePixelRatio || 1);
  if (force || cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
  x.imageSmoothingQuality = "high";
  const c = cnt(cur.k), N = 33, Rr = W * .36, cx = W / 2, cy = H * .40, on = c[0] >= c[1] ? N : Math.floor(c[0] * N / c[1]);
  const e = 1 - Math.pow(1 - AN.t, 3), step = 2 * Math.PI / N, rot = -(1 - e) * step * .45, br = Rr * .118;
  const bead = SPR.beads[S.p.bead || 0], tas = SPR.tassels[S.p.tas || 0], ready = bead.complete && bead.naturalWidth;
  // jip
  x.strokeStyle = "rgba(168,122,34,.75)"; x.lineWidth = 1.2; x.beginPath(); x.arc(cx, cy, Rr, 0, 7); x.stroke();
  const L = [];
  for (let i = 0; i < N; i++) { const a = Math.PI / 2 + (i + .5) * step + rot; L.push({ X: cx + Rr * Math.cos(a), Y: cy + Rr * Math.sin(a), lit: i < on, last: i === on - 1 }); }
  L.sort((p, q2) => p.Y - q2.Y);
  for (const b of L) {
    const r = br * (b.last ? 1 + .12 * (1 - e) : 1);
    x.save(); x.filter = "blur(2.5px)"; x.fillStyle = "rgba(0,0,0,.55)"; x.beginPath(); x.ellipse(b.X + r * .12, b.Y + r * .42, r * .9, r * .6, 0, 0, 7); x.fill(); x.restore();
    if (ready) x.drawImage(bead, b.X - r, b.Y - r, r * 2, r * 2);
    else { x.fillStyle = "#C9952F"; x.beginPath(); x.arc(b.X, b.Y, r, 0, 7); x.fill(); }
    if (!b.lit) { x.fillStyle = "rgba(8,20,38,.34)"; x.beginPath(); x.arc(b.X, b.Y, r * .99, 0, 7); x.fill(); }
  }
  // shashaq (asset)
  if (tas.complete && tas.naturalWidth) {
    const tw = br * 2.5, th = tw * tas.naturalHeight / tas.naturalWidth;
    x.save(); x.filter = "drop-shadow(0 4px 5px rgba(0,0,0,.55))"; x.drawImage(tas, cx - tw / 2, cy + Rr + br * .55, tw, th); x.restore();
  }
}
function animRing() {
  cancelAnimationFrame(AN.raf); AN.t = 0; const t0 = performance.now();
  const f = now => { AN.t = Math.min(1, (now - t0) / 280); drawRing(); if (AN.t < 1) AN.raf = requestAnimationFrame(f); };
  AN.raf = requestAnimationFrame(f);
}
function sparks() {
  const w = $("#ringw"); if (!w) return;
  for (let i = 0; i < 14; i++) {
    const s = document.createElement("i"), a = Math.random() * 7, d = 60 + Math.random() * 90;
    s.className = "spark"; s.style.left = "50%"; s.style.top = "41%";
    s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d + "px");
    w.appendChild(s); setTimeout(() => s.remove(), 1000);
  }
}
function tapC() {
  if (!cur) return;
  const c = cnt(cur.k);
  if (c[0] >= c[1]) { c[0] = 0; const f = $("#fin"); f && f.classList.remove("on"); }
  c[0]++; c[2]++;
  const k = dkey(nowL()), before = S.s.d[k] || 0; S.s.d[k] = before + 1; S.s.t++;
  if (cur.type === "s") { S.s.j++; jq++; }
  const done = c[0] >= c[1];
  clk(done);
  nurTap(done, c[1]);
  if (done) { hap("ok"); const f = $("#fin"); f && f.classList.add("on"); sparks(); }
  else if (c[0] % 33 === 0) hap("mid"); else hap("light");
  if (before < S.p.goal && before + 1 >= S.p.goal) { toast("Kúnlik maqset orınlandı! Alla qabıl etsin"); streak(); nurAdd(NUR.goal, "Kúnlik maqset"); }
  trimDays(S.s.d); save("c"); save("s"); updC(); animRing();
}
function updC() {
  if (!cur) return; const c = cnt(cur.k), tn = todayN(), set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
  set("#cn", c[0]); set("#cg", "/ " + c[1]); set("#ctot", cvIf("Jámi: ") + fmtN(c[2])); set("#tdn", fmtN(tn)); set("#tdp", Math.min(100, Math.round(tn / S.p.goal * 100)) + "%");
  const b = $("#tdb"); if (b) b.style.width = Math.min(100, tn / S.p.goal * 100) + "%";
  const n = $("#cn"); if (n) { n.classList.add("pp"); setTimeout(() => n.classList.remove("pp"), 100); }
}
function stepC(d) { const L = ITEMS.filter(x => x.type === cur.type), i = L.findIndex(x => x.k === cur.k); selectZ(L[(i + d + L.length) % L.length].k); render(); hap("sel"); }

/* ---------- jamaat zikri ---------- */
const JM = { ok: false, title: "Jamaat salawatı", total: 0, goal: 1000000, people: 0 };
let jq = 0;
function jmLoad() { if (!CFG.API) return; fetch(CFG.API + "/jamaat").then(r => r.json()).then(o => { Object.assign(JM, o, { ok: true }); if (curPage() === "home") render(); }).catch(() => {}); }
function jmFlush(keep) {
  if (!CFG.API || !jq || !TG || !TG.initData) return;
  const add = jq; jq = 0;
  fetch(CFG.API + "/jamaat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ initData: TG.initData, add }), keepalive: !!keep })
    .then(r => r.json()).then(o => Object.assign(JM, o, { ok: true })).catch(() => { jq += add; });
}

/* ---------- bólisiw ---------- */
function open2(u) { try { window.open(u, "_blank"); } catch (e) {} }
function shareApp() {
  const url = "https://t.me/" + CFG.BOT, txt = "NUR ZIKR — tasbeh, namaz waqıtları, dualar hám hadisler bir jerde. Qosılıń!";
  const link = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(cvIf(txt))}`;
  if (TG && tgv("6.1")) TG.openTelegramLink(link); else if (navigator.share) navigator.share({ text: txt, url }).catch(() => {}); else open2(link);
}
async function shareCard(item) {
  try { await document.fonts.load("800 60px Inter"); await document.fonts.load("700 60px Cinzel"); await document.fonts.load("60px Amiri"); } catch (e) {}
  const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0B1A2D"); g.addColorStop(.6, "#081426"); g.addColorStop(1, "#050d1a"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const gl = x.createRadialGradient(540, 760, 50, 540, 760, 700); gl.addColorStop(0, "rgba(242,199,92,.22)"); gl.addColorStop(1, "rgba(242,199,92,0)"); x.fillStyle = gl; x.fillRect(0, 0, W, H);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,228,154,${.15 + rnd() * .6})`; x.beginPath(); x.arc(rnd() * W, rnd() * H * .6, rnd() * 2.6 + .4, 0, 7); x.fill(); }
  x.strokeStyle = "#F2C75C"; x.lineWidth = 4; x.strokeRect(60, 60, W - 120, H - 120); x.lineWidth = 1.5; x.strokeRect(80, 80, W - 160, H - 160);
  const gg = x.createLinearGradient(0, 0, 0, 200); gg.addColorStop(0, "#FFE49A"); gg.addColorStop(1, "#c8952f");
  x.textAlign = "center"; const T = s => cvIf(s);
  x.fillStyle = gg; x.font = "700 96px Cinzel, serif"; x.fillText("NUR ZIKR", 540, 300);
  const st = streak(), tn = todayN();
  if (item) {
    x.font = "88px Amiri, serif"; x.fillStyle = "#FFE49A"; wrapAr(x, item.ar || "", 540, 720, 820, 140);
    x.fillStyle = "#F5F6FA"; x.font = "800 58px Inter, sans-serif"; x.fillText(T(item.lat.length > 28 ? item.lat.slice(0, 28) + "…" : item.lat), 540, 1010);
    x.fillStyle = "#9BA9BB"; x.font = "600 46px Inter, sans-serif"; x.fillText(T(`${fmtN(tot(item.k))} ret ayttım`), 540, 1090);
  } else {
    x.fillStyle = "#9BA9BB"; x.font = "600 54px Inter, sans-serif"; x.fillText(T("Búgin men"), 540, 640);
    const g2 = x.createLinearGradient(0, 680, 0, 900); g2.addColorStop(0, "#FFE49A"); g2.addColorStop(1, "#c8952f"); x.fillStyle = g2; x.font = "800 240px Inter, sans-serif"; x.fillText(fmtN(tn), 540, 880);
    x.fillStyle = "#F5F6FA"; x.font = "800 66px Inter, sans-serif"; x.fillText(T("zikr ayttım"), 540, 990);
  }
  if (st) { x.fillStyle = "rgba(24,184,137,.18)"; rr(x, 300, 1170, 480, 100, 50); x.fill(); x.fillStyle = "#3df0b8"; x.font = "800 48px Inter, sans-serif"; x.fillText(T(`${st} kún izbe-iz`), 540, 1237); }
  x.fillStyle = "#FFE49A"; x.font = "66px Amiri, serif"; x.fillText("سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", 540, 1460);
  x.fillStyle = "#9BA9BB"; x.font = "600 42px Inter, sans-serif"; x.fillText("@" + CFG.BOT, 540, 1740);
  const url = c.toDataURL("image/png");
  try {
    const blob = await new Promise(r => c.toBlob(r, "image/png")), f = new File([blob], "nur-zikr.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: "NUR ZIKR · t.me/" + CFG.BOT }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  const o = document.createElement("div"); o.id = "shv";
  o.innerHTML = `<img src="${url}" alt="NUR ZIKR"><p>Suwretti basıp turıp saqlań, keyin Stories ke qoyıń</p><div class="row2"><a class="btn" href="${url}" download="nur-zikr.png">${ic("share")}Júklep alıw</a><button class="btn ol" data-a="shareapp">${ic("send")}Siltemeni jiberiw</button><button class="btn gh" data-a="closeshv">${ic("x")}Jabıw</button></div>`;
  document.body.appendChild(o); if (CY) walk(o); syncBack();
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function wrapAr(x, s, cx, y, mw, lh) { const ws = s.split(" "), L = []; let l = ""; ws.forEach(w => { const t = l ? l + " " + w : w; if (x.measureText(t).width > mw && l) { L.push(l); l = w; } else l = t; }); L.push(l); const sl = L.slice(0, 3); x.direction = "rtl"; sl.forEach((t, i) => x.fillText(t, cx, y + i * lh - (sl.length - 1) * lh / 2)); x.direction = "ltr"; }
