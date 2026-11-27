/* NUR ZIKR 2.0 — ekranlar (premium referens boyınsha) */
const TABS = [["home", "Bas bet", "home"], ["tasbeh", "Tasbeh", "beads"], ["namaz", "Namaz", "mosque"], ["duas", "Dualar", "hands"], ["more", "Kóbirek", "grid"]];
let tab = "home", stack = [], seg = { pick: "z", stat: "d" }, q = { pick: "", dua: "", names: "" }, cur = null;
const PAGES = {};
function go(t) { tab = t; stack = []; render(); scrollTo(0, 0); hap("sel"); }
function open(p) { stack.push(p); render(); scrollTo(0, 0); }
function back() {
  if ($("#shv")) { $("#shv").remove(); return syncBack(); }
  if ($("#sheet")) return closeSheet();
  if (stack.length) { stack.pop(); render(); scrollTo(0, 0); return; }
  if (tab !== "home") go("home");
}
function syncBack() {
  const need = stack.length || $("#sheet") || $("#shv") || tab !== "home";
  if (TG && tgv("6.1")) try { need ? TG.BackButton.show() : TG.BackButton.hide(); } catch (e) {}
}
const curPage = () => stack.length ? stack[stack.length - 1] : tab;
function render() {
  const page = curPage();
  stopQibla();
  const r = (PAGES[page] || PAGES.home)();
  setBg(r.bg || "plain");
  const top = $("#top");
  if (r.home) { top.className = "home"; top.innerHTML = r.head; }
  else {
    top.className = "";
    top.innerHTML = `<button class="tb" data-a="back" aria-label="Artqa">${ic("left")}</button><h1>${r.t}${r.s ? `<small>${r.s}</small>` : ""}</h1>` +
      (r.right ? `<button class="tb" data-a="${r.right[0]}" aria-label="${r.right[2] || ""}">${gic(r.right[1])}</button>` : "<span></span>");
  }
  $("#view").innerHTML = `<div class="view">${r.h}</div>`;
  $$("#nav button").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
  if (r.after) r.after();
  syncBack(); mainBtn(null);
}

/* ---------- ulıwma komponentler ---------- */
const PNG = { home: "home", beads: "tasbeh", mosque: "namaz", hands: "dualar", grid: "kobirek", compass: "qibla", moon: "ramazan", zakat: "zakat", chart: "statistika", gear: "sazlamalar", bell: "bell", bookmark: "bookmark", search: "izlew", reset: "qayta" };
const gic = n => PNG[n] ? gi(PNG[n]) : ic(n, "g");
function ringSVG(v, g, label) {
  const p = Math.min(1, g ? v / g : 0), C = 2 * Math.PI * 41;
  return `<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="41" fill="none" stroke="rgba(155,169,187,.16)" stroke-width="8"/>
    <circle cx="50" cy="50" r="41" fill="none" stroke="url(#gring)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}" transform="rotate(-90 50 50)"/>
    <text x="50" y="57" text-anchor="middle" font-size="21" font-weight="600" fill="#F5F6FA" font-family="Inter,sans-serif">${label || Math.round(p * 100) + "%"}</text></svg>`;
}
const li = (a, icn, t, s, p = "") => `<div class="li tap" data-a="${a}" ${p}><span class="ib">${gic(icn)}</span><span class="lt"><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span>${ic("right", "chev")}</div>`;
const rcard = (a, p, img, t, s, extra = "") => `<div class="card tap rc" data-a="${a}" ${p}>${img}<span class="t"><b>${t}</b>${s ? `<small>${s}</small>` : ""}${extra}</span>${ic("right", "chev")}</div>`;
const thumb = p => `<span class="th" style="${bgi(p)}"></span>`;
const ibox = n => `<span class="ib">${gic(n)}</span>`;

/* ---------- BAS BET ---------- */
PAGES.home = () => {
  const p = nextP(), c = city(), r = ramadan(), st = streak(), tn = todayN(), hd = HADS[dayOfYear() % HADS.length];
  const dz = ITEMS.filter(x => x.type === "z" || x.type === "s")[dayOfYear() % 11];
  const ram = r && (r.td || r.pre) ? rcard("page", 'data-p="ramazan"', ibox("moon"), r.td ? `Ramazan ${r.td.n}-kúni` : `Ramazanǵa ${r.start} kún qaldı`, r.td ? `Saharlik ${hm(timesFor(new Date(r.td.t))[0])} · Iftar ${hm(timesFor(new Date(r.td.t))[4])}` : "Oraza niyeti, duaları hám kestesi") : "";
  return {
    home: 1, bg: "home",
    head: `<img class="logo" src="${asset("logo/logo.png")}" alt="NUR ZIKR 2.0"><h1>Assalawma áleykum!<small>${N0.getUTCDate()} ${GM[N0.getUTCMonth()]} · ${H0.d} ${HM[H0.m - 1]} ${H0.y}</small></h1><div class="div"></div><button class="tb" data-a="remind" aria-label="Eskertpeler">${gi("bell")}</button>`,
    h: `<div class="card nc"><div class="ph" style="${bgi(IMG.bg.namaz)}"></div><div class="t"><small>Keyingi namaz: <b>${PN[p.i]}</b></small><div class="cd num" id="cd">${hms(p.left)}</div></div></div>
      <div class="pt6">${p.T.map((t, j) => `<div class="${j === p.i ? "on" : ""}">${pi(j)}${PN[j]}<b class="num">${hm(t)}</b></div>`).join("")}</div>
      <button class="loc" data-a="city">${ic("pin")}${esc(c[1])}, Qaraqalpaqstan</button>
      <div class="card tap zc" data-a="go" data-t="tasbeh">${ringSVG(tn, S.p.goal)}<div class="t"><b>Búgingi zikr</b><div class="mut num" style="font-size:14px">${fmtN(tn)} / ${S.p.goal}</div><div class="bar"><i style="width:${Math.min(100, tn / S.p.goal * 100)}%"></i></div>${st ? `<span class="streak">${ic("flame")}${st} kún izbe-iz</span>` : ""}</div>${ic("right", "chev")}</div>
      <button class="btn w" data-a="go" data-t="tasbeh">Tasbehti baslaw</button>
      <div class="qg">
        <button data-a="go" data-t="tasbeh">${gi("tasbeh")}Tasbeh</button>
        <button data-a="go" data-t="duas">${gi("dualar")}Dualar</button>
        <button data-a="page" data-p="qibla">${gi("qibla")}Qıbla</button>
        <button data-a="page" data-p="ramazan">${gi("ramazan")}Ramazan</button>
        <button data-a="page" data-p="zakat">${gi("zakat")}Zakat</button>
        <button data-a="page" data-p="stats">${gi("statistika")}Statistika</button>
      </div>
      ${ram}
      <div class="card tap rc" data-a="page" data-p="names"><span class="th" style="${bgi("ornaments/allah.webp")}"></span><span class="t"><b>Allah'tıń 99 gózzal atı</b><small>Ásmaul-Husna · hár atı ushın tasbeh</small></span>${ic("right", "chev")}</div>
      <div class="card tap rc" data-a="openz" data-k="${dz.k}"><span class="ib">${gi("tasbeh")}</span><span class="t"><b>Kúndelikli zikr</b><div class="ar">${dz.ar}</div><small>${esc(dz.lat.length > 40 ? dz.lat.slice(0, 40) + "…" : dz.lat)}${dz.mean ? " — " + esc(dz.mean) : ""}</small></span>${ic("right", "chev")}</div>
      <div class="card rc" style="align-items:flex-start"><span class="ib"><img class="gi" src="${asset("ornaments/flower.png")}" alt=""></span><span class="t"><b>Kúndelikli hadis</b><p>${esc(hd.t)}</p><span class="chip">${ic("check")}Sahıyh · ${esc(hd.s)}</span></span></div>
      <div class="sec">Jamaat zikri</div>${jamaatHTML()}
      <button class="btn add w" data-a="shareapp">${ic("send")}Dostlarǵa usınıs etiw</button>`
  };
};
function jamaatHTML() {
  const live = !!CFG.API && JM.ok, p = live ? Math.min(1, JM.total / JM.goal) : 0;
  return `<div class="card"><div class="rc" style="padding:0">${ibox("users")}<span class="t"><b>${esc(JM.title)}</b><small>${live ? `${fmtN(JM.people)} adam qatnasıp atır` : "Birgelikte salawat aytamız"}</small></span></div>
    ${live ? `<div class="bar g" style="margin:12px 0 6px"><i style="width:${(p * 100).toFixed(2)}%"></i></div><div style="display:flex;justify-content:space-between;font-size:13px"><b class="num gold">${fmtN(JM.total)}</b><span class="mut num">/ ${fmtN(JM.goal)}</span></div>` : `<p class="note" style="margin:10px 0 0">Ulıwma sanaq server jalǵanǵanda kórinedi.</p>`}
    <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px;gap:10px"><span class="mut" style="font-size:13px">Siziń úlesińiz: <b class="gold num">${fmtN(S.s.j)}</b></span><button class="btn ok sm" data-a="openz" data-k="d5">Salawat aytıw</button></div></div>`;
}

