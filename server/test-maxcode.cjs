// Max’s Code end-to-end: owner-only admin actions (api/workspace.js → mc.*), public reads, draft protection, SEO page
// meta and sitemap (api/content.js → api/_lib/maxcode-page.js), honest roadmap rules and the optional Telegram post.
// In-memory @vercel/blob replacement, the same as server/test-certs.cjs.  Run: node server/test-maxcode.cjs
const path = require("path"), fs = require("fs");
const ROOT = path.join(__dirname, "..") + "/";
const API = ROOT + "api/";

const mem = new Map();
let clock = Date.now();
const mock = {
  async put(pathname, data, o) {
    if (mem.has(pathname) && !o.allowOverwrite) throw new Error("This blob already exists");
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(typeof data === "string" ? data : data);
    mem.set(pathname, { buf, contentType: o.contentType, uploadedAt: new Date(clock += 1000) });
    return { pathname, url: "https://blob.test/" + pathname };
  },
  async list({ prefix = "", limit = 1000 } = {}) {
    const blobs = [...mem.entries()].filter(([k]) => k.startsWith(prefix)).map(([k, v]) => ({ pathname: k, url: "https://blob.test/" + k, size: v.buf.length, uploadedAt: v.uploadedAt }));
    return { blobs: blobs.slice(0, limit), hasMore: false };
  },
  async get(pathname) { const v = mem.get(pathname); if (!v) return null; return { statusCode: 200, stream: new Response(v.buf).body, blob: { contentType: v.contentType, size: v.buf.length } }; },
  async del(p) { (Array.isArray(p) ? p : [p]).forEach(k => mem.delete(k)); },
  async head() {}
};
require.cache[require.resolve(ROOT + "node_modules/@vercel/blob")] = { exports: mock, loaded: true, id: "mock" };
const STATIC = fs.readFileSync(ROOT + "maxcode.html", "utf8");
global.fetch = async u => String(u).endsWith("/maxcode.html") ? { ok: true, status: 200, text: async () => STATIC } : { ok: false, status: 404, text: async () => "" };

function call(fn, { method = "POST", body = {}, headers = {}, query = {} } = {}) {
  return new Promise(resolve => {
    const chunks = [];
    const res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, write(c) { chunks.push(Buffer.from(c)); return true; }, on() {}, once() {}, emit() {},
      end(b) { if (b) chunks.push(Buffer.from(b)); const buf = Buffer.concat(chunks); let j; try { j = JSON.parse(buf.toString()); } catch (e) {} resolve({ status: this.statusCode, buf, json: j, headers: this.headers }); } };
    Promise.resolve(fn({ method, body, headers: Object.assign({ host: "uzleeder.uz", "x-forwarded-proto": "https" }, headers), query }, res)).catch(e => resolve({ status: "THREW", buf: Buffer.from(String(e.stack)) }));
  });
}
const results = [];
const check = (name, ok, got) => results.push((ok ? "PASS " : "FAIL ") + name + (ok ? "" : "  → got: " + String(JSON.stringify(got)).slice(0, 300)));

