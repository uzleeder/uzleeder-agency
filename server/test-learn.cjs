// MAX'S CODE learning app — API test with an in-memory @vercel/blob (no network, no Supabase).
// Run: node server/test-learn.cjs
const path = require("path");
const ROOT = path.join(__dirname, "..") + "/";
const mem = new Map();
let clock = Date.now();
require.cache[require.resolve(ROOT + "node_modules/@vercel/blob")] = { loaded: true, id: "mock", exports: {
  async put(p, d, o) { if (mem.has(p) && !o.allowOverwrite) throw new Error("This blob already exists"); mem.set(p, { buf: Buffer.from(String(d)), at: new Date(clock += 1000) }); return { pathname: p }; },
  async list({ prefix = "" } = {}) { return { blobs: [...mem].filter(([k]) => k.startsWith(prefix)).map(([k, v]) => ({ pathname: k, size: v.buf.length, uploadedAt: v.at })), hasMore: false }; },
  async get(p) { const v = mem.get(p); return v ? { statusCode: 200, stream: new Response(v.buf).body, blob: { size: v.buf.length } } : null; },
  async del(p) { (Array.isArray(p) ? p : [p]).forEach(k => mem.delete(k)); }, async head() {}
} };
Object.assign(process.env, { ADMIN_PASSWORD: "pw", ADMIN_SECRET: "0123456789abcdef0123456789abcdef", BLOB_READ_WRITE_TOKEN: "test" });
delete process.env.SUPABASE_URL; delete process.env.SUPABASE_SECRET_KEY;

function call(fn, body, headers = {}) {
  return new Promise(resolve => {
    const res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { let j; try { j = JSON.parse(b); } catch (e) {} resolve({ status: this.statusCode, json: j }); } };
    Promise.resolve(fn({ method: "POST", body, headers }, res)).catch(e => resolve({ status: "THREW", json: { error: e.stack } }));
  });
}
const results = [];
const check = (name, ok, got) => results.push((ok ? "PASS " : "FAIL ") + name + (ok ? "" : "  → " + JSON.stringify(got).slice(0, 300)));