/* ---------- TASBEH ---------- */
PAGES.tasbeh = () => {
  if (!cur || !IT[cur.k]) cur = IT[S.p.last] || IT.d0;
  const c = cnt(cur.k), L = cur.ar.length;
  return {
    t: "Tasbeh", bg: "tasbeh", right: ["bset", "gear", "Tasbeh túri"],
    h: `<div style="text-align:center"><div class="nrow">${nurChip()}</div><button class="tsel" data-a="pick"><span>${esc(cur.lat)}</span>${ic("down")}</button></div>
      <div class="tar">${cur.ar ? `<div class="ar${L > 80 ? " s" : L > 24 ? " m" : ""}">${cur.ar}</div>` : ""}${cur.mean ? `<small>${esc(cur.mean)}</small>` : ""}</div>
      <div class="ringw" id="ringw"><canvas id="ring"></canvas>
        <div class="cv"><b id="cn">${c[0]}</b><span id="cg">/ ${c[1]}</span><em id="ctot">Jámi: ${fmtN(c[2])}</em></div>
        <div id="fin" class="${c[0] >= c[1] ? "on" : ""}"><div class="ar">تَقَبَّلَ اللَّهُ مِنَّا وَمِنكُم</div><small>Taqabbalallahu minna wa minkum</small><small>Alla bizden hám sizden qabıl etsin</small><button class="btn sm" data-a="sharez">${ic("share")}Bólisiw</button></div>
      </div>
      <div class="ctl"><button class="cb" data-a="zreset" aria-label="Nollew">${ic("reset")}</button><button class="cb big" id="ztap" aria-label="Sanaw">${ic("plus")}</button><button class="cb${S.p.snd ? "" : " off"}" data-a="zsnd" aria-label="Dawıs">${ic(S.p.snd ? "vol" : "mute")}</button></div>
      <div class="tgt">${[33, 99, 100, 1000].map(g => `<button class="${c[1] === g ? "on" : ""}" data-a="ztgt" data-v="${g}">${g}</button>`).join("")}</div>
      <button class="btn add w" data-a="addz" style="margin-bottom:12px">${ic("plus")}Jańa zikr qosıw</button>
      <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;font-size:13.5px"><span class="mut">Búgingi zikrler <b class="num" style="color:var(--tx)" id="tdn">${fmtN(todayN())}</b> / ${S.p.goal}</span><b class="num gold" id="tdp">${Math.min(100, Math.round(todayN() / S.p.goal * 100))}%</b></div><div class="bar"><i id="tdb" style="width:${Math.min(100, todayN() / S.p.goal * 100)}%"></i></div></div>
      <div style="display:flex;gap:8px"><button class="btn sec2 w sm" data-a="zfav">${ic("bookmark")}${isFav(cur.k) ? "Saylanǵan" : "Saylaw"}</button><button class="btn sec2 w sm" data-a="zvib">${ic("vib")}Vibraciya: ${S.p.vib ? "qosılǵan" : "óshirilgen"}</button></div>`,
    after: () => { drawRing(true); if (tgv("7.7")) try { TG.disableVerticalSwipes(); } catch (e) {} }
  };
};
function bsetSheet() {
  sheet(`<h3>Tasbeh túri</h3><div class="fld"><label>Monshaq</label><div class="bp">${IMG.beads.map((p, i) => `<button class="${(S.p.bead || 0) === i ? "on" : ""}" data-a="bead" data-v="${i}" aria-label="${BEAD_N[i]}"><img src="${asset(p)}" alt="${BEAD_N[i]}"></button>`).join("")}</div></div>
    <div class="fld"><label>Shashaq</label><div class="bp t3">${IMG.tassels.map((p, i) => `<button class="${(S.p.tas || 0) === i ? "on" : ""}" data-a="tas" data-v="${i}" aria-label="${TAS_N[i]}"><img src="${asset(p)}" alt="${TAS_N[i]}"></button>`).join("")}</div></div>
    <button class="btn sec2 w" data-a="pick">${ic("list")}Zikr saylaw</button>`);
}
function selectZ(k) { if (!IT[k]) return; cur = IT[k]; S.p.last = k; save("p"); }
function openZ(k) { selectZ(k); closeSheet(); if (tab === "tasbeh" && !stack.length) render(); else { tab = "tasbeh"; stack = []; render(); scrollTo(0, 0); } }
function pickerSheet() {
  const s = seg.pick, qq = norm(q.pick);
  let L = ITEMS.filter(x => s === "f" ? isFav(x.k) : x.type === s);
  if (qq) L = ITEMS.filter(x => norm(x.lat + " " + x.mean + " " + (x.no || "")).includes(qq) || x.ar.includes(q.pick));
  const row = x => `<div class="sr" data-a="openz" data-k="${x.k}">${x.no ? med(x.no) : ""}<span class="lt"><b>${esc(x.lat.length > 46 ? x.lat.slice(0, 46) + "…" : x.lat)}</b>${x.mean ? `<small>${esc(x.mean)}</small>` : ""}</span>${x.ar && x.ar.length < 30 ? `<span class="an">${x.ar}</span>` : ""}${tot(x.k) ? `<span class="cnt num">${fmtN(tot(x.k))}</span>` : ""}${x.type === "c" ? `<button class="del" data-a="delz" data-k="${x.k}" aria-label="Óshiriw">${ic("trash")}</button>` : ""}</div>`;
  return `<h3>Zikr saylaw</h3><div class="seg" data-g="pick">${[["z", "Zikrler"], ["s", "Salawatlar"], ["n", "99 at"], ["c", "Meniki"], ["f", "Saylanǵan"]].map(([k, l]) => `<button class="${s === k ? "on" : ""}" data-a="seg" data-v="${k}">${l}</button>`).join("")}</div>
    <div class="search">${gi("izlew", "")}<input id="qs" placeholder="Izlew…" value="${esc(q.pick)}" autocomplete="off"></div>
    <div id="plst">${L.map(row).join("") || `<p class="note" style="text-align:center">${s === "c" ? "Óz zikrińizdi «Jańa zikr qosıw» arqalı qosıń." : s === "f" ? "Saylanǵan zikrler joq." : "Tabılmadı"}</p>`}</div>
    ${s === "c" ? `<button class="btn add w" data-a="addz">${ic("plus")}Jańa zikr qosıw</button>` : ""}`;
}
function addzSheet() {
  sheet(`<h3>Jańa zikr qosıw</h3>
    <div class="fld"><label>Zikr (latın jazıwında) *</label><input id="nz_lat" maxlength="120" placeholder="mısalı: La hawla wa la quwwata illa billah"></div>
    <div class="fld"><label>Arabsha jazılıwı (ixtiyariy)</label><input id="nz_ar" dir="rtl" maxlength="200" class="ar" style="font-size:19px"></div>
    <div class="fld"><label>Mánisi (ixtiyariy)</label><input id="nz_mn" maxlength="160"></div>
    <div class="fld"><label>Maqset</label><div class="chips" id="nz_g">${[33, 99, 100, 1000].map(g => `<button class="${g === 33 ? "on" : ""}" data-a="nzg" data-v="${g}">${g}</button>`).join("")}</div></div>
    ${TG && tgv("6.1") ? "" : `<button class="btn w" data-a="savez">${ic("check")}Saqlaw</button>`}`);
  mainBtn("Saqlaw", saveZ);
  setTimeout(() => { const e = $("#nz_lat"); e && e.focus(); }, 250);
}
function saveZ() {
  const lat = ($("#nz_lat") || {}).value || "";
  if (!lat.trim()) { toast("Zikrdi jazıń"); hap("mid"); return; }
  const g = +(($("#nz_g .on") || {}).dataset || {}).v || 33, id = Date.now().toString(36);
  S.u.push({ id, lat: lat.trim(), ar: $("#nz_ar").value.trim(), mean: $("#nz_mn").value.trim(), g });
  save("u"); buildItems(); hap("ok"); toast("Zikr qosıldı"); openZ("c" + id);
}

