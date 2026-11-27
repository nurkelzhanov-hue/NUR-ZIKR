/* ---------- NUR HAMYAN: zikr ushın NUR tiyin jıynaw ---------- */
// NUR tiyin — ilova ishindegi sıylıq ballı. Tokenge almastırıw keyin, server tastıyıqlaǵan balans boyınsha ǵana boladı.
const NUR = {
  tap: 1,            // hár zikr
  cycle: 5,          // 33/99/100 sanaq tamamlanǵanda
  goal: 20,          // kúnlik maqset orınlanǵanda
  cap: 1000,         // zikrden kúnine eń kóbi
  gap: 170,          // ms: bunnan tez basıwlar (avtoklikker) esaplanbaydı
  bonus: [10, 15, 20, 30, 40, 60, 100],
  lv: [[0, "Baslawshı"], [500, "Zikirshi"], [2000, "Shúkirshi"], [5000, "Sabırlı"], [15000, "Nurlı"], [40000, "Altın zákir"], [100000, "Ullı zákir"]]
};
const TASKS = [
  ["z100", "100 zikr aytıw", 20, () => todayN() >= 100, () => Math.min(100, todayN()) + " / 100"],
  ["nm5", "Bes waqıt namazdı belgilew", 30, () => (S.n[dkey(nowL())] || []).length >= 5, () => (S.n[dkey(nowL())] || []).length + " / 5"],
  ["dua", "Bir dua oqıw", 10, () => (S.dr[dkey(nowL())] || []).length >= 1, () => ((S.dr[dkey(nowL())] || []).length ? "1" : "0") + " / 1"],
  ["z1000", "1000 zikr aytıw", 60, () => todayN() >= 1000, () => fmtN(Math.min(1000, todayN())) + " / 1000"]
];
const ONCE = [["share", "Dostlarǵa NUR ZIKR di usınıw", 25, () => S.w.sh > 0, () => S.w.sh ? "orınlandı" : "0 / 1"]];
let nurLast = 0, nurT = null;

const nurToday = () => S.w.d[dkey(nowL())] || 0;
function nurLevel(t = S.w.tot) {
  let i = 0; while (i + 1 < NUR.lv.length && t >= NUR.lv[i + 1][0]) i++;
  const a = NUR.lv[i][0], b = NUR.lv[i + 1] ? NUR.lv[i + 1][0] : a;
  return { i, name: NUR.lv[i][1], next: NUR.lv[i + 1] ? NUR.lv[i + 1][1] : "", p: b > a ? (t - a) / (b - a) : 1, need: Math.max(0, b - t) };
}
function nurAdd(n, why, quiet) {
  if (!(n > 0)) return 0;
  const lv0 = nurLevel().i;
  S.w.b += n; S.w.tot += n; S.w.q += n;
  if (why) { S.w.h.unshift([Date.now(), n, why]); if (S.w.h.length > 40) S.w.h.length = 40; }
  save("w"); nurUpd(); nurSync();
  if (!quiet && why) toast(`+${n} NUR · ${why}`);
  if (nurLevel().i > lv0) setTimeout(() => { toast("Jańa dáreje: " + nurLevel().name); hap("ok"); }, 900);
  return n;
}
function nurTap(done, goal) {
  const t = Date.now(), fast = t - nurLast < NUR.gap; nurLast = t;
  if (fast) return;
  const k = dkey(nowL()), had = S.w.d[k] || 0;
  let n = had < NUR.cap ? NUR.tap : 0;
  if (n) { S.w.d[k] = had + n; trimDays(S.w.d, 30); }
  if (n) nurAdd(n, "", true);
  if (done && goal >= 33) { nurAdd(NUR.cycle, "Sanaq tamamlandı", true); n += NUR.cycle; }
  if (n) nurFly(n);
}
function nurFly(n) {
  const w = $("#ringw"); if (!w) return;
  const e = document.createElement("span"); e.className = "nfly"; e.textContent = "+" + n;
  w.appendChild(e); setTimeout(() => e.remove(), 900);
}
function nurUpd() { $$(".nbal").forEach(e => e.textContent = fmtN(S.w.b)); }