(async () => {
  const login = require(ROOT + "api/login.js"), wsApi = require(ROOT + "api/workspace.js");
  const L = await call(login, { password: "pw" });
  const H = { authorization: "Bearer " + L.json.token };
  const W = body => call(wsApi, body, H);

  check("ln.load without login → 401", (await call(wsApi, { action: "ln.load" })).status === 401);
  const empty = await W({ action: "ln.load" });
  check("ln.load on empty storage", empty.status === 200 && Array.isArray(empty.json.data.courses) && empty.json.data.courses.length === 0, empty.json);

  const S1 = await W({ action: "ln.seed" });
  check("seed adds the curriculum", S1.json.added.courses === 5 && S1.json.added.chapters === 14 && S1.json.added.vocab === 39 && S1.json.added.projects === 6 && S1.json.added.stages === 12, S1.json);
  const S2 = await W({ action: "ln.seed" });
  check("seed twice adds nothing", Object.values(S2.json.added).every(n => n === 0), S2.json);

  const D = (await W({ action: "ln.load" })).json.data;
  const c1 = D.courses.find(c => c.id === "c1");
  check("Course 1 keeps DataCamp progress separate (77%, 100/200)", c1.external.progress === 77 && c1.external.score === 100 && c1.external.scoreMax === 200, c1);
  check("no lesson is seeded or completed", D.lessons.length === 0 && D.chapters.every(c => c.status === "not_started"), D.lessons);
  check("project tasks start unchecked", D.projects.every(p => p.tasks.every(t => !t.done)));
  check("bilingual study note on every chapter", D.chapters.every(c => c.study.uz && c.study.en && c.study.code), D.chapters.map(c => c.id));
  check("stages 05–12 are planned", D.stages.filter(s => s.num >= 5).every(s => s.status === "planned"));
  check("settings seeded with a schedule", D.settings.schedule && D.settings.schedule.mon.length === 3 && D.settings.seeded);

  const rev = D.revs.lessons;
  const add = await W({ action: "ln.save", type: "lessons", rev, item: { chapterId: "ch01", title: "My first lesson", videoUrl: "javascript:alert(1)", status: "bogus", workflow: [true, "x", true] } });
  check("save a lesson → validated", add.status === 200 && add.json.item.id && add.json.item.videoUrl === "" && add.json.item.status === "not_started" && add.json.item.workflow.join() === "true,false,true", add.json);
  const stale = await W({ action: "ln.save", type: "lessons", rev, item: { title: "Other tab" } });
  check("stale rev → 409, nothing lost", stale.status === 409, stale);
  const upd = await W({ action: "ln.save", type: "lessons", rev: add.json.rev, item: { id: add.json.item.id, status: "completed", completedAt: "2026-11-27" } });
  check("update keeps other fields", upd.json.item.title === "My first lesson" && upd.json.item.status === "completed" && upd.json.item.createdAt === add.json.item.createdAt, upd.json);
  check("required field enforced", (await W({ action: "ln.save", type: "vocab", item: { uz: "x" } })).status === 400);
  check("unknown type rejected", (await W({ action: "ln.save", type: "users", item: {} })).status === 400);

  const del = await W({ action: "ln.delete", type: "lessons", id: add.json.item.id });
  check("delete a lesson", del.status === 200 && (await W({ action: "ln.load" })).json.data.lessons.length === 0, del.json);

  const set = await W({ action: "ln.settings", settings: { dailyMinutes: 90, studyDays: ["mon"], evil: "x" } });
  check("settings saved and cleaned", set.json.settings.dailyMinutes === 90 && set.json.settings.evil === undefined && set.json.settings.schedule.mon.length === 3, set.json);

  const B = await W({ action: "ln.export" });
  check("export has every type", B.json.backup.app === "MAXS-CODE" && B.json.backup.vocab.length === 39 && !B.json.backup.revs, Object.keys(B.json.backup));
  const I = await W({ action: "ln.import", mode: "merge", data: { vocab: [{ en: "class", uz: "sinf" }, { uz: "no english" }] } });
  check("import merges and skips invalid rows", I.json.report.vocab.added === 1 && I.json.report.vocab.skipped === 1, I.json);
  const R = await W({ action: "ln.import", mode: "replace", data: B.json.backup });
  check("restore a backup (replace)", R.status === 200 && (await W({ action: "ln.load" })).json.data.vocab.length === 39, R.json);

  /* ---------- students (Google / Apple via Supabase Auth; the token check is mocked here) ---------- */
  process.env.SUPABASE_URL = "https://auth.test"; process.env.SUPABASE_PUBLISHABLE_KEY = "pk";   // no secret key → storage stays on the mock
  const UID = "11111111-2222-3333-4444-555555555555", UID2 = "99999999-2222-3333-4444-555555555555";
  const realFetch = global.fetch;
  global.fetch = async (url, o) => {
    if (String(url) === "https://auth.test/auth/v1/user") {
      const t = (o.headers.authorization || "").replace("Bearer ", "");
      if (t === "h.student.sig") return new Response(JSON.stringify({ id: UID, email: "s@example.com", user_metadata: { full_name: "Test Student" }, app_metadata: { provider: "google" } }), { status: 200 });
      if (t === "h.student2.sig") return new Response(JSON.stringify({ id: UID2, email: "t@example.com", user_metadata: {}, app_metadata: { provider: "apple" } }), { status: 200 });
      return new Response("{}", { status: 401 });
    }
    return realFetch(url, o);
  };
  const St = (body, tok) => call(wsApi, body, { authorization: "Bearer " + (tok || "h.student.sig") });
  check("bad student token → 401", (await St({ action: "ln.load" }, "h.forged.sig")).status === 401);
  const me = await St({ action: "ln.me" });
  check("student is recognised", me.status === 200 && me.json.me.role === "student" && me.json.me.name === "Test Student", me.json);
  check("student cannot reach the Workspace / Max's Code admin", (await St({ action: "mc.list", kind: "journal" })).status === 403 && (await St({ action: "clients.list" })).status === 403);
  check("a new student starts empty (not Max's data)", (await St({ action: "ln.load" })).json.data.courses.length === 0);
  await St({ action: "ln.seed" });
  const SD = (await St({ action: "ln.load" })).json.data;
  check("student seed has no DataCamp numbers of Max", SD.courses.length === 5 && SD.courses.every(c => !c.external || c.external.progress === null) && SD.courses.every(c => c.status === "not_started"), SD.courses.map(c => [c.status, c.external]));
  await St({ action: "ln.save", type: "journal", item: { title: "Student note" } });
  check("student data stays in their own space", (await W({ action: "ln.load" })).json.data.journal.every(j => j.title !== "Student note") && (await St({ action: "ln.load" }, "h.student2.sig")).json.data.journal.length === 0);
  check("student files live under ln/students/<uid>/", [...mem.keys()].some(k => k === "ln/students/" + UID + "/journal.json"));
  global.fetch = realFetch;

  /* ---------- curriculum updates reach spaces set up with an older version ---------- */
  const oldNs = "ln/students/" + UID2 + "/";
  mem.set(oldNs + "settings.json", { buf: Buffer.from(JSON.stringify({ seeded: "2026-11-27" })), at: new Date() });
  mem.set(oldNs + "courses.json", { buf: Buffer.from(JSON.stringify({ rev: 3, items: [{ id: "c1", title: "Introduction to Python for Developers", status: "in_progress", external: { progress: 40 } }] })), at: new Date() });
  const UP = (await call(wsApi, { action: "ln.load" }, { authorization: "Bearer h.student2.sig" }));
  check("older space receives the new course on its next visit", UP.json && UP.json.data.courses.some(c => c.id === "c5") && UP.json.data.chapters.some(c => c.id === "ch14") && UP.json.data.settings.seeded === require(ROOT + "api/_lib/learn-seed.js").VERSION, UP.json && UP.json.data.courses.map(c => c.id));
  check("…without overwriting what the student already had", UP.json.data.courses.find(c => c.id === "c1").status === "in_progress" && UP.json.data.courses.find(c => c.id === "c1").external.progress === 40);

  /* ---------- Telegram login (signature computed exactly as Telegram does) ---------- */
  const crypto = require("crypto");
  process.env.TELEGRAM_LOGIN_BOT = "maxscode_login_bot"; process.env.TELEGRAM_LOGIN_BOT_TOKEN = "123456:TEST-token";
  const signTg = d => { const c = Object.keys(d).sort().map(k => k + "=" + d[k]).join("\n"); return Object.assign({}, d, { hash: crypto.createHmac("sha256", crypto.createHash("sha256").update(process.env.TELEGRAM_LOGIN_BOT_TOKEN).digest()).update(c).digest("hex") }); };
  const tgUser = { id: 777001, first_name: "Aziz", username: "aziz_dev", auth_date: Math.floor(Date.now() / 1000) };
  const TL = await call(login, { provider: "telegram", auth: signTg(tgUser) });
  check("Telegram login → 30-day student session", TL.status === 200 && /^st\./.test(TL.json.token) && TL.json.me.provider === "telegram" && TL.json.exp > Date.now() + 29 * 86400e3, TL.json);
  check("forged Telegram data → 401", (await call(login, { provider: "telegram", auth: Object.assign(signTg(tgUser), { id: 777002 }) })).status === 401);
  check("Telegram login older than a day → 401", (await call(login, { provider: "telegram", auth: signTg(Object.assign({}, tgUser, { auth_date: Math.floor(Date.now() / 1000) - 90000 })) })).status === 401);
  const TS = b => call(wsApi, b, { authorization: "Bearer " + TL.json.token });
  const tme = await TS({ action: "ln.me" });
  check("Telegram student is recognised", tme.status === 200 && tme.json.me.role === "student" && tme.json.me.name === "Aziz" && tme.json.me.email === "@aziz_dev", tme.json);
  check("Telegram student token is not an admin token", (await TS({ action: "clients.list" })).status === 403 && (await call(require(ROOT + "api/admin.js"), { action: "status" }, { authorization: "Bearer " + TL.json.token })).status === 401);
  await TS({ action: "ln.save", type: "journal", item: { title: "Telegram note" } });
  check("same Telegram account → same private space", (await TS({ action: "ln.load" })).json.data.journal.some(j => j.title === "Telegram note") && (await call(login, { provider: "telegram", auth: signTg(tgUser) })).json.token !== TL.json.token);
  const tampered = TL.json.token.replace(/\.([^.]+)\./, (m, p) => "." + Buffer.from(JSON.stringify(Object.assign(JSON.parse(Buffer.from(p, "base64").toString()), { uid: UID }))).toString("base64").replace(/=+$/, "") + ".");
  check("edited student token (other uid) → 401", (await call(wsApi, { action: "ln.load" }, { authorization: "Bearer " + tampered })).status === 401);
  // My profile: saved in the student's own settings, every field cleaned
  const PF = await TS({ action: "ln.settings", settings: { profile: { name: "  Aziza  ", headline: "Learning Python", level: "advanced", color: "violet", github: "@aziza-dev!", telegram: "@aziza_t", website: "javascript:alert(1)", bio: "Hi", evil: "<x>" } } });
  const pf = PF.json && PF.json.settings && PF.json.settings.profile;
  check("profile saves for a student", PF.status === 200 && pf.name === "Aziza" && pf.headline === "Learning Python" && pf.level === "advanced" && pf.color === "violet" && pf.bio === "Hi", PF.json);
  check("profile cleans handles, drops unsafe links and unknown fields", pf && pf.github === "aziza-dev" && pf.telegram === "aziza_t" && pf.website === "" && !("evil" in pf), pf);
  check("profile: unknown level/colour fall back", (await TS({ action: "ln.settings", settings: { profile: { name: "A", level: "god", color: "neon" } } })).json.settings.profile.level === "beginner");
  check("profile stays when other settings change", (await TS({ action: "ln.settings", settings: { dailyMinutes: 45 } })).json.settings.profile.name === "A");
  check("profile is private to that student", !((await W({ action: "ln.load" })).json.data.settings.profile || {}).name);
  const signed = signTg(tgUser);
  delete process.env.TELEGRAM_LOGIN_BOT_TOKEN;
  check("Telegram login switched off without a bot → 503", (await call(login, { provider: "telegram", auth: signed })).status === 503);

  // the public demo account: shown on the sign-in card, read-only, never an admin
  check("demo: wrong password → 401", (await call(login, { provider: "demo", login: "demo", password: "nope" })).status === 401);
  check("demo password is not the admin password", (await call(login, { password: "demo2026" })).status === 401);
  const DL = await call(login, { provider: "demo", login: "Demo", password: "demo2026" });
  check("demo login → a read-only student session", DL.status === 200 && DL.json.token.startsWith("st.") && DL.json.me.demo === true && DL.json.me.role === "student", DL.json);
  const DS = b => call(wsApi, b, { authorization: "Bearer " + DL.json.token });
  const DD = await DS({ action: "ln.load" });
  check("demo space starts with the student curriculum", DD.status === 200 && DD.json.data.courses.length === 5 && DD.json.data.chapters.length === 14 && DD.json.data.courses.every(c => c.status === "not_started"), DD.json);
  check("demo: ln.me says demo", (await DS({ action: "ln.me" })).json.me.demo === true);
  for (const a of [{ action: "ln.save", type: "journal", item: { title: "spam" } }, { action: "ln.delete", type: "courses", id: "c1" }, { action: "ln.settings", settings: { goal: 1 } }, { action: "ln.seed" }, { action: "ln.import", data: { journal: [{ title: "x" }] } }])
    check("demo cannot " + a.action, (await DS(a)).status === 403);
  check("demo nothing stored by visitors", (await DS({ action: "ln.load" })).json.data.journal.length === 0);
  check("demo token cannot reach admin actions", (await DS({ action: "startups.list" })).status === 403);
  const forged = DL.json.token.replace(/\.([^.]+)\./, (m, p) => "." + Buffer.from(JSON.stringify(Object.assign(JSON.parse(Buffer.from(p, "base64").toString()), { d: 0 }))).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") + ".");
  check("edited demo token (demo flag removed) → 401", (await call(wsApi, { action: "ln.save", type: "journal", item: { title: "x" } }, { authorization: "Bearer " + forged })).status === 401);

  const fails = results.filter(r => r.startsWith("FAIL"));
  results.forEach(r => console.log(r));
  console.log("\n" + (fails.length ? fails.length + " FAILED" : "ALL " + results.length + " LEARNING APP TESTS PASSED"));
  process.exit(fails.length ? 1 : 0);
})();