/* ---------- NAMAZ ---------- */
PAGES.namaz = () => {
  const p = nextP(), c = city(), dk = dkey(nowL()), done = S.n[dk] || [];
  return {
    t: "Namaz waqıtları", bg: "namaz", right: ["mtab", "cal", "Aylıq keste"],
    h: `<div style="text-align:center;margin-bottom:10px"><button class="pill" data-a="city">${ic("pin", "gold")}${esc(c[1])}, Qaraqalpaqstan${ic("down")}</button></div>
      <div class="card nh"><div class="ph" style="${bgi(IMG.bg.namaz)}"><div class="in"><div class="dt">${N0.getUTCDate()} ${GM[N0.getUTCMonth()]}, ${WDL[N0.getUTCDay()]}<small>${H0.d} ${HM[H0.m - 1]} ${H0.y}</small></div><div class="cd">${PN[p.i]} waqtına shekem <b class="num" id="cd">${hms(p.left)}</b></div></div></div>
        <div style="padding:6px 6px 4px">${p.T.map((t, j) => `<div class="prow${j === p.i ? " on" : ""}" data-a="pdone" data-v="${j}">${pi(j)}<span class="n">${PN[j]}</span><span class="tm">${hm(t)}</span><span class="ck${j !== 1 && done.includes(j) ? "" : " off"}">${ic("check")}</span></div>`).join("")}</div></div>
      <p class="note">Oqılǵan namazdı belgilew ushın qatardı basıń · búgin ${done.length}/5</p>
      <div class="card rc b2">${ibox("bell")}<span class="t"><b>Namaz eskertpeleri</b><small>Namaz waqtı kirgende bildiriw alıw</small></span><label class="sw"><input type="checkbox" data-set="rem" ${S.p.rem ? "checked" : ""}><i></i></label></div>
      ${rcard("page", 'data-p="qibla"', ibox("compass"), "Qıbla", `${Math.round(bearing(c[2], c[3], KAABA[0], KAABA[1]))}° · kompas penen tabıw`)}
      ${rcard("nset", "", ibox("gear"), "Esaplaw sazlamaları", `Ásir: ${S.p.mad === "s" ? "Shafiy" : "Hanafiy"}${S.p.adj.some(Boolean) ? " · qolda dúzetiw bar" : ""}`)}
      ${rcard("mtab", "", ibox("cal"), `${GM[N0.getUTCMonth()]} ayınıń kestesi`, "Hár kúnniń namaz waqıtları")}
      <p class="note">Esaplaw astronomiyalıq formula menen, Nókistiń rásmiy kestesine sáykeslestirilgen. Basqa qalalarda 1–2 minut parıq bolıwı múmkin.</p>`
  };
};
function monthSheet() {
  const c = city(), n = nowL(), y = n.getUTCFullYear(), m = n.getUTCMonth(), dn = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  let tb = `<table class="mt num"><tr><th>Kún</th>${PN.map(x => `<th>${x}</th>`).join("")}</tr>`;
  for (let d = 1; d <= dn; d++) { const T = calc(y, m, d, c[2], c[3], S.p.mad, S.p.adj); tb += `<tr class="${d === n.getUTCDate() ? "td" : ""}"><td>${d}</td>${T.map(t => `<td>${hm(t)}</td>`).join("")}</tr>`; }
  sheet(`<h3>${GM[m]} ${y} · ${esc(c[1])}</h3>${tb}</table>`);
}
function nsetSheet() {
  sheet(`<h3>Esaplaw sazlamaları</h3>
    <div class="fld"><label>Ásir namazı mazhabı</label><div class="seg" style="margin:0"><button class="${S.p.mad !== "s" ? "on" : ""}" data-a="mad" data-v="h">Hanafiy (2 kóleńke)</button><button class="${S.p.mad === "s" ? "on" : ""}" data-a="mad" data-v="s">Shafiy (1 kóleńke)</button></div></div>
    <div class="fld"><label>Qolda dúzetiw (minut) — meshittiń kestesine sáykeslew ushın</label>
    ${PN.map((n, i) => `<div class="li"><span class="lt"><b>${n}</b></span><span class="stp"><button data-a="adj" data-v="${i}" data-d="-1">−</button><b class="num" id="adj${i}">${S.p.adj[i] > 0 ? "+" : ""}${S.p.adj[i]}</b><button data-a="adj" data-v="${i}" data-d="1">+</button></span></div>`).join("")}</div>
    <button class="btn gh w" data-a="adjreset">${ic("reset")}Dúzetiwlerdi nollew</button>
    <p class="note">Tań 15.7°, Qúptan 15.1° (Nókis rásmiy kestesi boyınsha tekserilgen). Bot eskertpeleri Hanafiy esaplawı menen jiberiledi.</p>`);
}

