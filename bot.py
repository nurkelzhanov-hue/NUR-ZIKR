# NUR ZIKR Telegram boti v2.0
# Mini app (2.0), kúndelikli hadis, qala boyınsha namaz eskertiwleri, statistika.
# Python 3.8+ ,  pip install -r requirements.txt
# Sazlamalar .env faylında (env.example di .env dep kóshirip toltırıń).
import json, os, sys, time, math, logging, datetime, sqlite3, requests

BASE = os.path.dirname(os.path.abspath(__file__))


def load_env(path):
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


load_env(os.path.join(BASE, ".env"))
TOKEN = os.environ.get("BOT_TOKEN", "")
WEBAPP = os.environ.get("WEBAPP_URL", "")
ADMIN = int(os.environ.get("ADMIN_ID", "0") or 0)
SEND_HOUR = int(os.environ.get("SEND_HOUR", "7"))           # hadis waqtı (UTC+5)
SEND_MIN = int(os.environ.get("SEND_MIN", "0"))
STATS_URL = os.environ.get("STATS_URL", "").rstrip("/")
STATS_KEY = os.environ.get("STATS_KEY", "")
DATA = os.environ.get("DATA_DIR", BASE)
DB_PATH = os.path.join(DATA, "nurzikr.db")
API = f"https://api.telegram.org/bot{TOKEN}"
TZ = 5
S = requests.Session()
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("nurzikr")
HAD = json.load(open(os.path.join(BASE, "hadislar.json"), encoding="utf-8"))

# ---------- qalalar (mini app penen birdey) ----------
CITIES = [
    ("nukus", "Nókis", 42.4600, 59.6100), ("xojeli", "Xojeli", 42.4017, 59.4522), ("shimbay", "Shımbay", 42.9450, 59.7800),
    ("kegeyli", "Kegeyli", 42.7767, 59.6078), ("qonirat", "Qońırat", 43.0458, 58.8417), ("moynaq", "Moynaq", 43.7683, 59.0214),
    ("taqiyatas", "Taqıyatas", 42.3200, 59.5700), ("shomanay", "Shomanay", 42.6400, 58.9200), ("qanlikol", "Qanlıkól", 42.8300, 59.0000),
    ("qaraozek", "Qaraózek", 43.0300, 60.0300), ("taxtakopir", "Taxtakópir", 43.0170, 60.2830), ("mangit", "Mańǵıt (Ámiwdárya)", 42.1156, 60.0597),
    ("beruniy", "Beruniy", 41.6911, 60.7525), ("tortkul", "Tórtkúl", 41.5500, 61.0000), ("bostan", "Bóstan (Ellikqala)", 41.8500, 60.9300),
    ("urgench", "Úrgenish", 41.5500, 60.6333), ("xiywa", "Xiywa", 41.3783, 60.3639), ("tashkent", "Tashkent", 41.3111, 69.2797),
]
CITY = {c[0]: c for c in CITIES}
PN = ["Tań", "Quyash", "Pesin", "Ásir", "Sham", "Qúptan"]
REMIND_IDX = (0, 2, 3, 4, 5)          # Quyash namaz emes, eskertilmeydi
BEFORE_OPTS = (0, 5, 10, 15, 30)


# ---------- namaz waqıtları (mini app tegi formula, Hanafiy ásir) ----------
def _s(x): return math.sin(math.radians(x))
def _c(x): return math.cos(math.radians(x))


def prayer_times(day, lat, lng):
    D = (datetime.datetime(day.year, day.month, day.day, 12) - datetime.datetime(2000, 1, 1, 12)).total_seconds() / 86400
    g = (357.529 + .98560028 * D) % 360
    q = (280.459 + .98564736 * D) % 360
    L = (q + 1.915 * _s(g) + .02 * _s(2 * g)) % 360
    e = 23.439 - 3.6e-7 * D
    RA = math.degrees(math.atan2(_c(e) * _s(L), _c(L))) / 15 % 24
    dec = math.degrees(math.asin(_s(e) * _s(L)))
    eq = ((q / 15 - RA + 12) % 24 + 24) % 24 - 12
    noon = 12 + TZ - lng / 15 - eq
    H = lambda a: math.degrees(math.acos((_s(-a) - _s(lat) * _s(dec)) / (_c(lat) * _c(dec)))) / 15
    A = math.degrees(math.atan(1 / (2 + math.tan(math.radians(abs(lat - dec))))))
    asr = math.degrees(math.acos((_s(A) - _s(lat) * _s(dec)) / (_c(lat) * _c(dec)))) / 15
    return [noon - H(15.7), noon - H(.833) - 1.5 / 60, noon, noon + asr, noon + H(.833) + 5 / 60, noon + H(15.1)]


