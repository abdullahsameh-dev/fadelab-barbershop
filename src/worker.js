import { DurableObject } from "cloudflare:workers";

const SERVICES = ["classic", "fade", "beard", "combo", "kids", "facial"];
const SLOTS = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"];
const enc = new TextEncoder();
const json = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", ...h } });
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0;
}

export class Database extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS bookings(id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, service TEXT NOT NULL, day TEXT NOT NULL, slot TEXT NOT NULL, notes TEXT, lang TEXT, created_at INTEGER NOT NULL, UNIQUE(day, slot));
      CREATE TABLE IF NOT EXISTS hits(key TEXT NOT NULL, at INTEGER NOT NULL);
    `);
  }
  limited(key, max, windowMs) {
    const now = Date.now();
    this.sql.exec("DELETE FROM hits WHERE at < ?", now - 3600e3);
    const n = this.sql.exec("SELECT COUNT(*) AS n FROM hits WHERE key=? AND at>?", key, now - windowMs).one().n;
    if (n >= max) return true;
    this.sql.exec("INSERT INTO hits VALUES(?,?)", key, now);
    return false;
  }
  taken(day) { return this.sql.exec("SELECT slot FROM bookings WHERE day=?", day).toArray().map((r) => r.slot); }
  book(b) {
    try {
      return { ok: true, id: this.sql.exec("INSERT INTO bookings(name,phone,service,day,slot,notes,lang,created_at) VALUES(?,?,?,?,?,?,?,?) RETURNING id", b.name, b.phone, b.service, b.day, b.slot, b.notes, b.lang, Date.now()).one().id };
    } catch (e) { return { ok: false }; }
  }
  list() { return this.sql.exec("SELECT id,name,phone,service,day,slot,notes,created_at FROM bookings ORDER BY day, slot").toArray(); }
  remove(id) { this.sql.exec("DELETE FROM bookings WHERE id=?", id); }
}

const pad = (n) => String(n).padStart(2, "0");
function validDay(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = new Date(d + "T00:00:00Z"); if (isNaN(t)) return false;
  const today = new Date(); const min = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return t.getTime() >= min && t.getTime() <= min + 60 * 864e5;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    const db = env.DB.get(env.DB.idFromName("main"));
    const ip = req.headers.get("cf-connecting-ip") || "x";
    const route = `${req.method} ${url.pathname}`;

    if (route === "GET /api/slots") {
      const day = url.searchParams.get("date") || "";
      if (!validDay(day)) return json({ error: "bad_date" }, 400);
      const taken = await db.taken(day);
      return json({ date: day, slots: SLOTS.map((s) => ({ time: s, free: !taken.includes(s) })) });
    }

    if (route === "POST /api/book") {
      let b; try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
      if (b.website) return json({ ok: true }); // honeypot: bots fill this
      const name = String(b.name || "").trim().slice(0, 80);
      const phone = String(b.phone || "").replace(/[^\d+]/g, "").slice(0, 16);
      const notes = String(b.notes || "").trim().slice(0, 300);
      if (name.length < 2) return json({ error: "name" }, 400);
      if (phone.replace(/\D/g, "").length < 8) return json({ error: "phone" }, 400);
      if (!SERVICES.includes(b.service)) return json({ error: "service" }, 400);
      if (!validDay(b.day)) return json({ error: "date" }, 400);
      if (!SLOTS.includes(b.slot)) return json({ error: "slot" }, 400);
      if (await db.limited("book:" + ip, 5, 3600e3)) return json({ error: "rate" }, 429);
      const r = await db.book({ name, phone, service: b.service, day: b.day, slot: b.slot, notes, lang: b.lang === "ar" ? "ar" : "en" });
      return r.ok ? json({ ok: true, id: r.id }, 201) : json({ error: "taken" }, 409);
    }

    // ---- admin ----
    const secret = env.ADMIN_PASSWORD;
    if (route === "POST /api/admin/login") {
      if (!secret) return json({ error: "admin_disabled" }, 503);
      if (await db.limited("login:" + ip, 5, 15 * 60e3)) return json({ error: "rate" }, 429);
      let b; try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
      const a = await hmac("pw", String(b.password || "")), c = await hmac("pw", secret);
      if (!safeEqual(a, c)) return json({ error: "wrong" }, 401);
      const exp = Date.now() + 8 * 3600e3;
      const tok = `${exp}.${await hmac(secret, "admin:" + exp)}`;
      return json({ ok: true }, 200, { "set-cookie": `adm=${tok}; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=28800` });
    }
    if (url.pathname.startsWith("/api/admin/")) {
      const tok = (req.headers.get("cookie") || "").match(/(?:^|; )adm=([\d]+\.[a-f0-9]+)/)?.[1];
      let ok = false;
      if (secret && tok) { const [exp, sig] = tok.split("."); ok = +exp > Date.now() && safeEqual(sig, await hmac(secret, "admin:" + exp)); }
      if (!ok) return json({ error: "unauthorized" }, 401);
      if (route === "GET /api/admin/bookings") return json({ bookings: await db.list() });
      const m = url.pathname.match(/^\/api\/admin\/bookings\/(\d+)$/);
      if (m && req.method === "DELETE") { await db.remove(+m[1]); return json({ ok: true }); }
      if (route === "POST /api/admin/logout") return json({ ok: true }, 200, { "set-cookie": "adm=; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=0" });
    }
    return json({ error: "not_found" }, 404);
  },
};