/* ---------- QÍBLA ---------- */
// Kaaba dial ústinde haqıyqıy qıbla baǵdarında turadı; altın iyne — telefonnıń ushı qaraǵan baǵdar.
// Dial tek haqıyqıy (absolute) kompas maǵlıwmatı kelgende buriladı — jalǵan qozǵalıs joq.
let qOn = false, qHead = null, qLoc = null, qAcc = null, qSrc = "", qRot = 0, qOk = false, qTimer = null;
function qBearing() { const c = city(), a = qLoc || [c[2], c[3]]; return bearing(a[0], a[1], KAABA[0], KAABA[1]); }
const scrAng = () => { try { return (screen.orientation && screen.orientation.angle) || window.orientation || 0; } catch (e) { return 0; } };
function headingFrom(al, be, ga) {                       // telefonnıń ushı (yamasa tik uslansa — artı) qaraǵan baǵdar
  const a = al * R, b = be * R, g = ga * R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  let E, N;
  if (Math.abs(cb) >= .35) { E = -sa * cb; N = ca * cb; }                       // tegis yamasa azıraq qıysıq
  else { E = -ca * sg - sa * sb * cg; N = -sa * sg + ca * sb * cg; }           // tik uslanǵan
  return (Math.atan2(E, N) / R + 360) % 360;
}
function qHandler(e) {
  if (!e) return;
  if (e.webkitCompassHeading != null) { qAcc = e.webkitCompassAccuracy; return setHead(e.webkitCompassHeading + scrAng(), "iOS kompası"); }
  if (e.alpha == null) return;
  if (e.absolute || e.type === "deviceorientationabsolute") setHead(headingFrom(e.alpha, e.beta || 0, e.gamma || 0) + scrAng(), "Telefon kompası");
}
function tgHandler() {
  const d = TG.DeviceOrientation; if (!d || d.alpha == null) return;
  if (d.absolute === false) { qStatus("Bul qurılmada magnit kompas joq — baǵdardı gradus boyınsha tabıń", 1); return; }
  setHead(headingFrom(d.alpha / R, (d.beta || 0) / R, (d.gamma || 0) / R) + scrAng(), "Telegram kompası");
}
function qStatus(m, warn) { const s = $("#qst"); if (s) { s.textContent = cvIf(m); s.style.color = warn ? "var(--gold-l)" : ""; } }
function setHead(h, src) {
  if (!isFinite(h)) return;
  h = (h % 360 + 360) % 360;
  if (qHead == null) { qHead = h; qRot = -h; }
  let d = ((-h - qRot) % 360 + 540) % 360 - 180;      // eń qısqa jol (359° → 0° aylanbaydı)
  qRot += d * .35; qHead = h; qSrc = src;
  const dial = $("#dial"); if (!dial) return;
  dial.style.transform = `rotate(${qRot}deg)`;
  const b = qBearing(), diff = Math.abs(((b - h + 540) % 360) - 180), ok = diff <= 4, box = $(".qb");
  if (ok !== qOk) { qOk = ok; if (box) box.classList.toggle("ok", ok); if (ok) hap("ok"); }
  qStatus(ok ? "Qıblaǵa qaradıńız" : `${diff < 90 ? "Jaqın" : "Telefondı burıń"}: ${Math.round(diff)}° ${(((b - h + 540) % 360) - 180) > 0 ? "oń jaqqa" : "shep jaqqa"}`);
  const sd = $("#qsrc"); if (sd) sd.textContent = cvIf("Derek: " + src);
  const w = $("#qacc"); if (w) w.classList.toggle("hide", !(qAcc != null && (qAcc < 0 || qAcc > 25)));
}
function startQibla() {
  getLoc(); qHead = null; qOk = false;
  qStatus("Sensor iske túsip atır…");
  let tg = false;
  try {
    if (tgv("8.0") && TG.DeviceOrientation) {
      tg = true;
      TG.onEvent("deviceOrientationChanged", tgHandler);
      TG.onEvent("deviceOrientationFailed", () => { qStatus("Telegram kompasqa ruxsat bermedi — brauzer sensorı sınalıp atır"); webQibla(); });
      TG.DeviceOrientation.start({ refresh_rate: 50, need_absolute: true }, ok => { if (!ok) webQibla(); });
    }
  } catch (e) { tg = false; }
  if (!tg) webQibla(); else setTimeout(() => { if (qHead == null) webQibla(); }, 1500);
  qOn = true;
  clearTimeout(qTimer);
  qTimer = setTimeout(() => { if (qHead == null && qOn) qStatus("Kompas sensorı maǵlıwmat bermedi. Bul qurılmada magnit kompas joq yamasa Telegram eski. Telegramdı jańalań yamasa baǵdardı gradus boyınsha tabıń.", 1); }, 4500);
}
let webOn = false;
async function webQibla() {
  if (webOn) return;
  try {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") { const r = await DeviceOrientationEvent.requestPermission(); if (r !== "granted") throw 0; }
    addEventListener("deviceorientationabsolute", qHandler); addEventListener("deviceorientation", qHandler); webOn = true;
  } catch (e) { qStatus("Kompasqa ruxsat berilmedi", 1); }
}
function getLoc() {
  const okf = (la, lo) => { qLoc = [la, lo]; const e = $("#qloc"); if (e) e.textContent = cvIf("GPS boyınsha anıq orın"); const b = $("#qdeg"); if (b) b.textContent = Math.round(qBearing()) + "°"; const k = $("#kaaba"); if (k) k.setAttribute("transform", `rotate(${qBearing()} 150 150)`); };
  const bad = msg => { const e = $("#qloc"); if (e) e.textContent = cvIf(msg || `${city()[1]} boyınsha (GPS ruxsatı joq)`); const g = $("#qgps"); if (g) g.classList.remove("hide"); };
  const web = () => { if (navigator.geolocation) navigator.geolocation.getCurrentPosition(p => okf(p.coords.latitude, p.coords.longitude), () => bad(), { enableHighAccuracy: true, timeout: 10000 }); else bad(); };
  try {
    if (tgv("8.0") && TG.LocationManager) {
      TG.LocationManager.init(() => {
        const L = TG.LocationManager;
        if (!L.isLocationAvailable) return web();
        if (L.isAccessRequested && !L.isAccessGranted) return bad(`${city()[1]} boyınsha — Telegram sazlamalarında orınǵa ruxsat beriń`);
        L.getLocation(d => d ? okf(d.latitude, d.longitude) : bad());
      });
      return;
    }
  } catch (e) {}
  web();
}
function stopQibla() {
  if (!qOn) return; qOn = false; qHead = null; clearTimeout(qTimer);
  try { if (TG && TG.DeviceOrientation) { TG.DeviceOrientation.stop(); TG.offEvent("deviceOrientationChanged", tgHandler); } } catch (e) {}
  removeEventListener("deviceorientationabsolute", qHandler); removeEventListener("deviceorientation", qHandler); webOn = false;
}
function compassSVG(b) {
  let ticks = "";
  for (let i = 0; i < 120; i++) { const a = i * 3, big = a % 30 === 0, mid = a % 15 === 0; ticks += `<line x1="150" y1="${big ? 36 : 38}" x2="150" y2="${big ? 50 : mid ? 46 : 43}" stroke="${big ? "#F5F6FA" : "rgba(245,246,250,.55)"}" stroke-width="${big ? 1.8 : 1}" transform="rotate(${a} 150 150)"/>`; }
  let nums = ""; for (let a = 30; a < 360; a += 30) if (a % 90) nums += `<text x="150" y="64" text-anchor="middle" font-size="9" fill="#9BA9BB" font-family="Inter,sans-serif" transform="rotate(${a} 150 150)">${a}</text>`;
  const L = [["A", 0, "#E5383B"], ["Sh", 90, "#F5F6FA"], ["Q", 180, "#F5F6FA"], ["B", 270, "#F5F6FA"]].map(([t, a, f]) => `<text x="150" y="82" text-anchor="middle" font-size="20" font-weight="600" fill="${f}" font-family="Inter,sans-serif" transform="rotate(${a} 150 150)">${t}</text>`).join("");
  const kaabaIcon = `<g transform="translate(150 68)"><circle r="17" fill="#081426" stroke="url(#gr2)" stroke-width="1.6"/><g transform="translate(0 1) scale(.78)"><path d="M-17 -10 L0 -19 L17 -10 L0 -1Z" fill="#3a3d44"/><path d="M-17 -10 L0 -1 V19 L-17 10Z" fill="#0c0d10"/><path d="M17 -10 L0 -1 V19 L17 10Z" fill="#1b1d22"/><path d="M-17 -5 L0 4 L17 -5 V-1 L0 8 L-17 -1Z" fill="url(#gr2)"/><path d="M5 9 L11 6 V14 L5 17Z" fill="#C9952F"/></g></g>`;
  return `<svg viewBox="0 0 300 300"><defs>
    <radialGradient id="cf" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#16283F"/><stop offset=".75" stop-color="#0B1A2D"/><stop offset="1" stop-color="#081426"/></radialGradient>
    <linearGradient id="er" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2BD9A2"/><stop offset=".45" stop-color="#0E7F5C"/><stop offset=".7" stop-color="#18B889"/><stop offset="1" stop-color="#0A5E45"/></linearGradient>
    <linearGradient id="gr2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".4" stop-color="#C9952F"/><stop offset=".6" stop-color="#FFE49A"/><stop offset="1" stop-color="#A87A22"/></linearGradient>
    <linearGradient id="nd1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9952F"/><stop offset=".5" stop-color="#FFF1C4"/><stop offset="1" stop-color="#D9A53C"/></linearGradient></defs>
    <circle cx="150" cy="150" r="147" fill="#050d18"/>
    <circle class="ring" cx="150" cy="150" r="140" fill="none" stroke="url(#er)" stroke-width="14"/>
    <circle cx="150" cy="150" r="147" fill="none" stroke="url(#gr2)" stroke-width="1.6"/><circle cx="150" cy="150" r="132.5" fill="none" stroke="url(#gr2)" stroke-width="1.6"/>
    <circle cx="150" cy="150" r="131" fill="url(#cf)"/>
    <g id="dial" class="dial">${ticks}${nums}${L}
      <g id="kaaba" transform="rotate(${b} 150 150)"><line x1="150" y1="86" x2="150" y2="118" stroke="#18B889" stroke-width="2" stroke-dasharray="3 3"/>${kaabaIcon}</g></g>
    <g class="needle"><path d="M150 92 L159 150 L150 157 Z" fill="url(#nd1)"/><path d="M150 92 L141 150 L150 157 Z" fill="#B8862B"/><path d="M150 157 L156 150 L150 205 L144 150Z" fill="#2a3a50" stroke="#0a1422" stroke-width=".6"/></g>
    <circle cx="150" cy="150" r="9" fill="url(#gr2)" stroke="#6b4a14"/><circle cx="150" cy="150" r="3" fill="#3a2808"/>
    <path d="M150 4 L141 19 H159Z" fill="#F2C75C" stroke="#A87A22"/></svg>`;
}
PAGES.qibla = () => {
  const b = qBearing(), c = city();
  return {
    t: "Qıbla", bg: "qibla", right: ["qinfo", "info", "Kómek"],
    h: `<div class="qb">${compassSVG(b)}</div>
      <div class="qinfo"><b class="num" id="qdeg">${Math.round(b)}°</b><div class="mut">Qıbla baǵdarı (arqadan saat tili boyınsha)</div>
        <div class="pill" style="margin-top:8px">${ic("pin", "gold")}<span id="qloc">${qLoc ? "GPS boyınsha anıq orın" : esc(c[1]) + " boyınsha"}</span></div>
        <div id="qst" style="margin:10px 0 2px;font-weight:600;font-size:15px" class="em">Kompastı iske qosıń</div><small class="mut" id="qsrc"></small></div>
      <div class="warn hide" id="qacc">${ic("info")}<span>Kompas dálligi tómen. Telefondı 8 sanı formasında 2–3 márte aylandırıń.</span></div>
      <button class="btn ok w" data-a="qstart" style="margin:12px 0">${ic("compass")}Kompastı hám orındı qosıw</button>
      <button class="btn sec2 w hide" id="qgps" data-a="qloc" style="margin-bottom:12px">${ic("pin")}Orınǵa ruxsat beriw</button>
      <div class="warn">${ic("info")}<span>Telefondı stolǵa qoyǵanday tegis uslań. Altın iyne — telefonıńızdıń ushı. Telefondı áste burıń: iyne Kaabaǵa jetkende kompas jasıl boladı hám telefon titireydi — bul qıbla. Temir buyımlar hám magnitlerden alıs turıń.</span></div>
      <p class="note">Qala ishinde qıbla baǵdarı 1° tan az ózgeredi, sonlıqtan GPS ruxsatı bolmasa da tańlanǵan qala boyınsha baǵdar durıs.</p>`
  };
};