def hm(t):
    m = round(t * 60)
    return f"{m // 60 % 24:02d}:{m % 60:02d}"


def now_local():
    return datetime.datetime.utcnow() + datetime.timedelta(hours=TZ)


# ---------- maǵlıwmatlar bazası ----------
db = None


def db_init():
    global db
    os.makedirs(DATA, exist_ok=True)
    db = sqlite3.connect(DB_PATH)
    db.execute("PRAGMA journal_mode=WAL")
    db.executescript("""
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, first INTEGER, last INTEGER, blocked INTEGER DEFAULT 0,
        hadis INTEGER DEFAULT 1, city TEXT DEFAULT 'nukus', remind INTEGER DEFAULT 0, before INTEGER DEFAULT 10);
    CREATE TABLE IF NOT EXISTS sent(key TEXT PRIMARY KEY, at INTEGER);
    CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT);
    CREATE INDEX IF NOT EXISTS i_rem ON users(remind, city, before);
    """)
    migrate_json()
    db.commit()


def migrate_json():
    """v1 dagı users.json / subscribers.json bolsa, bazaǵa kóshiredi (bir márte)."""
    if meta("migrated"):
        return
    try:
        U = json.load(open(os.path.join(DATA, "users.json")))
        for k, r in U.items():
            db.execute("INSERT OR IGNORE INTO users(id,first,last,blocked,hadis) VALUES(?,?,?,?,0)",
                       (int(k), r.get("first", 0), r.get("last", 0), 1 if r.get("blocked") else 0))
    except Exception:
        pass
    try:
        d = json.load(open(os.path.join(DATA, "subscribers.json")))
        for c in d.get("chats", []):
            db.execute("INSERT INTO users(id,first,last,hadis) VALUES(?,?,?,1) ON CONFLICT(id) DO UPDATE SET hadis=1", (c, int(time.time()), 0))
        if d.get("last"):
            set_meta("hadis_day", d["last"])
    except Exception:
        pass
    set_meta("migrated", "1")


def meta(k):
    r = db.execute("SELECT v FROM meta WHERE k=?", (k,)).fetchone()
    return r[0] if r else None


def set_meta(k, v):
    db.execute("INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", (k, v))
    db.commit()


def user(uid):
    now = int(time.time())
    db.execute("INSERT INTO users(id,first,last) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET last=excluded.last, blocked=0", (uid, now, now))
    db.commit()
    r = db.execute("SELECT city, remind, before, hadis FROM users WHERE id=?", (uid,)).fetchone()
    return {"city": r[0] if r[0] in CITY else "nukus", "remind": r[1], "before": r[2], "hadis": r[3]}


def upd(uid, **kw):
    for k, v in kw.items():
        db.execute(f"UPDATE users SET {k}=? WHERE id=?", (v, uid))
    db.commit()


# ---------- Telegram ----------
def api(method, **kw):
    try:
        return S.post(f"{API}/{method}", json=kw, timeout=40).json()
    except Exception as e:
        log.warning("%s: %s", method, e)
        return {"ok": False}


def app_btn(text="📿 NUR ZIKR ashıw"):
    return [{"text": text, "web_app": {"url": WEBAPP}}]


def send(chat, text, kb=None):
    """True = jiberildi, None = bloklanǵan, False = waqıtsha qátelik"""
    markup = {"inline_keyboard": kb if kb is not None else [app_btn()]}
    for _ in range(3):
        r = api("sendMessage", chat_id=chat, text=text, reply_markup=markup, parse_mode="HTML")
        if r.get("ok"):
            return True
        code = r.get("error_code")
        if code == 429:
            time.sleep(r.get("parameters", {}).get("retry_after", 5) + 1)
            continue
        if code in (400, 403):
            db.execute("UPDATE users SET blocked=1 WHERE id=?", (chat,))
            db.commit()
            return None
        break
    return False


def city_kb(prefix="c"):
    rows, row = [], []
    for c in CITIES:
        row.append({"text": c[1], "callback_data": f"{prefix}:{c[0]}"})
        if len(row) == 2:
            rows.append(row); row = []
    if row:
        rows.append(row)
    return rows