(async () => {
  Object.assign(process.env, { ADMIN_PASSWORD: "pw", ADMIN_SECRET: "0123456789abcdef0123456789abcdef", BLOB_READ_WRITE_TOKEN: "test", SITE_URL: "https://uzleeder.uz" });
  delete process.env.TELEGRAM_PUBLISH_BOT_TOKEN; delete process.env.TELEGRAM_BOT_TOKEN;
  const auth = require(API + "_lib/auth.js");
  const login = require(API + "login.js"), wsApi = require(API + "workspace.js"), content = require(API + "content.js");
  const mc = require(API + "_lib/maxcode.js");
  const L = await call(login, { body: { password: "pw" } });
  const H = { authorization: "Bearer " + L.json.token };
  const exp = Date.now() + 3600e3, tok = role => ({ authorization: "Bearer " + auth.sign({ role, exp, v: 0 }) });
  const W = (action, body = {}, headers = H) => call(wsApi, { headers, body: Object.assign({ action }, body) });
  const PUB = query => call(content, { method: "GET", query });

  /* ---------- authorization ---------- */
  check("no token → 401", (await W("mc.overview", {}, {})).status === 401);
  for (const role of ["editor", "reviewer", "auditor"]) check(role + " cannot use Max’s Code admin (owner only)", (await W("mc.save", { kind: "journal", title: { en: "x" } }, tok(role))).status === 403);
  check("owner sees meta", (await W("mc.meta")).json.languages.includes("python"));

  /* ---------- journal: validation, slugs, drafts ---------- */
  check("title required", (await W("mc.save", { kind: "journal", title: {} })).status === 400);
  check("unknown kind refused", (await W("mc.save", { kind: "posts", title: { en: "x" } })).status === 400);
  const j1 = (await W("mc.save", { kind: "journal", title: { en: "Day 1: Variables in Python", uz: "1-kun: Pythonda o‘zgaruvchilar" }, summary: { en: "First steps." }, content: { en: "## What I Learned\n\n```python\nx = 1\n```" },
    tags: "python, Basics, python", coverImage: "javascript:alert(1)", video: "https://evil.example/x", category: "Python", programmingLanguage: "python", learningStage: "fundamentals" })).json.item;
  check("new entry is a draft with a slug from the title", j1 && j1.status === "draft" && j1.slug === "day-1-variables-in-python", j1);
  check("tags are de-duplicated and lower-cased", j1.tags.join() === "python,basics", j1.tags);
  check("unsafe cover image and non-video links are dropped", j1.coverImage === "" && j1.video === "", [j1.coverImage, j1.video]);
  check("duplicate address refused (409)", (await W("mc.save", { kind: "journal", title: { en: "Other" }, slug: "day-1-variables-in-python" })).status === 409);
  check("bad address refused", (await W("mc.save", { kind: "journal", title: { en: "Other" }, slug: "Bad Slug!" })).status === 400);
  const stale = await W("mc.save", { kind: "journal", id: j1.id, rev: 99, title: { en: "x" } });
  check("stale edit refused (409)", stale.status === 409);

  let idx = (await PUB({ mc: "index" })).json;
  check("draft is not in the public index", idx.ok && idx.journal.length === 0 && idx.stats.posts === 0, idx);
  check("draft detail answers 404 publicly", (await PUB({ mc: "journal", slug: j1.slug })).status === 404);
  check("preview needs an admin token", (await PUB({ mc: "preview", kind: "journal", id: j1.id })).status === 401);
  const pv = await call(content, { method: "GET", query: { mc: "preview", kind: "journal", id: j1.id }, headers: H });
  check("owner preview shows the draft", pv.status === 200 && pv.json.item.status === "draft");

  check("publish needs summary + content", (await W("mc.publish", { kind: "journal", id: (await W("mc.save", { kind: "journal", title: { en: "Empty" } })).json.item.id })).status === 400);
  const pub1 = (await W("mc.publish", { kind: "journal", id: j1.id })).json.item;
  check("publish sets publishedAt", pub1.status === "published" && !!pub1.publishedAt);
  idx = (await PUB({ mc: "index" })).json;
  check("published entry is listed without its body", idx.journal.length === 1 && idx.journal[0].content === undefined && idx.journal[0].readingTime >= 1);
  check("internal fields are not public", !("createdBy" in idx.journal[0]) && !("rev" in idx.journal[0]) && !("telegram" in idx.journal[0]));
  const det = (await PUB({ mc: "journal", slug: j1.slug })).json;
  check("public detail has the content", det.ok && /What I Learned/.test(det.item.content.en));
  await W("mc.unpublish", { kind: "journal", id: j1.id });
  check("unpublished entry disappears", (await PUB({ mc: "journal", slug: j1.slug })).status === 404);
  const rep = (await W("mc.publish", { kind: "journal", id: j1.id })).json.item;
  check("first publication date is kept on re-publish", rep.publishedAt === pub1.publishedAt);

  /* ---------- projects, roadmap, snippets ---------- */
  const p1 = (await W("mc.save", { kind: "project", title: { en: "Python Calculator" }, description: { en: "A CLI calculator." }, technologyStack: "Python", stage: "released",
    githubUrl: "https://github.com/uzleeder/calc", demoUrl: "http://insecure.example" })).json.item;
  check("project keeps GitHub link, drops non-https demo", p1.githubUrl === "https://github.com/uzleeder/calc" && p1.demoUrl === "", p1);
  check("unknown project stage falls back to Idea", (await W("mc.save", { kind: "project", title: { en: "X" }, stage: "unicorn" })).json.item.stage === "idea");
  await W("mc.publish", { kind: "project", id: p1.id });
  await W("mc.save", { kind: "journal", id: j1.id, rev: rep.rev, title: rep.title, summary: rep.summary, content: rep.content, projectIds: [p1.id] });
  const withProj = (await PUB({ mc: "journal", slug: j1.slug })).json.item;
  check("journal shows its related project", withProj.projects.length === 1 && withProj.projects[0].slug === p1.slug);

  const m1 = (await W("mc.save", { kind: "milestone", title: { en: "Python Fundamentals" }, learningStatus: "learning", startDate: "2026-10-25", completionDate: "2026-11-01" })).json.item;
  check("no completion date unless completed (honest timeline)", m1.completionDate === "", m1);
  check("completion before start refused", (await W("mc.save", { kind: "milestone", title: { en: "X" }, learningStatus: "completed", startDate: "2026-11-02", completionDate: "2026-11-01" })).status === 400);
  await W("mc.publish", { kind: "milestone", id: m1.id });

  check("snippet needs code", (await W("mc.save", { kind: "snippet", title: { en: "Empty" }, code: "  " })).status === 400);
  const s1 = (await W("mc.save", { kind: "snippet", title: { en: "Read a JSON file" }, language: "python", code: "import json\nwith open('a.json') as f:\n    data = json.load(f)\n", explanation: { en: "Opens and parses." }, articleIds: [j1.id] })).json.item;
  await W("mc.publish", { kind: "snippet", id: s1.id });
  idx = (await PUB({ mc: "index" })).json;
  check("stats are counted from real published records", idx.stats.posts === 1 && idx.stats.projects === 1 && idx.stats.milestones === 1 && idx.stats.completed === 0 && idx.stats.snippets === 1, idx.stats);
  check("snippet detail links its article", (await PUB({ mc: "snippet", slug: s1.slug })).json.item.journal[0].slug === j1.slug);

  /* ---------- settings ---------- */
  const st = (await W("mc.saveSettings", { description: { en: "Learning in public." }, links: [{ label: "GitHub", url: "https://github.com/uzleeder" }, { label: "Bad", url: "javascript:alert(1)" }],
    telegramChannel: "https://t.me/uzleeder_code", telegramChatId: "@uzleeder_code" })).json.settings;
  check("settings keep https links only", st.links.length === 1 && st.links[0].label === "GitHub", st.links);
  check("public settings never expose the Telegram chat id", !("telegramChatId" in (await PUB({ mc: "index" })).json.settings));

  /* ---------- SEO: page meta, sitemap ---------- */
  const page = (await PUB({ mcpage: "journal/" + j1.slug })).buf.toString();
  check("article page has its own title and canonical", page.includes("<title>UzLeeder — Day 1: Variables in Python</title>") && page.includes('<link rel="canonical" href="https://uzleeder.uz/maxcode/journal/' + j1.slug + '"'));
  check("article page carries BlogPosting JSON-LD", /"@type":"BlogPosting"/.test(page));
  const draft2 = (await W("mc.save", { kind: "journal", title: { en: "Secret draft" }, summary: { en: "s" }, content: { en: "c" } })).json.item;
  const dp = (await PUB({ mcpage: "journal/" + draft2.slug })).buf.toString();
  check("draft page is noindex and does not leak the title", /content="noindex, follow"/.test(dp) && !dp.includes("Secret draft"));
  const home = (await PUB({ mcpage: "" })).buf.toString();
  check("home page canonical is uzleeder.uz/maxcode", home.includes('<link rel="canonical" href="https://uzleeder.uz/maxcode"'));
  const sm = (await PUB({ mcsitemap: "1" })).buf.toString();
  check("sitemap lists published pages only", sm.includes("https://code.uzleeder.uz/journal/" + j1.slug) && sm.includes("https://code.uzleeder.uz/projects/" + p1.slug) && !sm.includes(draft2.slug));

  /* ---------- Telegram: explicit, recorded, no duplicates ---------- */
  check("Telegram refused while the bot is not configured", /not configured/.test((await W("mc.telegram", { id: j1.id, confirm: true, text: "New post" })).json.error || ""));
  let sent = 0;
  const tgStub = { configured: () => true, sendPost: async () => { sent++; return { ok: true, result: { message_id: 42 } }; } };
  check("explicit confirmation required", await mc.telegram(j1.id, { text: "x" }, "Max", tgStub).then(() => false, e => /Confirm/.test(e.message)));
  const t1 = await mc.telegram(j1.id, { confirm: true, text: "New post: variables" }, "Max", tgStub);
  check("Telegram result is recorded", t1.telegram.status === "sent" && t1.telegram.messageId === 42 && sent === 1);
  check("second post is blocked (no duplicates)", await mc.telegram(j1.id, { confirm: true, text: "again" }, "Max", tgStub).then(() => false, e => e.status === 409) && sent === 1);
  const failStub = { configured: () => true, sendPost: async () => ({ ok: false, error: "chat not found" }) };
  const t2 = await mc.telegram(j1.id, { confirm: true, text: "again", resend: true }, "Max", failStub);
  check("a failed post is recorded as failed, not sent", t2.telegram.status === "failed" && /chat not found/.test(t2.telegram.error));
  check("draft entries cannot go to Telegram", await mc.telegram(draft2.id, { confirm: true, text: "x" }, "Max", tgStub).then(() => false, e => /Publish/.test(e.message)));

  /* ---------- delete ---------- */
  check("delete needs typed confirmation", (await W("mc.delete", { kind: "journal", id: draft2.id, confirm: "yes" })).status === 400);
  check("delete with DELETE works", (await W("mc.delete", { kind: "journal", id: draft2.id, confirm: "DELETE" })).status === 200);
  const ov = (await W("mc.overview")).json.overview;
  check("overview counts are real", ov.journal.total === 2 && ov.journal.published === 1 && ov.projects.published === 1 && ov.activity.length > 0, ov);

  /* ---------- 2.0: YouTube videos (public feed + oEmbed, stubbed here — no network) ---------- */
  const CH = "UC" + "a".repeat(22), PRIV = "PrivVideo01", A1 = "AAAAAAAAAA1", A2 = "BBBBBBBBBB2", OLD = "OldVideo_01";
  const gone = new Set([PRIV]);
  const feed = ids => '<?xml version="1.0"?><feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:media="http://search.yahoo.com/mrss/">' + ids.map(id =>
    "<entry><yt:videoId>" + id + "</yt:videoId><title>Python loops &amp; lists " + id + "</title><published>2026-11-0" + (id === A1 ? 1 : 2) + "T10:00:00+00:00</published>" +
    '<media:group><media:title>t</media:title><media:thumbnail url="https://i1.ytimg.com/vi/' + id + '/hqdefault.jpg" width="480" height="360"/><media:description>Lesson about loops.</media:description></media:group></entry>').join("") + "</feed>";
  let feedIds = [A1, A2], feedStatus = 200, ytCalls = 0;
  global.fetch = async u => {
    u = String(u);
    if (u.endsWith("/maxcode.html")) return { ok: true, status: 200, text: async () => STATIC };
    if (u.startsWith("https://www.youtube.com/feeds/videos.xml?channel_id=" + CH)) { ytCalls++; return { ok: feedStatus === 200, status: feedStatus, text: async () => feed(feedIds) }; }
    if (u.startsWith("https://www.youtube.com/oembed")) { const id = /v%3D([\w-]{11})/.exec(u)[1]; return gone.has(id) ? { ok: false, status: 401, json: async () => ({}) } : { ok: true, status: 200, json: async () => ({ title: "Manual " + id, thumbnail_url: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" }) }; }
    return { ok: false, status: 404, text: async () => "" };
  };
  check("sync needs a channel id first", /channel id/.test((await W("mc.videoSync")).json.error || ""));
  check("a bad channel id is refused", (await W("mc.saveSettings", { youtubeChannelId: "not-a-channel" })).status === 400);
  await W("mc.saveSettings", { youtubeChannelId: CH, youtubeChannelUrl: "https://www.youtube.com/@maxscode", videoPolicy: "review", videoLanguage: "uz" });
  check("videos cannot be invented through mc.save", (await W("mc.save", { kind: "video", title: { en: "Fake" } })).status === 400);
  check("a private or deleted video link is refused", (await W("mc.videoAdd", { url: "https://youtu.be/" + PRIV })).status === 400);
  check("a non-YouTube link is refused", (await W("mc.videoAdd", { url: "https://vimeo.com/123" })).status === 400);
  const vOld = (await W("mc.videoAdd", { url: "https://www.youtube.com/watch?v=" + OLD })).json.item;
  check("a pasted link becomes a private draft", vOld && vOld.status === "draft" && vOld.youtubeId === OLD && vOld.source === "manual", vOld);
  check("the same video cannot be added twice (409)", (await W("mc.videoAdd", { url: "https://youtu.be/" + OLD })).status === 409);
  let sync = (await W("mc.videoSync")).json.log;
  check("review policy: synced videos arrive as drafts", sync.ok && sync.found === 2 && sync.added === 2 && sync.published === 0, sync);
  check("synced drafts are not public", (await PUB({ mc: "index" })).json.videos.length === 0);
  sync = (await W("mc.videoSync")).json.log;
  check("a second sync creates no duplicates", sync.added === 0 && (await mc.all("video")).length === 3, sync);
  const racing = await Promise.all([mc.syncYouTube("a"), mc.syncYouTube("b")].map(p => p.then(l => l.added)));
  check("two syncs at the same time still make no duplicates", racing[0] + racing[1] === 0 && (await mc.all("video")).length === 3, racing);
  const vA1 = (await mc.all("video")).find(v => v.youtubeId === A1);
  check("feed text is decoded and stored in the chosen language", vA1.title.uz === "Python loops & lists " + A1 && vA1.description.uz === "Lesson about loops.", vA1.title);
  await W("mc.save", { kind: "video", id: vA1.id, title: { en: "Loops in Python" }, description: { en: "Edited by hand." }, tags: "python, loops", rel: ["milestone:" + m1.id, "snippet:" + s1.id, "draft:nope"] });
  await mc.syncYouTube("Max");
  const vA1b = await mc.getRec("video", vA1.id);
  check("after an edit, the sync no longer overwrites the title", vA1b.title.en === "Loops in Python" && !vA1b.title.uz && vA1b.edited === true, vA1b.title);
  check("rel keeps only well-formed links", vA1b.rel.join() === "milestone:" + m1.id + ",snippet:" + s1.id, vA1b.rel);
  await W("mc.publish", { kind: "video", id: vA1.id });
  idx = (await PUB({ mc: "index" })).json;
  check("a published video is listed with real stats", idx.videos.length === 1 && idx.stats.videos === 1 && !("source" in idx.videos[0]) && !("edited" in idx.videos[0]), idx.stats);
  const vDet = (await PUB({ mc: "video", slug: vA1b.slug })).json.item;
  check("video detail shows its connections", vDet.related.snippet[0].slug === s1.slug && vDet.related.milestone[0].id === m1.id, vDet.related);
  const sDet = (await PUB({ mc: "snippet", slug: s1.slug })).json.item;
  check("connections show on both sides (snippet → video)", (sDet.related.video || [])[0] && sDet.related.video[0].id === vA1.id, sDet.related);
  // the video disappears from YouTube → hidden from the site without deleting anything
  gone.add(A1); feedIds = [A2];
  sync = await mc.syncYouTube("cron");
  check("a removed video is detected and hidden", sync.unavailable >= 1 && (await PUB({ mc: "video", slug: vA1b.slug })).status === 404 && (await mc.getRec("video", vA1.id)).status === "published");
  check("an unavailable video cannot be published", (await W("mc.unpublish", { kind: "video", id: vA1.id })).status === 200 && (await W("mc.publish", { kind: "video", id: vA1.id })).status === 400);
  gone.delete(A1); feedIds = [A1, A2];
  await mc.syncYouTube("Max");
  check("the video comes back when YouTube shows it again", (await mc.getRec("video", vA1.id)).availability === "available");
  feedStatus = 500;
  const bad = await W("mc.videoSync");
  check("a failed sync is reported, not claimed as success", bad.status === 502 && !(await mc.syncLog()).ok && /500/.test((await mc.syncLog()).error), bad.json);
  feedStatus = 200;
  await W("mc.saveSettings", { youtubeChannelId: CH, videoPolicy: "auto" });
  feedIds = [A1, A2, "CCCCCCCCCC3"];
  sync = await mc.syncYouTube("cron");
  check("auto policy publishes only the new public video", sync.added === 1 && sync.published === 1 && (await mc.all("video")).find(v => v.youtubeId === "CCCCCCCCCC3").status === "published", sync);
  const dj = (await W("mc.videoDraft", { id: vA1.id })).json.item;
  check("“Write article” makes a journal draft with headings only, linked to the video", dj.status === "draft" && /## Lesson Introduction/.test(dj.content.en) && dj.rel[0] === "video:" + vA1.id && dj.video.includes(A1), dj);

  /* ---------- 2.0: roadmap stages, project timeline, tested snippets, review suggestions ---------- */
  const m2 = (await W("mc.save", { kind: "milestone", title: { en: "Loops" }, learningStatus: "practicing", stage: 1, articleIds: [j1.id], rel: ["video:" + vA1.id] })).json.item;
  check("milestone keeps its roadmap stage", m2.stage === 1 && (await W("mc.save", { kind: "milestone", title: { en: "X" }, stage: 9 })).json.item.stage === 0);
  await W("mc.publish", { kind: "video", id: vA1.id });
  const ov2 = (await W("mc.overview")).json.overview;
  check("review suggestion: a milestone with 2+ published lessons/videos (status unchanged)", ov2.review.some(x => x.id === m2.id && x.linked === 2) && (await mc.getRec("milestone", m2.id)).learningStatus === "practicing", ov2.review);
  const p2 = (await W("mc.save", { kind: "project", title: { en: "Timeline" }, description: { en: "d" }, stage: "testing",
    timeline: [{ date: "2026-11-02", title: { en: "First prototype" } }, { date: "2026-10-30", title: { en: "Idea" } }, { date: "", title: { en: "No date" } }] })).json.item;
  check("project timeline keeps dated steps only, oldest first; new stages accepted", p2.stage === "testing" && p2.timeline.length === 2 && p2.timeline[0].title.en === "Idea", p2.timeline);
  const s2 = (await W("mc.save", { kind: "snippet", title: { en: "Tested" }, code: "print(1)", tested: true, testedNote: "Python 3.12", repoUrl: "https://evil.example/x" })).json.item;
  check("snippet: tested flag kept, non-GitHub repo link dropped", s2.tested === true && s2.testedNote === "Python 3.12" && s2.repoUrl === "", s2);

  /* ---------- 2.0: topics, video SEO, sitemap, cron ---------- */
  const vp = (await PUB({ mcpage: "videos/" + vA1b.slug })).buf.toString();
  check("video page carries VideoObject JSON-LD and its own canonical", /"@type":"VideoObject"/.test(vp) && vp.includes('href="https://uzleeder.uz/maxcode/videos/' + vA1b.slug + '"'));
  const tp = (await PUB({ mcpage: "topics/loops" })).buf.toString(), tn = (await PUB({ mcpage: "topics/nothing-here" })).buf.toString();
  check("a topic page with content is indexable; an empty one is noindex", !/noindex/.test(tp) && /#loops/.test(tp) && /noindex/.test(tn));
  const sm2 = (await PUB({ mcsitemap: "1" })).buf.toString();
  check("sitemap lists videos and topics", sm2.includes("https://code.uzleeder.uz/videos/" + vA1b.slug) && sm2.includes("https://code.uzleeder.uz/topics/loops"));
  delete process.env.CRON_SECRET;
  check("cron sync is closed without CRON_SECRET", (await PUB({ mcsync: "1" })).status === 401);
  process.env.CRON_SECRET = "cron-secret-0123456789";
  check("cron sync refuses a wrong secret", (await call(content, { method: "GET", query: { mcsync: "1" }, headers: { authorization: "Bearer wrong-secret-0123456789" } })).status === 401);
  const cr = await call(content, { method: "GET", query: { mcsync: "1" }, headers: { authorization: "Bearer cron-secret-0123456789" } });
  check("cron sync runs with the secret", cr.status === 200 && cr.json.log.ok && cr.json.log.by === "cron", cr.json);
  check("editors cannot sync or add videos", (await W("mc.videoSync", {}, tok("editor"))).status === 403 && (await W("mc.videoAdd", { url: "https://youtu.be/" + A1 }, tok("editor"))).status === 403);

  results.forEach(r => console.log(r));
  const fails = results.filter(r => r.startsWith("FAIL")).length;
  console.log("\n" + (fails ? fails + " FAILED" : "ALL " + results.length + " MAX’S CODE TESTS PASSED"));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