/* ---------- DUALAR ---------- */
const DCATS = [["tan", "Tańǵı dualar"], ["kesh", "Keshki dualar"], ["uyqi", "Uyıqlaw aldındaǵı dualar"], ["tamaq", "Tamaq duaları"], ["jol", "Jolǵa shıǵıw duaları"], ["ata", "Ata-ana ushın dualar"], ["saw", "Sawlıq hám amanlıq duaları"], ["juma", "Juma kúni duaları"], ["basqa", "Basqa dualar"]];
let dcat = "tan";
const DUAS = D.DU.map((d, i) => ({ k: "u" + i, t: d[0], ar: d[1], lat: d[2], tr: d[3], c: d[4] || ["basqa"], src: d[5] || "" }));
function duaHTML(x, open) {
  return `<details class="dw" data-dk="${x.k}"${open ? " open" : ""}><summary><span class="t">${esc(x.t)}</span><button class="star${isFav(x.k) ? " on" : ""}" data-a="fav" data-k="${x.k}" aria-label="Belgilew">${ic("bookmark")}</button>${ic("right", "chev")}</summary>
    <div class="bd"><div class="ar">${x.ar}</div><div class="lab">Oqılıwı</div><p class="tr">${esc(x.lat)}</p><div class="lab">Mánisi</div><p class="mn">${esc(x.tr)}</p>${x.src ? `<span class="src">${ic("check")}${esc(x.src)}</span>` : ""}</div></details>`;
}
PAGES.duas = () => ({ t: "Dualar", bg: "dua", h: `<div class="search">${gi("izlew", "")}<input id="qd" placeholder="Dua atın izlew…" value="${esc(q.dua)}" autocomplete="off"></div><div id="dlst">${duaListHTML()}</div>` });
function duaListHTML() {
  const qq = norm(q.dua);
  if (qq) { const L = DUAS.filter(x => norm(x.t + " " + x.lat + " " + x.tr).includes(qq)); return L.map(x => duaHTML(x)).join("") || `<p class="note" style="text-align:center">Tabılmadı</p>`; }
  return `<div class="dcat">${DCATS.map(([k, l]) => `<button data-a="dcat" data-v="${k}" style="${bgi(IMG.dua[k])}"><em>${DUAS.filter(x => x.c.includes(k)).length}</em><span class="lb">${l}</span></button>`).join("")}</div>
    ${DUAS.some(x => isFav(x.k)) ? `<div class="sec">Belgilengen dualar</div>` + DUAS.filter(x => isFav(x.k)).map(x => duaHTML(x)).join("") : ""}`;
}
PAGES.duacat = () => { const c = DCATS.find(x => x[0] === dcat); return { t: c[1], bg: "dua", h: `<div class="dhero" style="${bgi(IMG.dua[dcat])}"></div>` + DUAS.filter(x => x.c.includes(dcat)).map((x, i) => duaHTML(x, i === 0)).join("") + `<p class="note">Dualardıń derekleri: Qur'an hám sahıyh hadis toplamları.</p>`, after: markOpenDuas }; };
function markDua(k) { const dk = dkey(nowL()), L = S.dr[dk] || (S.dr[dk] = []); if (!L.includes(k)) { L.push(k); trimDays(S.dr, 60); save("dr"); } }
function markOpenDuas() { $$("details.dw[open]").forEach(d => d.dataset.dk && markDua(d.dataset.dk)); }