def remind_kb(u):
    b = u["before"] if u["remind"] else -1
    opt = lambda m: {"text": ("✅ " if b == m else "") + ("Waqtı kirgende" if m == 0 else f"{m} minut aldın"), "callback_data": f"r:{m}"}
    return [[opt(0), opt(5)], [opt(10), opt(15)], [opt(30)],
            [{"text": ("✅ " if b < 0 else "") + "🔕 Óshiriw", "callback_data": "r:off"}],
            [{"text": "📍 Qalanı ózgertiw", "callback_data": "q:menu"}]]


def times_text(city_id, day=None):
    c = CITY[city_id]
    day = day or now_local().date()
    T = prayer_times(day, c[2], c[3])
    icons = ["🌙", "🌅", "☀️", "🌤", "🌇", "🌌"]
    lines = "\n".join(f"{icons[i]} {PN[i]}: <b>{hm(t)}</b>" for i, t in enumerate(T))
    return f"🕌 <b>{c[1]}</b> · {day.day:02d}.{day.month:02d}.{day.year}\n\n{lines}"


def hadis_today():
    n = now_local()
    h = HAD[n.timetuple().tm_yday % len(HAD)]
    return n, f"📖 <b>Búgingi hadis</b>\n\n{h['text']}\n\n<i>Sahıyh · {h['source']}</i>"


def remind_status(u):
    c = CITY[u["city"]][1]
    if not u["remind"]:
        return f"📍 Qala: <b>{c}</b>\n🔕 Namaz eskertiwleri óshirilgen."
    w = "namaz waqtı kirgende" if u["before"] == 0 else f"namazdan {u['before']} minut aldın"
    return f"📍 Qala: <b>{c}</b>\n🔔 Eskertiw: {w}."


# ---------- statistika ----------
def app_stats():
    if not STATS_URL:
        return ""
    try:
        r = S.get(f"{STATS_URL}/stats", headers={"X-Key": STATS_KEY}, timeout=15).json()
        j = r.get("jamaat")
        jt = f"\n🤲 Jamaat zikri: {j['total']:,} / {j['goal']:,} ({j['people']} adam)".replace(",", " ") if j else ""
        return (f"\n\n📱 <b>Mini app</b>\nHázir onlayn: {r['online']}\n"
                f"Búgin kirgen: {r['today']} (jańa: {r['new_today']}), ashılıwlar: {r['opens_today']}\n"
                f"7 kún: {r['d7']} · 30 kún: {r['d30']} · Jámi: {r['total']}{jt}")
    except Exception as e:
        log.warning("app_stats: %s", e)
        return "\n\n📱 Mini app statistikası alınbadı"


def stats_text():
    now = int(time.time())
    one = lambda sql, *a: db.execute(sql, a).fetchone()[0]
    act = lambda d: one("SELECT COUNT(*) FROM users WHERE last>=? AND blocked=0", now - d * 86400)
    top = db.execute("SELECT city, COUNT(*) FROM users WHERE remind=1 AND blocked=0 GROUP BY city ORDER BY 2 DESC LIMIT 5").fetchall()
    tops = ", ".join(f"{CITY[c][1]} {n}" for c, n in top if c in CITY) or "—"
    return (f"📊 <b>NUR ZIKR statistikası</b>\nJámi paydalanıwshı: {one('SELECT COUNT(*) FROM users')}\n"
            f"Búgin jańa: {one('SELECT COUNT(*) FROM users WHERE first>=?', now - 86400)}\n"
            f"Hadisqa jazılǵan: {one('SELECT COUNT(*) FROM users WHERE hadis=1 AND blocked=0')}\n"
            f"Namaz eskertiwi qosılǵan: {one('SELECT COUNT(*) FROM users WHERE remind=1 AND blocked=0')} ({tops})\n"
            f"Bottı bloklaǵan: {one('SELECT COUNT(*) FROM users WHERE blocked=1')}\n"
            f"Aktiv: búgin {act(1)} · 7 kún {act(7)} · 30 kún {act(30)}") + app_stats()


# ---------- bot haqqında maǵlıwmat (silteme bólisilgende kórinedi) ----------
SHORT_DESC = "NUR ZIKR 2.0 — tasbeh, namaz waqıtları, dualar, Allah'tıń 99 atı hám qıbla. Qaraqalpaq tilinde."
LONG_DESC = ("Assalawma áleykum! NUR ZIKR — Qaraqalpaq tilindegi islamiy járdemshi.\n\n"
             "📿 Tasbeh: zikrler, salawatlar hám óz zikrińiz\n"
             "🕌 Namaz waqıtları: 18 qala, eskertpeler\n"
             "🤲 Dualar: arabsha, oqılıwı hám mánisi\n"
             "✨ Allah'tıń 99 gózzal atı\n"
             "🧭 Qıbla · 🌙 Ramazan · 📊 Statistika\n"
             "📖 Hár kúni sahıyh hadis\n\n"
             "Baslaw ushın «Start» túymesin basıń.")

