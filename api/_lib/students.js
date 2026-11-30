// MAX'S CODE students: people who sign in with Google or Apple through Supabase Auth.
// The browser sends the Supabase access token; it is checked with Supabase itself (/auth/v1/user) on every
// request (cached for a minute per token). A valid student may only call ln.* actions, and only on their own data
// (ln/students/<uid>/ — see api/workspace.js). Admin sessions (/api/login) never go through here.
const crypto = require("crypto");

const cache = new Map();          // sha256(token) → { who, until }
const TTL = 60e3;

const configured = () => !!(process.env.SUPABASE_URL && (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_SECRET_KEY));

/* ---------- Telegram login (Login Widget) ----------
   Telegram signs the user data with the bot token; the check follows core.telegram.org/widgets/login#checking-authorization.
   A valid login gets our own student session token "st.<payload>.<sig>", signed with a key DERIVED from ADMIN_SECRET
   (so it can never pass as an admin token, whose signature uses ADMIN_SECRET itself). */
const b64url = buf => Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const studentKey = () => crypto.createHmac("sha256", process.env.ADMIN_SECRET || "").update("maxcode-student-session-v1").digest();
const STUDENT_MS = 30 * 24 * 3600e3;
const tgConfigured = () => !!(process.env.TELEGRAM_LOGIN_BOT_TOKEN && process.env.TELEGRAM_LOGIN_BOT && (process.env.ADMIN_SECRET || "").length >= 16);
function telegramCheck(d) {
  if (!tgConfigured() || !d || typeof d !== "object") return null;
  const hash = String(d.hash || "");
  if (!/^[0-9a-f]{64}$/.test(hash) || !/^\d{1,20}$/.test(String(d.id || ""))) return null;
  const fields = ["auth_date", "first_name", "id", "last_name", "photo_url", "username"].filter(k => d[k] !== undefined && d[k] !== null && d[k] !== "");
  const check = fields.sort().map(k => k + "=" + d[k]).join("\n");
  const secret = crypto.createHash("sha256").update(process.env.TELEGRAM_LOGIN_BOT_TOKEN).digest();
  const sig = crypto.createHmac("sha256", secret).update(check).digest("hex");
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(hash))) return null;
  const age = Date.now() / 1000 - Number(d.auth_date);
  if (!(age < 86400 && age > -300)) return null;                    // a login older than a day is not accepted
  // stable private space per Telegram account: a UUID derived from the Telegram id
  const h = crypto.createHash("sha256").update("telegram:" + d.id).digest("hex");
  const uid = [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20, 32)].join("-");
  return { role: "student", uid, email: d.username ? "@" + String(d.username).slice(0, 40) : "", provider: "telegram",
    name: [d.first_name, d.last_name].filter(Boolean).join(" ").slice(0, 80), avatar: /^https:\/\/t\.me\/i\/userpic\//.test(d.photo_url || "") ? String(d.photo_url).slice(0, 400) : "" };
}
/* ---------- demo account ----------
   A public, shared demo of the learning app. The login and password are printed on the sign-in card on purpose — they
   are not secrets. A demo session is a student session with d:1: it can read its own seeded space (ln/students/<DEMO_UID>/)
   but every write is refused by api/workspace.js, so no visitor can leave anything behind for the next one. */
const DEMO = { login: "demo", password: "demo2026" };
const DEMO_UID = "00000000-0000-4000-8000-000000000de0";
const DEMO_MS = 24 * 3600e3;
function demoCheck(login, password) {
  if (String(login || "").trim().toLowerCase() !== DEMO.login || String(password || "") !== DEMO.password) return null;
  return { role: "student", uid: DEMO_UID, name: "Demo Student", email: "", avatar: "", provider: "demo", demo: true };
}
function issue(who) {
  const exp = Date.now() + (who.demo ? DEMO_MS : STUDENT_MS);
  const payload = b64url(JSON.stringify(Object.assign({ r: "student", uid: who.uid, n: who.name, e: who.email, a: who.avatar, p: who.provider, exp }, who.demo ? { d: 1 } : {})));
  return { token: "st." + payload + "." + b64url(crypto.createHmac("sha256", studentKey()).update(payload).digest()), exp };
}
function verifyLocal(token) {
  const [pre, payload, sig] = token.split(".");
  if (pre !== "st" || !payload || !sig || (process.env.ADMIN_SECRET || "").length < 16) return null;
  const good = b64url(crypto.createHmac("sha256", studentKey()).update(payload).digest());
  if (good.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(good), Buffer.from(sig))) return null;
  let o; try { o = JSON.parse(Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8")); } catch (e) { return null; }
  if (!o || o.r !== "student" || !/^[0-9a-f-]{36}$/.test(o.uid || "") || !(o.exp > Date.now())) return null;
  const who = { role: "student", uid: o.uid, name: o.n || "", email: o.e || "", avatar: o.a || "", provider: o.p || "" };
  if (o.d === 1 && o.uid === DEMO_UID) who.demo = true;
  return who;
}

async function verify(req) {
  const h = String((req.headers && req.headers.authorization) || "");
  const token = h.replace(/^Bearer\s+/i, "").trim();
  if (token.startsWith("st.")) return verifyLocal(token);
  // Supabase access tokens are JWTs (three parts); admin tokens have two, so they are not sent to Supabase
  if (!configured() || token.split(".").length !== 3 || token.length > 4000) return null;
  const key = crypto.createHash("sha256").update(token).digest("hex");
  const hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.who;
  let who = null;
  try {
    const r = await fetch(process.env.SUPABASE_URL.replace(/\/+$/, "") + "/auth/v1/user", {
      headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_SECRET_KEY, authorization: "Bearer " + token }
    });
    if (r.ok) {
      const u = await r.json();
      if (u && /^[0-9a-f-]{36}$/i.test(u.id || "")) {
        const md = u.user_metadata || {};
        who = { role: "student", uid: u.id.toLowerCase(), email: u.email || "", name: String(md.full_name || md.name || "").slice(0, 80),
          avatar: /^https:\/\//.test(md.avatar_url || md.picture || "") ? (md.avatar_url || md.picture) : "", provider: (u.app_metadata && u.app_metadata.provider) || "" };
      }
    }
  } catch (e) { console.error("student verify failed:", e.message); return null; }
  cache.set(key, { who, until: Date.now() + (who ? TTL : 10e3) });
  if (cache.size > 2000) cache.clear();
  return who;
}

module.exports = { verify, configured, telegramCheck, tgConfigured, issue, demoCheck, DEMO, DEMO_UID };