/* ---------- 99 AT ---------- */
PAGES.names = () => {
  const N = ITEMS.filter(x => x.type === "n"), done = N.filter(x => tot(x.k) > 0).length, qq = norm(q.names || "");
  const L = qq ? N.filter(x => norm(x.lat + " " + x.mean + " " + x.no).includes(qq)) : N;
  return {
    t: "Allah'tıń 99 gózzal atı", bg: "names",
    h: `<div class="nmh"><div class="fr"><div class="ph" style="${bgi("ornaments/allah.webp")}"></div><img src="${asset("ornaments/arch.png")}" alt=""></div><b>Ásmaul-Husna</b><small>Allah'tıń 99 gózzal atı</small><br><span class="pg num" style="--p:${done / 99 * 100}%">${done} / 99</span></div>
      <div class="search">${gi("izlew", "")}<input id="qn" placeholder="Izlew: Rahman, 99, keshiriwshi…" value="${esc(q.names || "")}" autocomplete="off"></div>
      <div id="nlst">${L.map(x => `<div class="sr" data-a="openz" data-k="${x.k}">${med(x.no)}<span class="lt"><b>${esc(x.lat)}</b><small>${esc(x.mean)}</small></span><span class="an">${x.ar}</span></div>`).join("")}</div>
      <p class="note">Hár atı basılǵanda sol at ushın tasbeh ashıladı (33 ret).</p>`
  };
};

/* ---------- STATISTIKA ---------- */
PAGES.stats = () => {
  const s = seg.stat, n = nowL(), days = s === "d" ? 1 : s === "w" ? 7 : 30;
  const zk = sumDays(S.s.d, days), du = sumDays(S.dr, days), nm = sumDays(S.n, days), goal = S.p.goal * days;
  const bn = s === "m" ? 30 : 7, bars = [];
  for (let i = bn - 1; i >= 0; i--) { const d = new Date(n.getTime() - i * 864e5); bars.push([s === "m" ? (d.getUTCDate() % 5 === 0 || i === 0 ? d.getUTCDate() : "") : WD[d.getUTCDay()], S.s.d[dkey(d)] || 0]); }
  const mx = Math.max(S.p.goal, ...bars.map(b => b[1])), st = streak();
  const totDua = Object.values(S.dr).reduce((a, v) => a + v.length, 0);
  const top = ITEMS.filter(x => tot(x.k)).sort((a, b) => tot(b.k) - tot(a.k)).slice(0, 5);
  return {
    t: "Statistika", bg: "stats", right: ["sharecard", "share", "Bólisiw"],
    h: `<div class="seg">${[["d", "Kúnlik"], ["w", "Háptelik"], ["m", "Aylıq"]].map(([k, l]) => `<button class="${s === k ? "on" : ""}" data-a="sseg" data-v="${k}">${l}</button>`).join("")}</div>
      <div class="card"><div class="sec" style="margin:0 0 10px">${s === "d" ? "Búgingi" : s === "w" ? "Háptelik" : "Aylıq"} nátiyje</div>
        <div class="sring">${ringSVG(zk, goal)}<div class="rows"><div>${gi("tasbeh", "")}<span>Zikr</span><b class="num">${fmtN(zk)} / ${fmtN(goal)}</b></div><div>${gi("dualar", "")}<span>Dua</span><b class="num">${du}</b></div><div>${gi("namaz", "")}<span>Namaz</span><b class="num">${nm} / ${5 * days}</b>${nm >= 5 * days ? ic("check", "em") : ""}</div></div></div></div>
      <div class="card"><div class="sec" style="margin:0">${s === "m" ? "Aylıq" : "Háptelik"} zikr</div><div class="chart">${bars.map(([l, v]) => `<div><i class="${v < S.p.goal ? "lo" : ""}" style="height:${Math.max(2, v / mx * 100)}%">${s !== "m" && v ? `<em>${v}</em>` : ""}</i><span>${l}</span></div>`).join("")}</div></div>
      <div class="card flat"><div class="trow">${gi("tasbeh", "")}<span>Jámi zikr</span><b class="num">${fmtN(S.s.t)}</b></div><div class="trow">${gi("dualar", "")}<span>Oqılǵan dualar</span><b class="num">${fmtN(totDua)}</b></div><div class="trow">${gi("statistika", "")}<span>Izbe-izlik (kún)</span><b class="num">${st}</b></div><div class="trow">${gi("qayta", "")}<span>Eń uzın seriya (kún)</span><b class="num">${S.s.b}</b></div><div class="trow">${gi("bookmark", "")}<span>Jamaatqa qosılǵan salawat</span><b class="num">${fmtN(S.s.j)}</b></div></div>
      <div class="sec">Kúnlik maqset</div><div class="card"><div class="chips">${[33, 100, 300, 500, 1000].map(g => `<button class="${S.p.goal === g ? "on" : ""}" data-a="goal" data-v="${g}">${g}</button>`).join("")}</div></div>
      <div class="sec">Eń kóp aytılǵanlar</div><div class="card flat">${top.length ? top.map(x => `<div class="trow" data-a="openz" data-k="${x.k}" style="cursor:pointer"><span>${esc(x.lat.length > 34 ? x.lat.slice(0, 34) + "…" : x.lat)}</span><b class="num">${fmtN(tot(x.k))}</b></div>`).join("") : `<p class="mut" style="margin:10px 0">Ázirshe zikr joq</p>`}</div>
      <button class="btn w" data-a="sharecard">${ic("share")}Nátiyjeni bólisiw</button>`
  };
};