# ---------- buyrıqlar ----------
WELCOME = ("Assalawma áleykum! <b>NUR ZIKR</b> ge xosh keldińiz.\n\n"
           "📿 Zikr tasbeh hám salawatlar\n🕌 Namaz waqıtları hám qıbla\n🤲 Dualar hám sahıyh hadisler\n"
           "🗓 Islam kalendarı hám Ramazan\n\nHár kúni tańerteń hadis jiberip turaman.\n"
           "Namaz eskertiwleri ushın: /eskertiw")


def handle_msg(m):
    t, c = (m.get("text") or "").strip(), m.get("chat", {}).get("id")
    if not c or m.get("chat", {}).get("type") != "private":
        return
    u = user(c)
    cmd = t.split()[0].split("@")[0].lower() if t else ""
    arg = t.split(maxsplit=1)[1] if " " in t else ""
    if cmd == "/start":
        if arg == "eskertiw_off":
            upd(c, remind=0); u["remind"] = 0
            send(c, "🔕 Namaz eskertpeleri óshirildi. Qayta qosıw: /eskertiw")
        elif arg.startswith("eskertiw"):
            cid = arg.split("_", 1)[1] if "_" in arg else ""
            if cid in CITY:
                upd(c, city=cid); u["city"] = cid
            send(c, remind_status(u) + "\n\nEskertiw waqtın saylań:", remind_kb(u))
        else:
            upd(c, hadis=1)
            send(c, WELCOME, [app_btn(), [{"text": "🔔 Namaz eskertiwlerin qosıw", "callback_data": "q:menu"}]])
    elif cmd in ("/namaz", "/waqit"):
        send(c, times_text(u["city"]), [app_btn(), [{"text": "📍 Qala", "callback_data": "q:menu"}, {"text": "🔔 Eskertiw", "callback_data": "r:menu"}]])
    elif cmd == "/eskertiw":
        send(c, remind_status(u) + "\n\nEskertiw waqtın saylań:", remind_kb(u))
    elif cmd == "/qala":
        send(c, "📍 Qalańızdı saylań:", city_kb())
    elif cmd == "/hadis":
        send(c, hadis_today()[1])
    elif cmd == "/stop":
        upd(c, hadis=0)
        send(c, "Kúndelikli hadis óshirildi. Qayta qosıw: /start")
    elif cmd == "/id":
        send(c, f"Sizdiń Telegram ID ińiz: <code>{c}</code>\n.env faylına ADMIN_ID={c} dep jazıp, bottı qayta iske túsiriń.")
    elif cmd == "/stats":
        send(c, stats_text() if c == ADMIN else "Bul buyrıq tek bot iyesi ushın. ID ińizdi biliw ushın /id jazıń.")
    else:
        send(c, "Tómendegi túyme arqalı NUR ZIKR di ashıń yamasa buyrıqlar: /namaz, /eskertiw, /qala, /hadis")


def handle_cb(q):
    c = q.get("from", {}).get("id")
    data = q.get("data", "")
    mid = q.get("message", {}).get("message_id")
    u = user(c)
    note = ""
    if data.startswith("c:") and data[2:] in CITY:
        upd(c, city=data[2:]); u["city"] = data[2:]
        note = f"Qala: {CITY[u['city']][1]}"
        text, kb = times_text(u["city"]) + "\n\n" + remind_status(u), remind_kb(u)
    elif data == "q:menu":
        text, kb = "📍 Qalańızdı saylań:", city_kb()
    elif data.startswith("r:"):
        v = data[2:]
        if v == "off":
            upd(c, remind=0); u["remind"] = 0; note = "Eskertiw óshirildi"
        elif v.isdigit() and int(v) in BEFORE_OPTS:
            upd(c, remind=1, before=int(v)); u.update(remind=1, before=int(v)); note = "Eskertiw qosıldı"
        text, kb = remind_status(u) + "\n\nEskertiw waqtın saylań:", remind_kb(u)
    else:
        api("answerCallbackQuery", callback_query_id=q["id"]); return
    api("answerCallbackQuery", callback_query_id=q["id"], text=note)
    api("editMessageText", chat_id=c, message_id=mid, text=text, parse_mode="HTML", reply_markup={"inline_keyboard": kb})


