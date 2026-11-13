// Max’s Code — the founder’s public coding journal inside uzleeder.uz (/maxcode). One data layer for the Control
// Center (api/workspace.js → mc.* actions, owner only) and the public pages (api/content.js → ?mc=…, published only).
//
//   ws/mcjournal/<id>.json      journal entries      ws/mcprojects/<id>.json    projects
//   ws/mcmilestones/<id>.json   roadmap milestones   ws/mcsnippets/<id>.json    code snippets
//   ws/mcvideos/<id>.json       YouTube videos (embedded, never re-hosted; one record per YouTube id)
//   ws/config/maxcode.json      settings (description, highlights, links, Telegram + YouTube channel, default SEO)
//   ws/config/maxcode-sync.json the last YouTube sync result (what it found, added, updated, or why it failed)
//
// Connections: every record may carry rel: ["video:<id>", "journal:<id>", …]. A connection made on either side shows on
// both public pages, so one link in the admin is enough. Older fields (projectIds, articleIds) keep working.
//
// Every record: { id, kind, status: "draft" | "published", publishedAt, createdAt, updatedAt, createdBy, updatedBy, … }.
// Drafts never leave the server through the public API. Text fields that a reader sees are { uz, en } — either language
// may be empty; nothing is translated automatically. Markdown is stored as written and rendered (escaped) in the browser.
// Nothing here invents progress: counts and dates come only from saved records.
const ws = require("./ws");

