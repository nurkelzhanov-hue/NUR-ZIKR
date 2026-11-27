// NUR ZIKR v2: statistika + jamaat zikri. Cloudflare Worker + D1 (tegin tarif, karta kerek emes)
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type,X-Key", "Access-Control-Allow-Methods": "GET,POST,OPTIONS" };

async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", k, msg);
}

// Telegram initData tekseriw: jalǵan ID jiberiwdiń aldın aladı
async function verify(initData, token) {
  const p = new URLSearchParams(initData);
  const hash = p.get("hash");
  p.delete("hash");
  const str = [...p.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = await hmac(enc.encode("WebAppData"), enc.encode(token));
  if (hex(await hmac(secret, enc.encode(str))) !== hash) return null;
  if (Date.now() / 1000 - Number(p.get("auth_date")) > 2 * 86400) return null;
  try { return JSON.parse(p.get("user")).id; } catch { return null; }
}

const json = o => new Response(JSON.stringify(o), { headers: { ...CORS, "Content-Type": "application/json" } });

async function jamaat(env) {
  let c = await env.DB.prepare("SELECT id,title,goal,total FROM campaign ORDER BY id DESC LIMIT 1").first();
  if (!c) {
    await env.DB.prepare("INSERT INTO campaign(title,goal,total,started) VALUES('Jamaat salawatı',1000000,0,?)").bind(Math.floor(Date.now() / 1000)).run();
    c = await env.DB.prepare("SELECT id,title,goal,total FROM campaign ORDER BY id DESC LIMIT 1").first();
  }
  const p = await env.DB.prepare("SELECT COUNT(*) c FROM jamaat_users WHERE cid=?").bind(c.id).first();
  return { title: c.title, goal: c.goal, total: c.total, people: p.c };
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    const now = Math.floor(Date.now() / 1000);
    const today0 = Math.floor((now + 18000) / 86400) * 86400 - 18000;   // Nókis kúni (UTC+5)

    if (u.pathname === "/ping" && req.method === "POST") {
      let b;
      try { b = await req.json(); } catch { return new Response("bad", { status: 400, headers: CORS }); }
      const id = await verify(String(b.initData || ""), env.BOT_TOKEN);
      if (!id) return new Response("auth", { status: 401, headers: CORS });
      const st = [env.DB.prepare("INSERT INTO users(id,first_seen,last_seen) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET last_seen=excluded.last_seen").bind(id, now, now)];
      if (b.open) st.push(env.DB.prepare("INSERT INTO opens(day,n) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET n=n+1").bind(today0));
      await env.DB.batch(st);
      return new Response("ok", { headers: CORS });
    }

    // ---- NUR hamyan: tiyinlerdi serverde tastıyıqlaw ----
    // Kúnine bir adamǵa eń kóbi 1300 NUR (1000 zikr + bonuslar). Artıǵı esaplanbaydı.
    if (u.pathname === "/nur" && req.method === "POST") {
      let b;
      try { b = await req.json(); } catch { return new Response("bad", { status: 400, headers: CORS }); }
      const id = await verify(String(b.initData || ""), env.BOT_TOKEN);
      if (!id) return new Response("auth", { status: 401, headers: CORS });
      const add = Math.max(0, Math.min(1300, Math.floor(Number(b.add) || 0)));
      const ton = /^[EUk0][Qf][A-Za-z0-9_-]{46}$/.test(String(b.ton || "")) ? String(b.ton) : null;
      const day = await env.DB.prepare("SELECT n FROM nur_day WHERE uid=? AND day=?").bind(id, today0).first();
      const n = Math.min(add, Math.max(0, 1300 - (day?.n || 0)));
      const st = [env.DB.prepare("INSERT INTO nur(uid,ok,ton,upd) VALUES(?,?,?,?) ON CONFLICT(uid) DO UPDATE SET ok=ok+excluded.ok, ton=COALESCE(excluded.ton,ton), upd=excluded.upd").bind(id, n, ton, now)];
      if (n) st.push(env.DB.prepare("INSERT INTO nur_day(uid,day,n) VALUES(?,?,?) ON CONFLICT(uid,day) DO UPDATE SET n=n+excluded.n").bind(id, today0, n));
      await env.DB.batch(st);
      const r = await env.DB.prepare("SELECT ok FROM nur WHERE uid=?").bind(id).first();
      return json({ ok: r?.ok || 0, got: n });
    }
    // Admin: GET /nur/top  (X-Key) — token tarqatıw ushın dizim
    if (u.pathname === "/nur/top" && req.method === "GET") {
      if (!env.ADMIN_KEY || req.headers.get("X-Key") !== env.ADMIN_KEY) return new Response("no", { status: 403, headers: CORS });
      const r = await env.DB.prepare("SELECT uid,ok,ton FROM nur ORDER BY ok DESC LIMIT 1000").all();
      return json(r.results || []);
    }

    // ---- Jamaat zikri ----
    if (u.pathname === "/jamaat" && req.method === "GET") {
      return json(await jamaat(env));
    }
    if (u.pathname === "/jamaat" && req.method === "POST") {
      let b;
      try { b = await req.json(); } catch { return new Response("bad", { status: 400, headers: CORS }); }
      const id = await verify(String(b.initData || ""), env.BOT_TOKEN);
      if (!id) return new Response("auth", { status: 401, headers: CORS });
      const add = Math.max(0, Math.min(3000, Math.floor(Number(b.add) || 0)));   // bir jiberiwde kóbi 3000
      const c = await env.DB.prepare("SELECT id FROM campaign ORDER BY id DESC LIMIT 1").first();
      if (add && c) {
        const day = await env.DB.prepare("SELECT n FROM jamaat_day WHERE uid=? AND day=?").bind(id, today0).first();
        const room = Math.max(0, 50000 - (day?.n || 0));                     // bir adamǵa kúnine kóbi 50 000
        const n = Math.min(add, room);
        if (n) await env.DB.batch([
          env.DB.prepare("UPDATE campaign SET total=total+? WHERE id=?").bind(n, c.id),
          env.DB.prepare("INSERT INTO jamaat_users(cid,uid,n) VALUES(?,?,?) ON CONFLICT(cid,uid) DO UPDATE SET n=n+excluded.n").bind(c.id, id, n),
          env.DB.prepare("INSERT INTO jamaat_day(uid,day,n) VALUES(?,?,?) ON CONFLICT(uid,day) DO UPDATE SET n=n+excluded.n").bind(id, today0, n),
        ]);
      }
      return json(await jamaat(env));
    }
    // Jańa jamaat maqseti (tek admin): POST /jamaat/new  {"title":"...", "goal":1000000}
    if (u.pathname === "/jamaat/new" && req.method === "POST") {
      if (!env.ADMIN_KEY || req.headers.get("X-Key") !== env.ADMIN_KEY) return new Response("no", { status: 403, headers: CORS });
      const b = await req.json();
      await env.DB.prepare("INSERT INTO campaign(title,goal,total,started) VALUES(?,?,0,?)").bind(String(b.title || "Jamaat salawatı"), Number(b.goal) || 1000000, now).run();
      return json(await jamaat(env));
    }

    if (u.pathname === "/stats") {
      if (!env.ADMIN_KEY || req.headers.get("X-Key") !== env.ADMIN_KEY) return new Response("no", { status: 403, headers: CORS });
      const q = async (sql, a) => (await env.DB.prepare(sql).bind(...a).first()).c;
      const out = {
        total: await q("SELECT COUNT(*) c FROM users", []),
        online: await q("SELECT COUNT(*) c FROM users WHERE last_seen>=?", [now - 300]),
        today: await q("SELECT COUNT(*) c FROM users WHERE last_seen>=?", [today0]),
        new_today: await q("SELECT COUNT(*) c FROM users WHERE first_seen>=?", [today0]),
        d7: await q("SELECT COUNT(*) c FROM users WHERE last_seen>=?", [now - 7 * 86400]),
        d30: await q("SELECT COUNT(*) c FROM users WHERE last_seen>=?", [now - 30 * 86400]),
        opens_today: (await env.DB.prepare("SELECT n FROM opens WHERE day=?").bind(today0).first())?.n || 0,
        jamaat: await jamaat(env),
      };
      return new Response(JSON.stringify(out), { headers: { ...CORS, "Content-Type": "application/json" } });
    }
    return new Response("NUR ZIKR stats", { headers: CORS });
  },
};