# ---------- waqıtlı jumıslar ----------
def reminders():
    n = now_local()
    h = n.hour + n.minute / 60 + n.second / 3600
    today = n.date()
    groups = db.execute("SELECT city, before FROM users WHERE remind=1 AND blocked=0 GROUP BY city, before").fetchall()
    for city_id, before in groups:
        if city_id not in CITY:
            continue
        c = CITY[city_id]
        T = prayer_times(today, c[2], c[3])
        for i in REMIND_IDX:
            fire = T[i] - before / 60
            if not (fire <= h < fire + 15 / 60):         # 15 minut ishinde jiberiw (bot qayta iske tússe de)
                continue
            key = f"{today}|{city_id}|{before}|{i}"
            if db.execute("SELECT 1 FROM sent WHERE key=?", (key,)).fetchone():
                continue
            db.execute("INSERT INTO sent(key,at) VALUES(?,?)", (key, int(time.time())))
            db.commit()
            if before:
                msg = f"🕌 <b>{PN[i]}</b> namazına {before} minut qaldı ({hm(T[i])}) · {c[1]}"
            else:
                msg = f"🕌 <b>{PN[i]}</b> namazınıń waqtı kirdi ({hm(T[i])}) · {c[1]}"
            ids = [r[0] for r in db.execute("SELECT id FROM users WHERE remind=1 AND blocked=0 AND city=? AND before=?", (city_id, before))]
            for uid in ids:
                send(uid, msg)
                time.sleep(0.04)
            log.info("Eskertiw: %s %s %s min -> %d adam", c[1], PN[i], before, len(ids))
    db.execute("DELETE FROM sent WHERE at<?", (int(time.time()) - 3 * 86400,))
    db.commit()


def daily_jobs():
    n, msg = hadis_today()
    key = n.strftime("%Y-%m-%d")
    if (n.hour, n.minute) >= (SEND_HOUR, SEND_MIN) and meta("hadis_day") != key:
        set_meta("hadis_day", key)
        ids = [r[0] for r in db.execute("SELECT id FROM users WHERE hadis=1 AND blocked=0")]
        for uid in ids:
            send(uid, msg)
            time.sleep(0.04)
        log.info("Hadis jiberildi: %d adam", len(ids))
    if ADMIN and (n.hour, n.minute) >= (22, 0) and meta("report_day") != key:
        set_meta("report_day", key)
        send(ADMIN, "🗓 <b>Kúnlik esabat</b>\n" + stats_text())


def main():
    if not TOKEN or not WEBAPP:
        sys.exit("BOT_TOKEN hám WEBAPP_URL kerek (.env faylın tekseriń)")
    db_init()
    api("setChatMenuButton", menu_button={"type": "web_app", "text": "NUR ZIKR", "web_app": {"url": WEBAPP}})
    api("setMyCommands", commands=[
        {"command": "start", "description": "Baslaw"},
        {"command": "namaz", "description": "Búgingi namaz waqıtları"},
        {"command": "eskertiw", "description": "Namaz eskertiwleri"},
        {"command": "qala", "description": "Qalanı ózgertiw"},
        {"command": "hadis", "description": "Búgingi hadis"},
        {"command": "stop", "description": "Kúndelikli hadisti óshiriw"}])
    # Siltemeni jibergende hám bos chatta kórinetuǵın maǵlıwmat
    api("setMyShortDescription", short_description=SHORT_DESC)
    api("setMyDescription", description=LONG_DESC)
    log.info("Bot iske tústi (v2.0)")
    offset = 0
    while True:
        try:
            r = api("getUpdates", offset=offset, timeout=10, allowed_updates=["message", "callback_query", "my_chat_member"])
            if not r.get("ok"):
                if r.get("error_code") == 409:
                    log.error("Basqa bot nusqası islep tur (409). Birewin toqtatıń.")
                time.sleep(5)
            for u in r.get("result", []):
                offset = u["update_id"] + 1
                try:
                    if "message" in u:
                        handle_msg(u["message"])
                    elif "callback_query" in u:
                        handle_cb(u["callback_query"])
                    elif "my_chat_member" in u:
                        mc = u["my_chat_member"]
                        if mc.get("chat", {}).get("type") == "private":
                            st = mc.get("new_chat_member", {}).get("status")
                            user(mc["chat"]["id"])
                            upd(mc["chat"]["id"], blocked=1 if st in ("kicked", "left") else 0)
                except Exception as e:
                    log.exception("update: %s", e)
            reminders()
            daily_jobs()
        except Exception as e:
            log.exception("qátelik: %s", e)
            time.sleep(5)


if __name__ == "__main__":
    main()
