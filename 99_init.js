/* NUR ZIKR 2.0 — hádiyseler hám iske túsiriw */
function refocus(id) { const e = document.getElementById(id); if (e) { e.focus(); const v = e.value; try { e.setSelectionRange(v.length, v.length); } catch (x) {} } }
function sheetHTML(h) { const s = $("#sheet .sh"); if (s) { s.innerHTML = `<div class="grab"></div>` + h; if (CY) { walk(s); phs(s); } } }

document.addEventListener("click", e => {
  const t = e.target.closest("[data-a]"); if (!t) return;
  const a = t.dataset.a, v = t.dataset.v, k = t.dataset.k;
  if (a === "fav") { e.preventDefault(); e.stopPropagation(); const on = togFav(k); t.classList.toggle("on", on); if (curPage() === "favs") render(); return; }
  if (a === "qbm" || a === "delz") { e.preventDefault(); e.stopPropagation(); }
  switch (a) {
    case "back": back(); break;
    case "go": go(t.dataset.t); break;
    case "page": closeSheet(); open(t.dataset.p); break;
    case "openz": openZ(k); break;
    case "setlang": setLang(v === "c"); save("p"); render(); break;
    case "city": citySheet(); break;
    case "setcity": S.p.city = v; qLoc = null; save("p"); closeSheet(); render(); hap("sel"); toast("Qala: " + city()[1]); break;
    case "seg": { const g = t.parentElement.dataset.g; seg[g] = v; if (g === "pick") { q.pick = ""; sheetHTML(pickerSheet()); } else { q[g] = ""; render(); } hap("sel"); break; }
    case "sseg": seg.stat = v; render(); hap("sel"); break;
    case "mo": mo += +v; render(); break;
    case "goal": S.p.goal = +v; save("p"); render(); hap("sel"); break;
    case "rday": { const r = ramadan(), key = String(r.year), L = S.r[key] || (S.r[key] = []), n = +v, i = L.indexOf(n); i < 0 ? L.push(n) : L.splice(i, 1); save("r"); hap("sel"); render(); break; }
    case "qstart": startQibla(); break;
    case "qloc": try { if (TG && TG.LocationManager && TG.LocationManager.openSettings) TG.LocationManager.openSettings(); else getLoc(); } catch (x) { getLoc(); } break;
    case "qinfo": sheet(`<h3>Qıbla qalay tabıladı</h3><p class="mn">1. «Kompastı hám orındı qosıw» túymesin basıń, orın hám kompasqa ruxsat beriń.</p><p class="mn">2. Telefondı stolǵa qoyǵanday tegis uslań.</p><p class="mn">3. Kaaba belgisi joqarıdaǵı jasıl belgige túskenshe áste burılıń — telefon titireydi.</p><p class="mn">4. Dállik tómen bolsa, telefondı 8 sanı formasında 2–3 márte aylandırıń.</p><p class="note">GPS ruxsatı berilmese, baǵdar tańlanǵan qala boyınsha esaplanadı. Kompas sensorı joq bolsa, gradus kórsetiledi, jalǵan kompas kórsetilmeydi.</p>`); break;
    case "remind": { const u = `https://t.me/${CFG.BOT}?start=eskertiw_${S.p.city}`; if (TG && tgv("6.1")) { TG.openTelegramLink(u); try { TG.close(); } catch (x) {} } else open2(u); break; }
    case "shareapp": shareApp(); if (!S.w.sh) { S.w.sh = 1; save("w"); } break;
    case "nbonus": claimBonus(); break;
    case "ntask": claimTask(k); break;
    case "tonset": tonSheet(); break;
    case "tonsave": tonSave(); break;
    case "tondel": S.w.ton = ""; save("w"); closeSheet(); render(); break;
    case "sharecard": shareCard(null); break;
    case "sharez": e.stopPropagation(); shareCard(cur); break;
    case "closeshv": $("#shv") && $("#shv").remove(); syncBack(); break;
    case "home2": try { TG.addToHomeScreen(); } catch (x) {} break;
    case "resetall": if (t.dataset.c) { S.c = {}; S.s = { d: {}, t: 0, b: 0, j: 0 }; save("c"); save("s"); toast("Statistika nollendi"); render(); } else { t.dataset.c = 1; t.querySelector("b").textContent = cvIf("Tastıyıqlaw ushın jáne basıń"); hap("mid"); } break;
    /* tasbeh */
    case "pick": q.pick = ""; sheet(pickerSheet()); break;
    case "bset": bsetSheet(); break;
    case "bead": S.p.bead = +v; save("p"); bsetSheet(); drawRing(true); hap("sel"); break;
    case "tas": S.p.tas = +v; save("p"); bsetSheet(); drawRing(true); hap("sel"); break;
    case "zstep": stepC(+v); break;
    case "zreset": cnt(cur.k)[0] = 0; save("c"); render(); hap("mid"); break;
    case "zsnd": S.p.snd = S.p.snd ? 0 : 1; save("p"); render(); break;
    case "zvib": S.p.vib = S.p.vib ? 0 : 1; save("p"); render(); hap("mid"); break;
    case "zfav": togFav(cur.k); render(); break;
    case "ztgt": { const c = cnt(cur.k); c[1] = +v; if (c[0] > c[1]) c[0] = 0; save("c"); render(); hap("sel"); break; }
    case "addz": addzSheet(); break;
    case "nzg": $$("#nz_g button").forEach(b => b.classList.toggle("on", b === t)); break;
    case "savez": saveZ(); break;
    case "delz": { const id = k.slice(1); S.u = S.u.filter(x => x.id !== id); delete S.c[k]; S.f = S.f.filter(x => x !== k); save("u"); save("c"); save("f"); buildItems(); if (cur && cur.k === k) selectZ("d0"); sheetHTML(pickerSheet()); toast("Óshirildi"); break; }
    /* namaz */
    case "pdone": { if (+v === 1) break; const dk = dkey(nowL()), L = S.n[dk] || (S.n[dk] = []), i = L.indexOf(+v); i < 0 ? L.push(+v) : L.splice(i, 1); trimDays(S.n, 60); save("n"); hap("sel"); render(); break; }
    case "nset": nsetSheet(); break;
    case "mad": S.p.mad = v; save("p"); nsetSheet(); render2(); break;
    case "adj": { const i = +v; S.p.adj[i] = Math.max(-30, Math.min(30, S.p.adj[i] + +t.dataset.d)); save("p"); $("#adj" + i).textContent = (S.p.adj[i] > 0 ? "+" : "") + S.p.adj[i]; render2(); break; }
    case "adjreset": S.p.adj = [0, 0, 0, 0, 0, 0]; save("p"); nsetSheet(); render2(); break;
    /* dualar */
    case "dcat": dcat = v; open("duacat"); break;
    case "mtab": monthSheet(); break;
  }
});
function render2() { if (["namaz", "home"].includes(curPage())) { const y = scrollY; render(); scrollTo(0, y); } }
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "qs") { q.pick = t.value; sheetHTML(pickerSheet()); refocus("qs"); return; }
  if (t.id === "qd") { q.dua = t.value; $("#dlst").innerHTML = duaListHTML(); if (CY) walk($("#dlst")); return; }
  if (t.id === "qn") { q.names = t.value; render(); refocus("qn"); return; }
  if (t.dataset.z) { S.z[t.dataset.z] = t.value; save("z"); $("#zr").innerHTML = zakatRes(); if (CY) walk($("#zr")); }
});
document.addEventListener("change", e => {
  const t = e.target; if (!t.dataset.set) return;
  S.p[t.dataset.set] = t.checked ? 1 : 0; save("p");
  if (t.dataset.set === "fs") fullscreen();
  if (t.dataset.set === "rem") { const u = `https://t.me/${CFG.BOT}?start=eskertiw_${t.checked ? S.p.city : "off"}`; if (TG && tgv("6.1")) { TG.openTelegramLink(u); } else open2(u); toast(t.checked ? "Botta eskertiw waqtın saylań" : "Eskertpeler óshiriledi"); }
  if (t.dataset.set === "vib" && t.checked) hap("mid");
});
/* tasbeh: monshaqlar yamasa altın túyme basılǵanda sanaw */
document.addEventListener("pointerdown", e => {
  const tapBtn = e.target.closest("#ztap"), ring = e.target.closest("#ringw");
  if (!tapBtn && !(ring && !e.target.closest("button"))) return;
  if (e.button > 0) return;
  e.preventDefault(); tapC();
});
document.addEventListener("toggle", e => { const d = e.target; if (d.matches && d.matches("details.dw") && d.open && d.dataset.dk) markDua(d.dataset.dk); }, true);
addEventListener("resize", () => { if (curPage() === "tasbeh") drawRing(true); });