/* ---------- KÓBIREK ---------- */
PAGES.more = () => {
  const T = (a, p, icon, l) => `<button data-a="${a}" ${p}>${icon}${l}</button>`;
  return {
    t: "Kóbirek", bg: "more",
    h: `<button class="card tap rc nmore" data-a="page" data-p="wallet">${coin(44)}<span class="t"><b>NUR hamyan</b><small class="mut">Balans: <span class="nbal num gold">${fmtN(S.w.b)}</span> NUR · ${nurLevel().name}</small></span>${ic("right", "chev")}</button><div class="ig">
      ${T("page", 'data-p="ramazan"', gi("ramazan"), "Ramazan")}${T("page", 'data-p="zakat"', gi("zakat"), "Zakat")}${T("page", 'data-p="names"', `<img class="gi" src="${asset("ornaments/flower.png")}" alt="">`, "Allah'tıń 99 atı")}
      ${T("page", 'data-p="qibla"', gi("qibla"), "Qıbla")}${T("page", 'data-p="stats"', gi("statistika"), "Statistika")}${T("page", 'data-p="kalendar"', ic("cal", "g"), "Kalendar")}
      ${T("remind", "", gi("bell"), "Eskertpeler")}${T("page", 'data-p="favs"', gi("bookmark"), "Saylanǵanlar")}${T("page", 'data-p="settings"', gi("sazlamalar"), "Sazlamalar")}
      ${T("page", 'data-p="hadis"', ic("hadis", "g"), "Hadisler")}${T("sharecard", "", ic("share", "g"), "Nátiyjeni bólisiw")}${T("shareapp", "", ic("send", "g"), "Dostlarǵa usınıs")}
    </div><p class="note" style="text-align:center">NUR ZIKR ${CFG.VER} · maǵlıwmatlarıńız Telegram bultında saqlanadı</p>`
  };
};

