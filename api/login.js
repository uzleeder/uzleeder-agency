// POST /api/login — exchanges the admin password (changed one, else ADMIN_PASSWORD) for a 12-hour admin token. Every attempt is written to the activity log.
const { json, body, onlyPost, client } = require("./_lib/http");
const auth = require("./_lib/auth");
const store = require("./_lib/store");
const students = require("./_lib/students");

const SESSION_MS = 12 * 60 * 60 * 1000;

module.exports = async (req, res) => {
  if (!onlyPost(req, res)) return;
  if (!auth.configured()) return json(res, 500, { error: "Admin is not configured (ADMIN_PASSWORD / ADMIN_SECRET)", code: "admin-missing" });
  let data;
  try { data = await body(req); } catch (e) { return json(res, 400, { error: "Bad JSON" }); }
  const ctx = client(req);
  // MAX'S CODE students: "Log in with Telegram" → a 30-day student session (their own learning space only)
  if (data && data.provider === "telegram") {
    if (!students.tgConfigured()) return json(res, 503, { ok: false, error: "Telegram login is not set up yet." });
    const who = students.telegramCheck(data.auth);
    if (!who) { await new Promise(r => setTimeout(r, 400)); return json(res, 401, { ok: false, error: "Telegram login could not be verified. Please try again." }); }
    const s = students.issue(who);
    return json(res, 200, { ok: true, token: s.token, exp: s.exp, me: { role: "student", name: who.name, email: who.email, avatar: who.avatar, provider: "telegram" } });
  }
  // MAX'S CODE demo: the public demo login → a 1-day, read-only student session (never an admin token)
  if (data && data.provider === "demo") {
    const who = students.demoCheck(data.login, data.password);
    if (!who) { await new Promise(r => setTimeout(r, 400)); return json(res, 401, { ok: false, error: "Wrong demo login or password." }); }
    const s = students.issue(who);
    return json(res, 200, { ok: true, token: s.token, exp: s.exp, me: { role: "student", name: who.name, provider: "demo", demo: true } });
  }
  if (!(await auth.checkPassword(data.password))) {
    await store.log({ actor: "Unknown", action: "security.login_failed", object: "Admin sign-in", detail: [ctx.country, ctx.ip].filter(Boolean).join(" · "), level: "warning" });
    await new Promise(r => setTimeout(r, 600));                     // slows down password guessing
    return json(res, 401, { ok: false, error: "Wrong password" });
  }
  const exp = Date.now() + SESSION_MS;
  await store.log({ action: "security.login", object: "Admin sign-in", detail: [ctx.country, ctx.ua && ctx.ua.split(")")[0] + ")"].filter(Boolean).join(" · ") });
  return json(res, 200, { ok: true, token: await auth.issue(exp), exp });
};