/* navigaciya */
const NAVM = { home: "home", tasbeh: "tasbeh", namaz: "namaz", duas: "dualar", more: "kobirek" };
$("#nav .in").innerHTML = TABS.map(([k, l]) => `<button data-a="go" data-t="${k}"><span class="mk" style="--m:url('${asset(`nav/${NAVM[k]}.png`)}')"></span>${l}</button>`).join("");

/* waqıt jańalaw */
setInterval(() => {
  const e = $("#cd"); if (!e) return;
  const p = nextP(); e.textContent = hms(p.left);
  if (p.left === 0) setTimeout(render, 1500);
}, 1000);
document.addEventListener("visibilitychange", () => { if (document.hidden) { jmFlush(true); flushCloud(); } });
setInterval(() => jmFlush(), 15000);

/* Telegram */
function fullscreen() {
  if (!tgv("8.0")) return;
  const mob = ["android", "ios"].includes(TG.platform);
  try { if (S.p.fs && mob && !TG.isFullscreen) TG.requestFullscreen(); else if (!S.p.fs && TG.isFullscreen) TG.exitFullscreen(); } catch (e) {}
}
function initTG() {
  if (!TG) return;
  try { TG.ready(); TG.expand(); } catch (e) {}
  try { if (tgv("6.1")) { TG.setHeaderColor("#081426"); TG.setBackgroundColor("#081426"); } if (tgv("7.10")) TG.setBottomBarColor("#081426"); } catch (e) {}
  fullscreen();
  try { if (tgv("6.1")) TG.BackButton.onClick(back); } catch (e) {}
  loadCloud(() => { buildItems(); if (S.p.lang === "c") setLang(true); cur = null; render(); });
  if (CFG.API && TG.initData) {
    const ping = o => fetch(CFG.API + "/ping", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ initData: TG.initData, open: o }), keepalive: true }).catch(() => {});
    ping(true); setInterval(() => { if (!document.hidden) ping(false); }, 120000);
  }
}

/* start */
loadLocal();
buildItems();
new MutationObserver(ms => { if (!CY) return; ms.forEach(m => { if (m.type == "characterData") px(m.target); else m.addedNodes.forEach(x => { if (x.nodeType == 3) px(x); else if (x.nodeType == 1) { walk(x); phs(x); } }); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
if (S.p.lang === "c") setLang(true);
{ const hh = (location.hash || "").slice(1); if (TABS.some(t => t[0] === hh)) tab = hh; else if (PAGES[hh]) stack = [hh]; }
render();
initTG();
jmLoad();
const sp = $("#sp"); setTimeout(() => { sp.style.opacity = 0; sp.style.pointerEvents = "none"; setTimeout(() => sp.remove(), 600); }, 2000);
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