class Bad extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }
const need = (c, msg, status) => { if (!c) throw new Bad(msg, status); };
const str = (v, max) => typeof v === "string" ? v.trim().slice(0, max) : "";
const LANGS = ["uz", "en"];
const loc = (v, max) => { const o = {}; if (v && typeof v === "object") LANGS.forEach(l => { const s = str(v[l], max); if (s) o[l] = s; }); else if (typeof v === "string" && v.trim()) o.en = str(v, max); return o; };
const hasText = o => !!(o && (o.uz || o.en));
const pick = (v, list, d) => list.includes(v) ? v : d;
const list = (v, maxItems, maxLen) => (Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : []).map(x => str(String(x == null ? "" : x), maxLen)).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).slice(0, maxItems);
const date = v => /^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v : "";
const SLUG = /^[a-z0-9][a-z0-9-]{0,78}[a-z0-9]$|^[a-z0-9]$/;
const slugify = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[ʻʼ'’`]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
// links: https only, or a file on this site / its media store
const url = v => { const s = str(v, 400); return /^https:\/\/[^\s"'<>]+$/i.test(s) || /^\/(api\/media\/[\w.-]+|[\w./-]+\.(png|jpe?g|webp|gif|avif|svg|mp4|webm))$/i.test(s) ? s : ""; };
const image = v => { const s = url(v); return /^https:\/\//i.test(s) || /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(s) || /^\/api\/media\//.test(s) ? s : ""; };
// video: a YouTube / Vimeo link or an uploaded file
const video = v => { const s = url(v); return /^https:\/\/(www\.)?(youtube\.com\/watch\?v=[\w-]{6,}|youtu\.be\/[\w-]{6,}|youtube\.com\/shorts\/[\w-]{6,}|vimeo\.com\/\d+)/i.test(s) || /\.(mp4|webm)$/i.test(s) || /^\/api\/media\//.test(s) ? s : ""; };

const LANGUAGES = ["python", "javascript", "typescript", "html", "css", "sql", "json", "bash", "other"];
// project lifecycle, in order; "idea" keeps its stored key and reads as Concept
const STAGES = ["idea", "experiment", "prototype", "development", "testing", "released", "maintenance", "archived"];
const STAGE_LABEL = { idea: "Concept", experiment: "Experiment", prototype: "Prototype", development: "In Development", testing: "Testing", released: "Released", maintenance: "Maintenance", archived: "Archived" };
const LEARN = ["not_started", "learning", "practicing", "completed"];
const LEARN_LABEL = { not_started: "Not Started", learning: "Learning", practicing: "Practicing", completed: "Completed" };
const LEVELS = ["fundamentals", "intermediate", "advanced", "project"];
// suggested journal sections — a starting template the editor can change or delete, never enforced
const TEMPLATE = ["What I Learned", "What I Built", "Challenges", "My Approach", "Code", "Results", "What's Next"];
// companion article for a video lesson — headings only; the text is written (and checked) by Max
const VIDEO_TEMPLATE = ["Lesson Introduction", "Concept Explanation", "Practical Implementation", "Challenges and Solutions", "Key Takeaways", "Source Code", "Next Learning Step"];
const ROADMAP_TOPICS = ["Python Fundamentals", "Python Data Structures", "Control Flow", "Functions and Modules", "APIs", "Backend Development", "AI Engineering", "LLM Applications", "RAG Systems", "AI Agents", "Production AI Development"];
// the five learning stages — suggested structure, not qualifications; a milestone's status is always set by hand
const ROADMAP_STAGES = [
  { id: 1, en: "Programming Foundations", uz: "Dasturlash asoslari" },
  { id: 2, en: "Software Development", uz: "Dasturiy ta’minot ishlab chiqish" },
  { id: 3, en: "AI Engineering", uz: "AI muhandisligi" },
  { id: 4, en: "Advanced AI Systems", uz: "Murakkab AI tizimlar" },
  { id: 5, en: "Future Intelligence Exploration", uz: "Kelajak intellektini o‘rganish" }
];
// suggested journal categories (free text is still allowed). Research notes are learning notes, not original research.
const CATEGORIES = ["Python Journey", "Programming Fundamentals", "Software Engineering", "AI Engineering", "LLM Applications", "RAG Systems", "AI Agents",
  "APIs and Backend Development", "Development Experiments", "Debugging and Lessons Learned", "Future Technologies", "Advanced AI Research Notes (learning notes)"];

const KINDS = {
  journal: { col: "mcjournal", slugged: true, titleMax: 160 },
  project: { col: "mcprojects", slugged: true, titleMax: 120 },
  milestone: { col: "mcmilestones", slugged: false, titleMax: 120 },
  snippet: { col: "mcsnippets", slugged: true, titleMax: 140 },
  video: { col: "mcvideos", slugged: true, titleMax: 160 }
};
const SEC = { journal: "journal", project: "projects", snippet: "snippets", video: "videos" };
const YT_ID = /^[\w-]{11}$/;
const ytIdOf = u => { const m = /(?:youtube\.com\/watch\?(?:[^#\s]*&)?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/live\/|youtube-nocookie\.com\/embed\/|youtube\.com\/embed\/)([\w-]{11})/i.exec(String(u || "")); return m ? m[1] : ""; };
const REL = /^(journal|project|milestone|snippet|video):[a-z0-9_-]{4,40}$/i;
const rels = v => list(v, 40, 60).filter(x => REL.test(x));
const relOf = r => (r && Array.isArray(r.rel) ? r.rel : []);
const kindOf = k => { need(KINDS[k], "Unknown Max’s Code content type."); return KINDS[k]; };

/* ---------- field cleaning per type (the only shape that is ever stored) ---------- */
function clean(kind, p) {
  const K = kindOf(kind), out = { title: loc(p.title, K.titleMax), rel: rels(p.rel) };
  need(hasText(out.title), "Add a title (Uzbek or English).");
  if (kind === "journal") Object.assign(out, {
    summary: loc(p.summary, 400), content: loc(p.content, 60000), coverImage: image(p.coverImage), video: video(p.video),
    category: str(p.category, 40), tags: list(p.tags, 12, 30).map(t => t.toLowerCase()), programmingLanguage: pick(p.programmingLanguage, LANGUAGES, ""),
    learningStage: pick(p.learningStage, LEVELS, ""), projectIds: list(p.projectIds, 10, 40), seoTitle: str(p.seoTitle, 70), seoDescription: str(p.seoDescription, 170)
  });
  if (kind === "project") Object.assign(out, {
    description: loc(p.description, 400), content: loc(p.content, 40000), thumbnail: image(p.thumbnail), gallery: list(p.gallery, 12, 400).map(image).filter(Boolean),
    technologyStack: list(p.technologyStack, 16, 30), stage: pick(p.stage, STAGES, "idea"), githubUrl: /^https:\/\/github\.com\/[\w.-]+(\/[\w.-]+)?\/?$/i.test(str(p.githubUrl, 200)) ? str(p.githubUrl, 200) : "",
    demoUrl: /^https:\/\//i.test(url(p.demoUrl)) ? url(p.demoUrl) : "", featured: p.featured === true, seoDescription: str(p.seoDescription, 170),
    // development timeline: only the steps Max records, each with its own date
    timeline: (Array.isArray(p.timeline) ? p.timeline : []).map(x => ({ date: date(x && x.date), title: loc(x && x.title, 120), note: loc(x && x.note, 400) }))
      .filter(x => x.date && hasText(x.title)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 40)
  });
  if (kind === "milestone") Object.assign(out, {
    description: loc(p.description, 1500), category: str(p.category, 40), learningStatus: pick(p.learningStatus, LEARN, "not_started"),
    stage: [1, 2, 3, 4, 5].includes(+p.stage) ? +p.stage : 0,
    startDate: date(p.startDate), completionDate: date(p.completionDate), articleIds: list(p.articleIds, 20, 40), projectIds: list(p.projectIds, 20, 40),
    resources: (Array.isArray(p.resources) ? p.resources : []).map(r => ({ label: str(r && r.label, 80), url: /^https:\/\//i.test(url(r && r.url)) ? url(r.url) : "" })).filter(r => r.label && r.url).slice(0, 12),
    order: Number.isFinite(+p.order) ? Math.max(0, Math.min(999, Math.round(+p.order))) : 0
  });
  if (kind === "milestone") {
    // honest timeline: a completion date only for completed work, never before the start
    if (out.learningStatus !== "completed") out.completionDate = "";
    if (out.startDate && out.completionDate) need(out.completionDate >= out.startDate, "The completion date cannot be before the start date.");
  }
  if (kind === "snippet") {
    Object.assign(out, { language: pick(p.language, LANGUAGES, "other"), category: str(p.category, 40), code: typeof p.code === "string" ? p.code.replace(/\r\n/g, "\n").slice(0, 20000) : "",
      explanation: loc(p.explanation, 6000), tags: list(p.tags, 12, 30).map(t => t.toLowerCase()), articleIds: list(p.articleIds, 10, 40),
      // "tested" is the author's statement that this exact code was run — shown as such, never inferred
      tested: p.tested === true, testedNote: str(p.testedNote, 120), repoUrl: /^https:\/\/github\.com\/[^\s"'<>]+$/i.test(str(p.repoUrl, 300)) ? str(p.repoUrl, 300) : "" });
    need(out.code.trim(), "A snippet needs code.");
  }
  if (kind === "video") Object.assign(out, {
    description: loc(p.description, 5000), category: str(p.category, 40), tags: list(p.tags, 12, 30).map(t => t.toLowerCase()),
    learningStage: pick(p.learningStage, LEVELS, ""), duration: /^(\d{1,2}:)?\d{1,2}:\d{2}$/.test(str(p.duration, 8)) ? str(p.duration, 8) : "", seoDescription: str(p.seoDescription, 170)
  });
  return out;
}

async function all(kind) { return ws.list(kindOf(kind).col); }
async function getRec(kind, id) {
  need(typeof id === "string" && ws.okId(id), "Not found.", 404);
  const r = await ws.get(kindOf(kind).col, id).catch(() => null);
  need(r, "Not found.", 404);
  return r;
}
async function slugTaken(kind, slug, exceptId) { return (await all(kind)).some(r => r.slug === slug && r.id !== exceptId); }

async function save(kind, p, actor) {
  const K = kindOf(kind), fields = clean(kind, p || {});
  let rec = p.id ? await getRec(kind, String(p.id)) : null;
  // videos come only from YouTube (sync or a pasted link — addVideo); editing keeps the YouTube facts as they are
  need(kind !== "video" || rec, "Add videos with a YouTube link or the channel sync.");
  if (kind === "video") fields.edited = true;   // later syncs no longer overwrite the title and description
  need(!rec || p.rev === undefined || +p.rev === (rec.rev || 0), "This item changed after you opened it. Reload to see the latest version.", 409);
  if (K.slugged) {
    let slug = str(p.slug, 80).toLowerCase() || (rec && rec.slug) || slugify(fields.title.en || fields.title.uz);
    need(SLUG.test(slug), "The address may contain lowercase letters, numbers and dashes.");
    need(!(await slugTaken(kind, slug, rec && rec.id)), "Another item already uses this address: " + slug, 409);
    fields.slug = slug;
  }
  if (!rec) {
    rec = await ws.create(K.col, Object.assign({ kind, status: "draft", publishedAt: null, rev: 0, createdBy: actor, updatedBy: actor }, fields));
    await ws.activity("maxcode", "Max’s Code: created " + kind + " “" + (fields.title.en || fields.title.uz) + "”", { kind: "maxcode", id: rec.id });
    return rec;
  }
  Object.assign(rec, fields, { rev: (rec.rev || 0) + 1, updatedBy: actor });
  return ws.put(K.col, rec);
}

// publish needs a minimum of real content in at least one language; unpublish keeps the record as a draft
async function setStatus(kind, id, status, actor) {
  const rec = await getRec(kind, id);
  need(["draft", "published"].includes(status), "Unknown status.");
  if (status === "published") {
    if (kind === "journal") need(hasText(rec.summary) && hasText(rec.content), "Add a summary and content before publishing.");
    if (kind === "project") need(hasText(rec.description), "Add a description before publishing.");
    if (kind === "snippet") need(rec.code && rec.code.trim(), "A snippet needs code.");
    if (kind === "video") need(rec.availability !== "unavailable", "YouTube reports this video as private, deleted or unavailable. It cannot be published.");
  }
  if (rec.status === status) return rec;
  rec.status = status; rec.rev = (rec.rev || 0) + 1; rec.updatedBy = actor;
  if (status === "published" && !rec.publishedAt) rec.publishedAt = new Date().toISOString();   // first publication date stays
  await ws.put(kindOf(kind).col, rec);
  await ws.activity("maxcode", "Max’s Code: " + (status === "published" ? "published" : "unpublished") + " " + kind + " “" + (rec.title.en || rec.title.uz) + "”", { kind: "maxcode", id: rec.id });
  return rec;
}
async function remove(kind, id, confirm, actor) {
  const rec = await getRec(kind, id);
  need(confirm === "DELETE", "Type DELETE to confirm.");
  await ws.remove(kindOf(kind).col, id);
  await ws.activity("maxcode", "Max’s Code: deleted " + kind + " “" + (rec.title.en || rec.title.uz) + "” (by " + actor + ")", { kind: "maxcode", id });
  return true;
}

/* ---------- settings ---------- */
const SETTINGS_DEFAULT = { description: {}, highlights: [], links: [], telegramChannel: "", telegramChatId: "", seoTitle: "", seoDescription: "",
  youtubeChannelId: "", youtubeChannelUrl: "", videoPolicy: "review", videoLanguage: "uz" };
async function settings() { return Object.assign({}, SETTINGS_DEFAULT, await ws.getConfig("maxcode")); }
async function saveSettings(p, actor) {
  const s = {
    description: loc(p.description, 600),
    highlights: (Array.isArray(p.highlights) ? p.highlights : []).map(h => loc(h, 160)).filter(hasText).slice(0, 6),
    links: (Array.isArray(p.links) ? p.links : []).map(l => ({ label: str(l && l.label, 40), url: /^https:\/\//i.test(url(l && l.url)) ? url(l.url) : "" })).filter(l => l.label && l.url).slice(0, 10),
    telegramChannel: /^https:\/\/t\.me\/[\w]{4,64}$/i.test(str(p.telegramChannel, 100)) ? str(p.telegramChannel, 100) : "",
    telegramChatId: /^(@[\w]{4,64}|-?\d{5,20})$/.test(str(p.telegramChatId, 70)) ? str(p.telegramChatId, 70) : "",
    seoTitle: str(p.seoTitle, 70), seoDescription: str(p.seoDescription, 170),
    // YouTube: the channel id (UC…) drives the sync; the public link is the "Subscribe" button
    youtubeChannelId: /^UC[\w-]{22}$/.test(str(p.youtubeChannelId, 30)) ? str(p.youtubeChannelId, 30) : "",
    youtubeChannelUrl: /^https:\/\/(www\.)?youtube\.com\/(@[\w.-]{3,40}|channel\/UC[\w-]{22}|c\/[\w.-]{2,60})\/?$/i.test(str(p.youtubeChannelUrl, 120)) ? str(p.youtubeChannelUrl, 120) : "",
    // review: new videos arrive as drafts · auto: new public videos are published as they are found
    videoPolicy: pick(p.videoPolicy, ["review", "auto"], "review"), videoLanguage: pick(p.videoLanguage, LANGS, "uz"),
    updatedBy: actor
  };
  need(!str(p.youtubeChannelId, 30) || s.youtubeChannelId, "The YouTube channel id starts with UC and has 24 characters (YouTube Studio → Settings → Channel → Advanced settings).");
  return ws.setConfig("maxcode", s);
}

/* ---------- YouTube: public feed + oEmbed — no API key, no quota, no cost. Videos are embedded, never re-hosted. ---------- */
// the record id is derived from the YouTube id and written create-only: two syncs at once can never make a duplicate
const videoRecId = yt => "yt-" + Buffer.from(yt).toString("hex");
const watchUrl = yt => "https://www.youtube.com/watch?v=" + yt;
const xmlText = s => String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&amp;/g, "&").trim();
const tagIn = (s, name) => { const m = new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">").exec(s); return m ? xmlText(m[1]) : ""; };
function parseFeed(xml) {
  return String(xml || "").split(/<entry[\s>]/).slice(1).map(e => {
    const th = /<media:thumbnail[^>]*\burl="([^"]+)"/.exec(e);
    return { id: tagIn(e, "yt:videoId"), title: tagIn(e, "title"), published: tagIn(e, "published"), description: tagIn(e, "media:description"), thumbnail: th ? xmlText(th[1]) : "" };
  }).filter(e => YT_ID.test(e.id));
}
const ytThumb = (yt, u) => /^https:\/\/i\d?\.ytimg\.com\/[^\s"'<>]+$/i.test(u || "") ? u : "https://i.ytimg.com/vi/" + yt + "/hqdefault.jpg";
// available · unavailable (private, deleted, blocked) · unknown (YouTube unreachable — nothing is changed)
async function oembed(yt, f) {
  let r;
  try { r = await f("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(watchUrl(yt))); } catch (e) { return { state: "unknown" }; }
  if (r.ok) { const j = await r.json().catch(() => ({})); return { state: "available", title: str(j.title, 160), thumbnail: str(j.thumbnail_url, 300) }; }
  return { state: [400, 401, 403, 404].includes(r.status) ? "unavailable" : "unknown" };
}
async function createVideo(yt, v, status, actor, source) {
  const s = await settings(), l = s.videoLanguage || "uz", taken = new Set((await all("video")).map(r => r.slug));
  let slug = slugify(v.title);
  if (!SLUG.test(slug)) slug = "video-" + Buffer.from(yt).toString("hex").slice(0, 12);
  for (let i = 2; taken.has(slug); i++) slug = slug.replace(/-\d+$/, "") + "-" + i;
  const at = new Date().toISOString();
  try {
    return await ws.createWithId("mcvideos", videoRecId(yt), {
      kind: "video", status, publishedAt: status === "published" ? at : null, rev: 0, createdBy: actor, updatedBy: actor, slug,
      youtubeId: yt, url: watchUrl(yt), title: { [l]: str(v.title, 160) || yt }, description: v.description ? { [l]: str(v.description, 5000) } : {},
      thumbnail: ytThumb(yt, v.thumbnail), youtubePublishedAt: /^\d{4}-\d{2}-\d{2}T/.test(v.published || "") ? v.published : "", source, availability: "available", checkedAt: at,
      category: "", tags: [], learningStage: "", duration: "", seoDescription: "", rel: []
    });
  } catch (e) { if (/already exists/i.test(e.message)) return null; throw e; }   // found by another sync a moment ago
}
// a pasted YouTube link (public or unlisted — Max chose to share it) → always a private draft
async function addVideo(link, actor, f) {
  const yt = ytIdOf(link);
  need(yt, "Paste a YouTube video link (youtube.com/watch?v=…, youtu.be/…, or /shorts/…).");
  const known = (await all("video")).find(v => v.youtubeId === yt);
  need(!known, "This video is already in Max’s Code: “" + (known && (known.title.en || known.title.uz)) + "”.", 409);
  const o = await oembed(yt, f || fetch);
  need(o.state !== "unavailable", "YouTube reports this video as private, deleted or unavailable. Nothing was added.");
  need(o.state === "available", "YouTube could not be reached to check the video. Nothing was added — try again.", 502);
  const rec = await createVideo(yt, { title: o.title, thumbnail: o.thumbnail }, "draft", actor, "manual");
  need(rec, "This video is already in Max’s Code.", 409);
  await ws.activity("maxcode", "Max’s Code: added video “" + (o.title || yt) + "” (draft)", { kind: "maxcode", id: rec.id });
  return rec;
}
async function checkVideo(id, f) {
  const v = await getRec("video", id), o = await oembed(v.youtubeId, f || fetch);
  need(o.state !== "unknown", "YouTube could not be reached. The video was not changed.", 502);
  v.availability = o.state; v.checkedAt = new Date().toISOString();
  return ws.put("mcvideos", v);
}
async function syncLog() { return ws.getConfig("maxcode-sync"); }
// scheduled (daily cron) or manual. Never deletes anything; never publishes a private or unlisted video (the feed lists only
// public uploads); with the "review" policy new videos wait as drafts. The result is recorded either way.
async function syncYouTube(actor, f) {
  f = f || fetch;
  const s = await settings(), log = { at: new Date().toISOString(), by: actor, ok: false, found: 0, added: 0, updated: 0, unavailable: 0, published: 0, error: "" };
  try {
    need(s.youtubeChannelId, "Add the YouTube channel id (starts with UC) in Max’s Code → Settings first.");
    let r;
    try { r = await f("https://www.youtube.com/feeds/videos.xml?channel_id=" + s.youtubeChannelId); } catch (e) { throw new Bad("YouTube could not be reached. Nothing was changed.", 502); }
    need(r.ok, r.status === 404 ? "YouTube has no public channel with this id." : "YouTube answered " + r.status + ". Nothing was changed — try again later.", 502);
    const entries = parseFeed(await r.text()), known = await all("video"), byYt = new Map(known.map(v => [v.youtubeId, v])), l = s.videoLanguage || "uz";
    log.found = entries.length;
    for (const e of entries) {
      const v = byYt.get(e.id);
      if (!v) {
        const auto = s.videoPolicy === "auto";
        if (await createVideo(e.id, e, auto ? "published" : "draft", actor, "sync")) { log.added++; if (auto) log.published++; }
        continue;
      }
      const before = JSON.stringify(Object.assign({}, v, { checkedAt: 0 }));
      v.availability = "available"; v.thumbnail = ytThumb(e.id, e.thumbnail || v.thumbnail);
      if (/^\d{4}-\d{2}-\d{2}T/.test(e.published)) v.youtubePublishedAt = e.published;
      if (!v.edited) { if (e.title) v.title = Object.assign({}, v.title, { [l]: str(e.title, 160) }); if (e.description) v.description = Object.assign({}, v.description, { [l]: str(e.description, 5000) }); }
      if (JSON.stringify(Object.assign({}, v, { checkedAt: 0 })) !== before) log.updated++;
      v.checkedAt = log.at;
      await ws.put("mcvideos", v);
    }
    // the feed lists only the latest uploads: re-check a few older videos (oldest check first) so removed ones are hidden
    const seen = new Set(entries.map(e => e.id));
    for (const v of known.filter(x => !seen.has(x.youtubeId)).sort((a, b) => String(a.checkedAt || "").localeCompare(String(b.checkedAt || ""))).slice(0, 8)) {
      const o = await oembed(v.youtubeId, f);
      if (o.state === "unknown") continue;
      if (o.state === "unavailable") log.unavailable++;
      if (v.availability !== o.state) log.updated++;
      v.availability = o.state; v.checkedAt = log.at;
      await ws.put("mcvideos", v);
    }
    log.ok = true;
  } catch (e) {
    log.error = e instanceof Bad ? e.message : "Sync failed: " + String(e.message || e).slice(0, 160);
    await ws.setConfig("maxcode-sync", log).catch(() => {});
    await ws.activity("maxcode", "Max’s Code: YouTube sync failed — " + log.error, { kind: "maxcode" });
    throw e instanceof Bad ? e : new Bad(log.error, 502);
  }
  await ws.setConfig("maxcode-sync", log);
  if (log.added || log.updated) await ws.activity("maxcode", "Max’s Code: YouTube sync — " + log.found + " in feed, " + log.added + " new, " + log.updated + " updated" + (log.published ? ", " + log.published + " published" : ""), { kind: "maxcode" });
  return log;
}
// a companion journal draft for a video: title, link and headings only — Max writes and checks every word
async function draftFromVideo(id, actor) {
  const v = await getRec("video", id), l = v.title.uz && !v.title.en ? "uz" : "en";
  return save("journal", { title: Object.assign({}, v.title), content: { [l]: VIDEO_TEMPLATE.map(h => "## " + h + "\n\n").join("") }, video: v.url,
    tags: v.tags || [], category: v.category || "", rel: ["video:" + v.id] }, actor);
}

/* ---------- public views: published only, no internal fields ---------- */
const INTERNAL = ["createdBy", "updatedBy", "rev", "telegram", "kind", "edited", "source", "checkedAt"];
const strip = r => { const o = Object.assign({}, r); INTERNAL.forEach(k => delete o[k]); return o; };
const wordsOf = o => Math.max(...LANGS.map(l => ((o && o[l]) || "").split(/\s+/).filter(Boolean).length), 0);
const readingTime = r => Math.max(1, Math.round(wordsOf(r.content) / 200));
const byPublished = (a, b) => String(b.publishedAt || "").localeCompare(String(a.publishedAt || ""));
const visible = (kind, r) => r.status === "published" && !(kind === "video" && r.availability === "unavailable");
async function published(kind) { return (await all(kind)).filter(r => visible(kind, r)); }
async function publishedAll() {
  const [journal, project, milestone, snippet, video] = await Promise.all(["journal", "project", "milestone", "snippet", "video"].map(published));
  return { journal, project, milestone, snippet, video };
}
// every connection of one record, both directions (its own rel + older fields, and records that point at it) — published only
function connections(kind, r, P) {
  const key = kind + ":" + r.id, want = new Set(relOf(r));
  (r.projectIds || []).forEach(id => want.add("project:" + id));
  (r.articleIds || []).forEach(id => want.add("journal:" + id));
  const out = {};
  for (const k of Object.keys(P)) {
    out[k] = P[k].filter(x => x.id !== r.id && (want.has(k + ":" + x.id) || relOf(x).includes(key) ||
      (kind === "project" && (x.projectIds || []).includes(r.id)) || (kind === "journal" && (x.articleIds || []).includes(r.id))));
  }
  return out;
}
const brief = (k, x) => Object.assign({ id: x.id, title: x.title }, x.slug ? { slug: x.slug } : {},
  k === "journal" ? { publishedAt: x.publishedAt, summary: x.summary } : k === "project" ? { stage: x.stage } : k === "snippet" ? { language: x.language, tested: x.tested } :
  k === "video" ? { thumbnail: x.thumbnail, youtubeId: x.youtubeId } : k === "milestone" ? { learningStatus: x.learningStatus, stage: x.stage } : {});

// one request for the landing page and the list pages; article bodies only on the detail endpoint
async function publicIndex() {
  const [P, s] = await Promise.all([publishedAll(), settings()]);
  const ids = new Set(); Object.keys(P).forEach(k => P[k].forEach(r => ids.add(k + ":" + r.id)));
  // rel keeps only links to other published records — draft ids never leave the server
  const pub = r => Object.assign(strip(r), { rel: relOf(r).filter(x => ids.has(x)) });
  const { journal, project: projects, milestone: milestones, snippet: snippets, video: videos } = P;
  return {
    settings: { description: s.description, highlights: s.highlights, links: s.links, telegramChannel: s.telegramChannel, youtubeChannelUrl: s.youtubeChannelUrl, seoTitle: s.seoTitle, seoDescription: s.seoDescription },
    stages: ROADMAP_STAGES,
    journal: journal.sort(byPublished).map(r => Object.assign(pub(r), { content: undefined, readingTime: readingTime(r) })),
    projects: projects.sort((a, b) => (b.featured === true) - (a.featured === true) || byPublished(a, b)).map(r => Object.assign(pub(r), { content: undefined })),
    milestones: milestones.sort((a, b) => (a.stage || 9) - (b.stage || 9) || (a.order || 0) - (b.order || 0) || String(a.startDate || "9").localeCompare(String(b.startDate || "9"))).map(pub),
    snippets: snippets.sort(byPublished).map(pub),
    videos: videos.sort((a, b) => String(b.youtubePublishedAt || b.publishedAt || "").localeCompare(String(a.youtubePublishedAt || a.publishedAt || ""))).map(pub),
    stats: { posts: journal.length, projects: projects.length, milestones: milestones.length, completed: milestones.filter(m => m.learningStatus === "completed").length, snippets: snippets.length, videos: videos.length,
      firstPost: journal.map(r => r.publishedAt).filter(Boolean).sort()[0] || null, lastPost: journal.map(r => r.publishedAt).filter(Boolean).sort().pop() || null }
  };
}
// detail by slug — published only; drafts answer exactly like a missing page
async function publicItem(kind, slug) {
  need(["journal", "project", "snippet", "video"].includes(kind) && SLUG.test(slug || ""), "Not found.", 404);
  const P = await publishedAll(), r = P[kind].find(x => x.slug === slug);
  need(r, "Not found.", 404);
  return withConnections(kind, r, P);
}
function withConnections(kind, r, P) {
  const out = strip(r), c = connections(kind, r, P);
  delete out.rel;
  if (kind === "journal") out.readingTime = readingTime(r);
  out.related = {};
  Object.keys(c).forEach(k => { if (c[k].length) out.related[k] = c[k].sort(byPublished).map(x => brief(k, x)); });
  // older field names, kept for pages and tools that read them
  if (kind === "journal") { out.projects = out.related.project || []; out.snippets = out.related.snippet || []; }
  if (kind === "project" || kind === "snippet") out.journal = out.related.journal || [];
  return out;
}
// owner preview of any record (drafts included) — only reachable with an admin token
async function previewItem(kind, id) {
  const r = await getRec(kind, id), P = await publishedAll();
  return Object.assign(withConnections(kind, r, P), { readingTime: kind === "journal" ? readingTime(r) : undefined, status: r.status });
}

/* ---------- admin overview: real counts and recent events only ---------- */
async function overview() {
  const [j, p, m, s, v] = await Promise.all(["journal", "project", "milestone", "snippet", "video"].map(all));
  const count = rows => ({ total: rows.length, published: rows.filter(r => r.status === "published").length, drafts: rows.filter(r => r.status !== "published").length });
  const activity = (await ws.readActivity(300)).filter(a => a.type === "maxcode").slice(0, 15);
  // a suggestion only: an unfinished milestone with two or more published lessons/videos connected. Max decides; nothing changes by itself.
  const lessons = j.map(r => ["journal:" + r.id, r]).concat(v.map(r => ["video:" + r.id, r])).filter(x => x[1].status === "published");
  const review = m.filter(x => x.learningStatus !== "completed").map(x => {
    const mine = new Set(relOf(x).concat((x.articleIds || []).map(id => "journal:" + id)));
    return { id: x.id, title: x.title, learningStatus: x.learningStatus, linked: lessons.filter(([k, r]) => mine.has(k) || relOf(r).includes("milestone:" + x.id)).length };
  }).filter(x => x.linked >= 2);
  return { journal: count(j), projects: count(p), milestones: Object.assign(count(m), { completed: m.filter(x => x.learningStatus === "completed").length }), snippets: count(s),
    videos: Object.assign(count(v), { unavailable: v.filter(x => x.availability === "unavailable").length }), review, sync: await syncLog(), activity };
}

/* ---------- optional Telegram: explicit, recorded, no duplicates ---------- */
// sendPost is injected (api/_lib/tg.js in production, a stub in tests). A "sent" entry is never re-sent unless the owner
// passes resend:true; a "sending" lock older than 2 minutes counts as failed so a crashed attempt can be retried.
async function telegram(id, p, actor, tg) {
  const rec = await getRec("journal", id);
  need(rec.status === "published", "Publish the entry on the website first.");
  need(p.confirm === true, "Confirm the Telegram post explicitly.");
  const s = await settings();
  need(s.telegramChatId, "Add the Telegram channel (chat id or @username) in Max’s Code settings first.");
  need(tg && tg.configured("publish"), "Telegram is not configured on the server (bot token missing or invalid). Nothing was sent.");
  const text = str(p.text, 3500);
  need(text, "Write the Telegram summary.");
  const t = rec.telegram || {};
  need(!(t.status === "sent" && p.resend !== true), "Already posted to Telegram on " + String(t.at || "").slice(0, 10) + ". Tick “post again” to send another message.", 409);
  need(!(t.status === "sending" && Date.now() - Date.parse(t.at || 0) < 120000), "A Telegram post for this entry is already in progress.", 409);
  const link = "https://uzleeder.uz/maxcode/journal/" + rec.slug;
  rec.telegram = { status: "sending", at: new Date().toISOString(), by: actor };
  await ws.put("mcjournal", rec);
  let r;
  try { r = await tg.sendPost(s.telegramChatId, { text: text + "\n\n" + link }); } catch (e) { r = { ok: false, error: "Network error" }; }
  const ok = !!(r && r.ok && r.result && r.result.message_id);
  rec.telegram = ok ? { status: "sent", at: new Date().toISOString(), by: actor, messageId: r.result.message_id, chat: s.telegramChatId }
    : { status: "failed", at: new Date().toISOString(), by: actor, error: String((r && (r.error || r.description)) || "Telegram did not confirm the message").slice(0, 200) };
  await ws.put("mcjournal", rec);
  await ws.activity("maxcode", "Max’s Code: Telegram " + (ok ? "posted" : "failed") + " for “" + (rec.title.en || rec.title.uz) + "”", { kind: "maxcode", id: rec.id });
  return rec;
}

// sitemap entries for published pages (canonical uzleeder.uz addresses)
async function sitemapUrls() {
  const base = "https://uzleeder.uz/maxcode", P = await publishedAll();
  const tags = new Set(); ["journal", "snippet", "video", "project"].forEach(k => P[k].forEach(r => (r.tags || []).forEach(t => tags.add(t))));
  return ["", "/journal", "/videos", "/projects", "/roadmap", "/snippets", "/topics", "/about"].map(p => ({ loc: base + p }))
    .concat(["journal", "project", "snippet", "video"].flatMap(k => P[k].map(r => ({ loc: base + "/" + SEC[k] + "/" + r.slug, lastmod: (r.updatedAt || r.publishedAt || "").slice(0, 10) }))))
    .concat([...tags].filter(t => SLUG.test(t)).sort().map(t => ({ loc: base + "/topics/" + t })));
}

module.exports = { Bad, KINDS, SEC, SLUG, LANGUAGES, STAGES, STAGE_LABEL, LEARN, LEARN_LABEL, LEVELS, TEMPLATE, VIDEO_TEMPLATE, ROADMAP_TOPICS, ROADMAP_STAGES, CATEGORIES, slugify, ytIdOf, parseFeed,
  clean, all, getRec, save, setStatus, remove, settings, saveSettings, publicIndex, publicItem, previewItem, overview, telegram, sitemapUrls, readingTime,
  addVideo, checkVideo, syncYouTube, syncLog, draftFromVideo, published, publishedAll };