/* ---------- KALENDAR, RAMAZAN, ZAKAT, HADIS, SAYLANǴANLAR, SAZLAMALAR ---------- */
let mo = 0;
PAGES.kalendar = () => {
  const f = new Date(Date.UTC(N0.getUTCFullYear(), N0.getUTCMonth() + mo, 1, 12)), Y = f.getUTCFullYear(), M = f.getUTCMonth(), n = new Date(Date.UTC(Y, M + 1, 0)).getUTCDate(), w = (f.getUTCDay() + 6) % 7;
  let h = ["Dú", "Si", "Sá", "Pi", "Ju", "Sh", "Ye"].map(x => `<div class="hd">${x}</div>`).join("") + "<div></div>".repeat(w);
  for (let d = 1; d <= n; d++) { const t = Date.UTC(Y, M, d, 12), x = hj(t), ev = EV.some(e => e[1] == x.m && e[2] == x.d); h += `<div class="${t == B ? "td" : ""}${ev ? " ev" : ""}">${d}<small>${x.d == 1 ? HM[x.m - 1].slice(0, 5) : x.d}</small></div>`; }
  const evs = EV.map(e => { const a = HA.find(x => x[0] >= 0 && x[1].m == e[1] && x[1].d == e[2]); return a ? [e[0], a[0]] : null; }).filter(Boolean).sort((a, b) => a[1] - b[1]);
  return {
    t: "Islam kalendarı", s: `${H0.d} ${HM[H0.m - 1]} ${H0.y}`,
    h: `<div class="card" style="text-align:center"><small class="mut">Búgingi hijriy sáne</small><div class="big">${H0.d} ${HM[H0.m - 1]}</div><small class="mut">${H0.y} hijriy jıl · ${fmtD(B)} ${N0.getUTCFullYear()}</small></div>
      <div class="card"><div class="mh"><button class="ibtn" data-a="mo" data-v="-1">${ic("left")}</button><b>${GM[M]} ${Y}</b><button class="ibtn" data-a="mo" data-v="1">${ic("right")}</button></div><div class="cal">${h}</div></div>
      <div class="sec">Aldaǵı áhmiyetli kúnler</div><div class="card flat">${evs.map(e => `<div class="trow"><span>${e[0]}<br><small class="mut">${fmtD(B + e[1] * 864e5)}, ${WDL[new Date(B + e[1] * 864e5).getUTCDay()]}</small></span><b class="gold">${e[1] ? e[1] + " kún" : "búgin"}</b></div>`).join("")}</div>
      <p class="note">Kúnler ay kóriniwine qaray 1 kúnge parıq qılıwı múmkin.</p>`
  };
};
PAGES.ramazan = () => {
  const r = ramadan();
  if (!r) return { t: "Ramazan", bg: "ramazan", h: `<div class="card">Maǵlıwmat joq</div>` };
  const T = d => timesFor(new Date(d.t)), key = String(r.year), done = S.r[key] || [], active = r.start <= 0;
  let top;
  if (r.td) { const tt = T(r.td); top = `<div class="card" style="text-align:center"><small class="mut">Ramazan ${r.td.n}-kúni · ${esc(city()[1])}</small><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px"><div><small class="mut">Saharlik</small><div class="big num">${hm(tt[0])}</div></div><div><small class="mut">Iftar</small><div class="big num">${hm(tt[4])}</div></div></div></div>`; }
  else if (r.start > 0) top = `<div class="card" style="text-align:center"><small class="mut">Ramazan ${r.year}</small><div class="big" style="font-size:38px">${r.start} kún</div><small class="mut">qaldı · baslanıwı ${fmtD(B + r.start * 864e5)} (shama menen)</small></div>`;
  else top = `<div class="card" style="text-align:center"><small class="mut">Ramazan ${r.year}</small><div class="big">Tamamlandı</div><small class="mut">Alla orazalarıńızdı qabıl etsin</small></div>`;
  const grid = r.days.map(d => `<button class="${done.includes(d.n) ? "on" : ""}${d.t == B ? " td" : ""}" data-a="rday" data-v="${d.n}" ${d.t > B || !active ? "disabled" : ""}>${d.n}</button>`).join("");
  const showInfo = r.td || r.pre || r.start <= 0;
  return {
    t: "Ramazan", bg: "ramazan", s: r.td ? `${done.length} oraza belgilendi` : "",
    h: top + `<div class="sec">Oraza belgisi <span class="gold">${done.length}/${r.days.length}</span></div><div class="card"><div class="rt">${grid}</div><p class="note" style="margin:8px 0 0">${active ? "Tutqan orazańızdı belgilep barıń." : "Ramazan baslanǵanda belgilew ashıladı."}</p></div>` +
      (showInfo ? `<div class="sec">Ramazan duaları</div>` + D.DR.map((d, i) => duaHTML({ k: "r" + i, t: d[0], ar: d[1], lat: d[2], tr: d[3] })).join("") +
        `<details class="dw"><summary><span class="t">Saharlik / iftar kestesi</span>${ic("right", "chev")}</summary><div class="bd">${r.days.map(d => { const t = T(d); return `<div class="trow" style="${d.t == B ? "color:var(--em-l);font-weight:600" : ""}"><span>${d.n}-Ramazan · ${fmtD(d.t)}</span><span class="num">${hm(t[0])} / <b>${hm(t[4])}</b></span></div>`; }).join("")}</div></details>`
        : `<p class="note">Oraza duaları hám keste Ramazanǵa bir hápte qalǵanda ashıladı.</p>`)
  };
};
const ZF = [["cash", "Naq aqsha (sum)"], ["bank", "Bank hám kartadaǵı aqsha (sum)"], ["goldv", "Altın-zergerlik bahası (sum)"], ["trade", "Sawda tovarları bahası (sum)"], ["owed", "Basqalardan alatın qarız (sum)"], ["debt", "Óziń tólewiń kerek qarız (sum)"]];
function zakatCalc() { const v = k => +(String(S.z[k] || "").replace(/\s/g, "")) || 0; const net = v("cash") + v("bank") + v("goldv") + v("trade") + v("owed") - v("debt"), nis = 85 * v("gp"); return { net, nis, due: nis > 0 && net >= nis ? net * .025 : 0 }; }
function zakatRes() {
  const r = zakatCalc();
  if (!r.nis) return `<p class="mut" style="margin:0">Nisabtı esaplaw ushın 1 gramm altın bahasın kirgiziń.</p>`;
  return `<div class="trow"><span>Jámi mal</span><b class="num">${fmtN(r.net)}</b></div><div class="trow"><span>Nisab (85 g altın)</span><b class="num">${fmtN(r.nis)}</b></div>` +
    (r.due ? `<div style="margin-top:12px;text-align:center"><div class="mut">Tólenetuǵın zakat (2.5%)</div><div class="big num">${fmtN(r.due)} sum</div></div>` : `<p style="margin:12px 0 0;font-weight:600" class="em">Mal nisabqa jetpeydi — zakat parız emes.</p>`);
}
PAGES.zakat = () => ({ t: "Zakat", s: "Nisab · 2.5%", h: `<div class="card">${ZF.map(([k, l]) => `<div class="fld"><label>${l}</label><input inputmode="numeric" data-z="${k}" value="${esc(S.z[k] || "")}" placeholder="0"></div>`).join("")}<div class="fld"><label>1 gramm altın bahası (sum)</label><input inputmode="numeric" data-z="gp" value="${esc(S.z.gp || "")}" placeholder="mısalı 1 300 000"></div></div><div class="card" id="zr">${zakatRes()}</div><p class="note">Zakat mal nisabqa jetip, bir hijriy jıl ótkende parız boladı. Altın bahasın bankten yamasa bazardan anıqlań. Anıq jaǵdaylar ushın imamnan sorań.</p>` });
function hadHTML(x, i) { return `<div class="card rc" style="align-items:flex-start">${med(i + 1)}<span class="t"><p style="color:var(--tx)">${esc(x.t)}</p><span class="chip">${ic("check")}Sahıyh · ${esc(x.s)}</span></span><button class="star${isFav(x.k) ? " on" : ""}" data-a="fav" data-k="${x.k}" aria-label="Saylaw">${ic("star")}</button></div>`; }
PAGES.hadis = () => ({ t: "Sahıyh hadisler", bg: "plain", s: "Buxariy hám Muslim", h: HADS.map(hadHTML).join("") });
PAGES.favs = () => {
  const z = ITEMS.filter(x => isFav(x.k)), d = DUAS.filter(x => isFav(x.k)), h = HADS.map((x, i) => [x, i]).filter(([x]) => isFav(x.k));
  const empty = !z.length && !d.length && !h.length;
  return {
    t: "Saylanǵanlar", s: `${z.length + d.length + h.length} element`,
    h: empty ? `<div class="card" style="text-align:center">${ic("star", "g")}<p class="mut">Ázirshe bos. Zikr, dua yamasa hadistiń belgisin basıń.</p></div>` :
      (z.length ? `<div class="sec">Zikrler</div>` + z.map(x => `<div class="sr" data-a="openz" data-k="${x.k}">${x.no ? med(x.no) : ""}<span class="lt"><b>${esc(x.lat.length > 40 ? x.lat.slice(0, 40) + "…" : x.lat)}</b>${x.mean ? `<small>${esc(x.mean)}</small>` : ""}</span>${ic("right", "chev")}</div>`).join("") : "") +
      (d.length ? `<div class="sec">Dualar</div>` + d.map(x => duaHTML(x)).join("") : "") + (h.length ? `<div class="sec">Hadisler</div>` + h.map(([x, i]) => hadHTML(x, i)).join("") : "")
  };
};
const swRow = (k, l, icn) => `<div class="li"><span class="ib">${ic(icn, "g")}</span><span class="lt"><b>${l}</b></span><label class="sw"><input type="checkbox" data-set="${k}" ${S.p[k] ? "checked" : ""}><i></i></label></div>`;
PAGES.settings = () => ({
  t: "Sazlamalar",
  h: `<div class="sec">Til</div><div class="card"><div class="seg" style="margin:0"><button class="${S.p.lang !== "c" ? "on" : ""}" data-a="setlang" data-v="l">Qaraqalpaqsha (latın)</button><button class="${S.p.lang === "c" ? "on" : ""}" data-a="setlang" data-v="c">Kirill</button></div></div>
  <div class="sec">Tasbeh</div><div class="card flat">${swRow("snd", "Dawıs (tıq-tıq)", "vol")}${swRow("vib", "Vibraciya", "vib")}${tgv("8.0") ? swRow("fs", "Toliq ekran", "phone") : ""}</div>
  <div class="sec">Kúnlik maqset</div><div class="card"><div class="chips">${[33, 100, 300, 500, 1000].map(g => `<button class="${S.p.goal === g ? "on" : ""}" data-a="goal" data-v="${g}">${g}</button>`).join("")}</div></div>
  <div class="sec">Namaz</div><div class="card flat">${li("city", "pin", esc(city()[1]), "Qala: namaz waqıtları hám qıbla")}${li("nset", "gear", "Esaplaw sazlamaları", "Mazhab hám minut dúzetiwleri")}${li("remind", "bell", "Namaz eskertpeleri", "Bot arqalı sazlaw")}</div>
  ${tgv("8.0") ? `<div class="card flat">${li("home2", "phone", "Bas ekranǵa qosıw", "Telefon ekranında ikonka")}</div>` : ""}
  <div class="card flat"><div class="li tap" data-a="resetall"><span class="ib" style="color:#d97a6c">${ic("reset")}</span><span class="lt"><b>Statistikanı nollew</b><small>Barlıq sanaqlar óshiriledi</small></span></div></div>
  <p class="note" style="text-align:center">NUR ZIKR ${CFG.VER} · @${CFG.BOT}</p>`
});

/* ---------- sheet, MainButton ---------- */
function sheet(h) { closeSheet(true); const e = document.createElement("div"); e.id = "sheet"; e.innerHTML = `<div class="sh"><div class="grab"></div>${h}</div>`; e.onclick = ev => { if (ev.target === e) closeSheet(); }; document.body.appendChild(e); if (CY) { walk(e); phs(e); } syncBack(); }
function closeSheet(keep) { const e = $("#sheet"); if (e) e.remove(); if (!keep) { mainBtn(null); syncBack(); } }
function citySheet() { sheet(`<h3>Qalańızdı saylań</h3>${CITIES.map(c => `<button class="opt${c[0] === S.p.city ? " on" : ""}" data-a="setcity" data-v="${c[0]}">${esc(c[1])}${c[0] === S.p.city ? ic("check") : ""}</button>`).join("")}`); }
let mbFn = null;
function mainBtn(text, fn) {
  if (!TG || !tgv("6.1") || !TG.MainButton) return;
  try {
    if (mbFn) { TG.MainButton.offClick(mbFn); mbFn = null; }
    if (!text) { TG.MainButton.hide(); return; }
    mbFn = fn; TG.MainButton.setParams({ text: cvIf(text), color: "#D9AD4A", text_color: "#2a1d05", is_visible: true }); TG.MainButton.onClick(fn);
  } catch (e) {}
}