/* bonus hám tapsırmalar */
function bonusState() {
  const k = dkey(nowL()), y = dkey(new Date(nowL().getTime() - 864e5));
  const can = S.w.bon.last !== k, st = can ? (S.w.bon.last === y ? S.w.bon.st : 0) : S.w.bon.st - 1;
  return { can, day: Math.min(st, 6), amt: NUR.bonus[Math.min(st, 6)] };
}
function claimBonus() {
  const b = bonusState(); if (!b.can) return;
  S.w.bon = { last: dkey(nowL()), st: Math.min(b.day + 1, 7) };
  nurAdd(b.amt, `Kúnlik sıylıq · ${b.day + 1}-kún`); hap("ok"); render();
}
function taskDone(id, once) { return once ? !!(S.w.tk.once || []).includes(id) : !!(S.w.tk[dkey(nowL())] || []).includes(id); }
function claimTask(id) {
  const o = ONCE.find(x => x[0] === id), t = o || TASKS.find(x => x[0] === id);
  if (!t || !t[3]() || taskDone(id, !!o)) return;
  const key = o ? "once" : dkey(nowL());
  (S.w.tk[key] || (S.w.tk[key] = [])).push(id);
  const ks = Object.keys(S.w.tk).filter(x => x !== "once").sort(); while (ks.length > 14) delete S.w.tk[ks.shift()];
  nurAdd(t[2], t[1]); hap("ok"); render();
}

/* serverge jiberiw: token ushın tek server tastıyıqlaǵan balans esapqa alınadı */
function nurSync(now) {
  clearTimeout(nurT);
  if (!CFG.API || !TG || !TG.initData || !S.w.q) return;
  if (!now) { nurT = setTimeout(() => nurSync(true), 15000); return; }
  const add = S.w.q;
  fetch(CFG.API + "/nur", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ initData: TG.initData, add, ton: S.w.ton }), keepalive: true })
    .then(r => r.ok ? r.json() : null).then(o => { if (!o) return; S.w.q = Math.max(0, S.w.q - add); S.w.ok = o.ok; save("w"); if (curPage() === "wallet") render(); }).catch(() => {});
}
document.addEventListener("visibilitychange", () => { if (document.hidden) nurSync(true); });

/* TON hamyan mánzili tekseriw (EQ…/UQ… 48 belgi yamasa 0:hex) */
const tonOK = a => /^[EUk0][Qf][A-Za-z0-9_-]{46}$/.test(a) || /^-?[01]:[0-9a-fA-F]{64}$/.test(a);
function tonSheet() {
  sheet(`<h3>TON hamyan mánzili</h3><p class="mn">NUR token shıqqanda, tiyinlerińiz usı mánzilge jiberiledi. Telegram Wallet, Tonkeeper yamasa basqa TON hamyannan mánzildi kóshirip qoyıń.</p>
    <div class="fld"><label>Mánzil</label><input id="tonin" placeholder="UQ… yamasa EQ…" value="${esc(S.w.ton)}" autocomplete="off" spellcheck="false"></div>
    <p class="note" id="tonmsg">Hesh qashan hamyannıń jasırın sózlerin (seed phrase) hesh kimge bermeń. NUR ZIKR olardı hesh qashan soramaydı.</p>
    <div style="display:flex;gap:8px"><button class="btn sec2 w" data-a="tondel">Óshiriw</button><button class="btn w" data-a="tonsave">Saqlaw</button></div>`);
}
function tonSave() {
  const v = ($("#tonin").value || "").trim();
  if (!tonOK(v)) { const m = $("#tonmsg"); m.textContent = cvIf("Mánzil qáte. TON mánzili UQ yamasa EQ penen baslanıp, 48 belgiden turadı."); m.style.color = "var(--gold-l)"; hap("mid"); return; }
  S.w.ton = v; save("w"); S.w.q = S.w.q || 0; nurSync(true); closeSheet(); toast("Hamyan mánzili saqlandı"); render();
}

const coin = (s = 44) => `<svg class="coin" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="cg${s}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE49A"/><stop offset=".5" stop-color="#F2C75C"/><stop offset="1" stop-color="#B8862A"/></linearGradient></defs><circle cx="32" cy="32" r="30" fill="url(#cg${s})"/><circle cx="32" cy="32" r="24.5" fill="none" stroke="#8A6118" stroke-opacity=".55" stroke-width="1.6"/><circle cx="32" cy="32" r="22" fill="#081426" fill-opacity=".12"/><path d="M39.5 18.5a14 14 0 1 0 6 19 11 11 0 1 1-6-19z" fill="#6B4710" fill-opacity=".85"/><path d="m44 22 1.3 2.7 3 .4-2.2 2 .6 3-2.7-1.4-2.7 1.4.6-3-2.2-2 3-.4z" fill="#6B4710" fill-opacity=".85"/></svg>`;
const nurChip = () => `<button class="nchip" data-a="page" data-p="wallet" aria-label="NUR hamyan">${coin(20)}<b class="nbal num">${fmtN(S.w.b)}</b></button>`;

PAGES.wallet = () => {
  const L = nurLevel(), b = bonusState(), td = nurToday();
  const days = NUR.bonus.map((a, i) => `<div class="bd${i < b.day || (!b.can && i <= b.day) ? " got" : ""}${b.can && i === b.day ? " now" : ""}"><small>${i + 1}-kún</small>${coin(22)}<b class="num">${a}</b></div>`).join("");
  const trow = (t, once) => { const ok = t[3](), got = taskDone(t[0], once); return `<div class="trow nt"><span class="t"><b>${t[1]}</b><small class="mut">${got ? "Alındı" : t[4]()}</small></span>${got ? `<span class="em">${ic("check")}</span>` : `<button class="btn sm${ok ? "" : " sec2"}" data-a="ntask" data-k="${t[0]}" ${ok ? "" : "disabled"}>+${t[2]}</button>`}</div>`; };
  const hist = S.w.h.slice(0, 12).map(x => { const d = new Date(x[0]); return `<div class="trow"><span>${esc(x[2])}<br><small class="mut">${fmtD(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12))} · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}</small></span><b class="num gold">+${x[1]}</b></div>`; }).join("");
  return {
    t: "NUR hamyan", bg: "more", s: L.name,
    h: `<div class="card b2 nhero">${coin(76)}<small class="mut">Balans</small><div class="nbig"><b class="nbal num">${fmtN(S.w.b)}</b> <span>NUR</span></div>
        <div class="nlv"><span>${L.name}</span><span class="mut">${L.next ? `Keyingi dáreje: ${fmtN(L.need)} NUR qaldı` : "Eń joqarı dáreje"}</span></div><div class="bar g"><i style="width:${Math.round(L.p * 100)}%"></i></div>
        <div class="nst"><div><small class="mut">Búgin zikrden</small><b class="num">${fmtN(td)} / ${fmtN(NUR.cap)}</b></div><div><small class="mut">Jámi jıynalǵan</small><b class="num">${fmtN(S.w.tot)}</b></div></div></div>
      <div class="sec">Kúnlik sıylıq</div><div class="card"><div class="bdays">${days}</div>
        <button class="btn w${b.can ? "" : " sec2"}" data-a="nbonus" ${b.can ? "" : "disabled"} style="margin-top:12px">${b.can ? `+${b.amt} NUR alıw` : "Erteń qaytıp keliń"}</button>
        <p class="note" style="margin:8px 0 0">Hár kúni kirseńiz sıylıq ósedi. Bir kún ótkerip jiberseńiz, 1-kúnnen baslanadı.</p></div>
      <div class="sec">Qalay jıynaladı</div><div class="card flat">
        <div class="trow"><span>Hár bir zikr</span><b class="num gold">+${NUR.tap}</b></div>
        <div class="trow"><span>Sanaq tamamlansa (33, 99, 100…)</span><b class="num gold">+${NUR.cycle}</b></div>
        <div class="trow"><span>Kúnlik maqset orınlansa</span><b class="num gold">+${NUR.goal}</b></div>
        <div class="trow"><span>Zikrden kúnlik shek</span><b class="num">${fmtN(NUR.cap)}</b></div></div>
      <div class="sec">Búgingi tapsırmalar</div><div class="card flat">${TASKS.map(t => trow(t, false)).join("")}</div>
      <div class="sec">Bir márte</div><div class="card flat">${ONCE.map(t => trow(t, true)).join("")}</div>
      <div class="sec">NUR token</div><div class="card"><div class="steps">
          <div class="on"><i>1</i><span><b>Jıynaw</b><small>Házir: zikr aytıp NUR tiyin jıynaysız</small></span></div>
          <div><i>2</i><span><b>Tastıyıqlaw</b><small>Server hár bir tiyindi tekseredi, avtoklikker esaplanbaydı</small></span></div>
          <div><i>3</i><span><b>Tokenge almastırıw</b><small>TON tarmaǵında. Waqtı hám shártleri rásmiy járiyalanadı</small></span></div></div>
        <div class="trow" style="border:0"><span>Tastıyıqlanǵan balans</span><b class="num">${CFG.API ? fmtN(S.w.ok) : "—"}</b></div>
        <button class="btn add w" data-a="tonset">${ic("send")}${S.w.ton ? "Hamyan: " + esc(S.w.ton.slice(0, 6) + "…" + S.w.ton.slice(-4)) : "TON hamyan mánzilin qosıw"}</button></div>
      ${hist ? `<div class="sec">Sońǵı túsimler</div><div class="card flat">${hist}</div>` : ""}
      <p class="note">NUR tiyin — NUR ZIKR ishindegi sıylıq ballı. Házirshe aqshaǵa almastırılmaydı hám satılmaydı. Zikrdiń sawabı Allanıń qasında, tiyin tek ǵayrat ushın.</p>`
  };
};
