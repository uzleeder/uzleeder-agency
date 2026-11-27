// Max’s Code public reads through the existing /api/content function (no extra function — the Vercel plan caps them):
//   GET /api/content?mc=index                        → published journal/projects/milestones/snippets + settings
//   GET /api/content?mc=journal|project|snippet&slug  → one published item (drafts answer 404, like a missing page)
//   GET /api/content?mc=preview&kind&id  + admin token → any record, drafts included (Control Center “Preview”)
//   GET /api/content?mcpage=<path>                    → /maxcode.html with that page's title, description, canonical,
//                                                       Open Graph, Twitter and JSON-LD (public routes /maxcode/…)
//   GET /api/content?mcsitemap=1                      → sitemap of the published Max’s Code pages
//   GET /api/content?mcsync=1  + Authorization: Bearer CRON_SECRET → daily YouTube sync (Vercel Cron; refused without the secret)
// Canonical addresses are always https://uzleeder.uz/maxcode/… — code.uzleeder.uz only redirects here.
const mc = require("./maxcode");
const { json } = require("./http");
const { requireAuth } = require("./auth");
const store = require("./store");

const BASE = "https://uzleeder.uz/maxcode";
const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const txt = o => (o && typeof o === "object") ? (o.en || o.uz || "") : String(o || "");
const origin = req => {
  const h = req.headers || {}, host = String(h["x-forwarded-host"] || h.host || "uzleeder.uz").split(",")[0].trim();
  const proto = String(h["x-forwarded-proto"] || (/^(localhost|127\.)/.test(host) ? "http" : "https")).split(",")[0].trim();
  return proto + "://" + host;
};
const absImg = (u, base) => !u ? "" : /^https:\/\//i.test(u) ? u : base + u;
const SECTION = {
  "": ["Max’s Code — Building the Future, One Line at a Time.", "A public development journey through Python, software engineering, AI systems, experiments and the technologies shaping tomorrow — by UzLeeder’s founder."],
  journal: ["Coding Journal — Max’s Code", "What I learned, built and fixed — the coding journal of UzLeeder’s founder."],
  projects: ["Projects — Max’s Code", "Software projects and experiments, each with its real status."],
  roadmap: ["Learning Roadmap — Max’s Code", "The learning roadmap: topics, honest statuses and dates."],
  snippets: ["Code Snippets — Max’s Code", "Reusable code examples with explanations."],
  videos: ["Videos — Max’s Code", "Coding lessons and development videos from the Max’s Code YouTube channel, with the code and notes that go with them."],
  topics: ["Topics — Max’s Code", "Browse lessons, videos, snippets and projects by topic."],
  about: ["About — Max’s Code", "Why Max’s Code exists: learning in public inside UzLeeder."]
};
const KIND = { journal: "journal", projects: "project", snippets: "snippet", videos: "video" };

function setMeta(html, m) {
  const set = (re, val) => { html = html.replace(re, (all, a, b) => a + esc(val) + b); };
  set(/(<title>)[^<]*(<\/title>)/, m.title);
  set(/(<meta name="description" content=")[^"]*(")/, m.desc);
  set(/(<link rel="canonical" href=")[^"]*(")/, m.url);
  set(/(<meta property="og:title" content=")[^"]*(")/, m.title);
  set(/(<meta property="og:description" content=")[^"]*(")/, m.desc);
  set(/(<meta property="og:url" content=")[^"]*(")/, m.url);
  set(/(<meta property="og:type" content=")[^"]*(")/, m.type || "website");
  if (m.image) { set(/(<meta property="og:image" content=")[^"]*(")/, m.image); set(/(<meta name="twitter:image" content=")[^"]*(")/, m.image); }
  set(/(<meta name="twitter:title" content=")[^"]*(")/, m.title);
  set(/(<meta name="twitter:description" content=")[^"]*(")/, m.desc);
  if (m.noindex) html = html.replace(/(<meta name="robots" content=")[^"]*(")/, "$1noindex, follow$2");
  if (m.ld) html = html.replace("</head>", '<script type="application/ld+json">' + JSON.stringify(m.ld).replace(/</g, "\\u003c") + "</script>\n</head>");
  return html;
}

async function pageMeta(path, base) {
  const parts = String(path || "").replace(/^\/+|\/+$/g, "").split("/").filter(Boolean).slice(0, 2);
  const sec = parts[0] || "";
  if (!SECTION[sec]) return { title: "Not found — Max’s Code", desc: SECTION[""][1], url: BASE, noindex: true };
  if (sec === "topics" && parts[1]) {
    // a topic page exists only while something published carries that tag
    const P = await mc.publishedAll(), tag = parts[1].toLowerCase();
    const n = ["journal", "snippet", "video", "project"].reduce((a, k) => a + P[k].filter(r => (r.tags || []).includes(tag)).length, 0);
    return { title: "#" + tag + " — Topics — Max’s Code", desc: n + " published lesson" + (n === 1 ? "" : "s") + ", videos, snippets and projects about " + tag + " in Max’s Code.", url: BASE + "/topics/" + tag, noindex: !n || !mc.SLUG.test(tag) };
  }
  if (!parts[1] || !KIND[sec]) {
    const s = sec ? null : await mc.settings().catch(() => null);
    const title = (s && s.seoTitle) || SECTION[sec][0], desc = (s && s.seoDescription) || SECTION[sec][1];
    return { title, desc, url: BASE + (sec ? "/" + sec : ""), ld: sec ? null : { "@context": "https://schema.org", "@type": "Blog", name: "Max’s Code", url: BASE, publisher: { "@type": "Organization", name: "UzLeeder", url: "https://uzleeder.uz" } } };
  }
  let item = null;
  try { item = await mc.publicItem(KIND[sec], parts[1]); } catch (e) { item = null; }
  if (!item) return { title: "Not found — Max’s Code", desc: SECTION[sec][1], url: BASE + "/" + sec, noindex: true };
  const url = BASE + "/" + sec + "/" + item.slug, name = txt(item.title);
  if (sec === "journal") {
    const desc = item.seoDescription || txt(item.summary) || SECTION.journal[1];
    return { title: (item.seoTitle || name) + " — Max’s Code", desc, url, type: "article", image: absImg(item.coverImage, base),
      ld: { "@context": "https://schema.org", "@type": "BlogPosting", headline: name, description: desc, url, datePublished: item.publishedAt, dateModified: item.updatedAt,
        image: item.coverImage ? absImg(item.coverImage, base) : undefined, inLanguage: item.content && item.content.uz && !item.content.en ? "uz" : "en",
        author: { "@type": "Person", name: "Max", url: BASE + "/about" }, publisher: { "@type": "Organization", name: "UzLeeder", url: "https://uzleeder.uz" }, keywords: (item.tags || []).join(", ") || undefined } };
  }
  if (sec === "projects") {
    const desc = item.seoDescription || txt(item.description) || SECTION.projects[1];
    return { title: name + " — Max’s Code", desc, url, image: absImg(item.thumbnail, base),
      ld: { "@context": "https://schema.org", "@type": "SoftwareSourceCode", name, description: desc, url, codeRepository: item.githubUrl || undefined, programmingLanguage: (item.technologyStack || []).join(", ") || undefined } };
  }
  if (sec === "videos") {
    const desc = item.seoDescription || txt(item.description).replace(/\s+/g, " ").slice(0, 160) || SECTION.videos[1];
    return { title: name + " — Video — Max’s Code", desc, url, type: "video.other", image: item.thumbnail,
      ld: { "@context": "https://schema.org", "@type": "VideoObject", name, description: desc, url, thumbnailUrl: item.thumbnail, uploadDate: item.youtubePublishedAt || item.publishedAt,
        embedUrl: "https://www.youtube-nocookie.com/embed/" + item.youtubeId, contentUrl: item.url, author: { "@type": "Person", name: "Max", url: BASE + "/about" } } };
  }
  const desc = txt(item.explanation).replace(/\s+/g, " ").slice(0, 160) || SECTION.snippets[1];
  return { title: name + " — " + item.language + " snippet — Max’s Code", desc, url,
    ld: { "@context": "https://schema.org", "@type": "SoftwareSourceCode", name, description: desc, url, programmingLanguage: item.language } };
}

async function handle(req, res) {
  const q = req.query || {};
  const fail = e => json(res, e && e.status ? e.status : 500, { ok: false, error: e && e.status ? e.message : "Could not read Max’s Code" });

  if (q.mcsitemap !== undefined) {
    let urls = [];
    try { if (store.configured()) urls = await mc.sitemapUrls(); } catch (e) { console.error("maxcode sitemap:", e.message); }
    if (!urls.length) urls = ["", "/journal", "/videos", "/projects", "/roadmap", "/snippets", "/topics", "/about"].map(p => ({ loc: BASE + p }));
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600");
    return res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map(u => "  <url><loc>" + esc(u.loc) + "</loc>" + (u.lastmod ? "<lastmod>" + esc(u.lastmod) + "</lastmod>" : "") + "</url>").join("\n") + "\n</urlset>\n");
  }

  if (q.mcpage !== undefined) {
    const base = origin(req);
    let html;
    try { const r = await fetch(base + "/maxcode.html"); if (!r.ok) throw new Error("maxcode.html " + r.status); html = await r.text(); }
    catch (e) {
      console.error("maxcode page: static page unavailable:", e.message);
      res.statusCode = 503; res.setHeader("Content-Type", "text/html; charset=utf-8"); res.setHeader("Cache-Control", "no-store");
      return res.end('<!doctype html><meta charset="utf-8"><title>Max’s Code</title><p>The page is temporarily unavailable. <a href="/">UzLeeder</a></p>');
    }
    try { if (store.configured()) html = setMeta(html, await pageMeta(String(q.mcpage), base)); } catch (e) { console.error("maxcode page meta:", e.message); }
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=120, stale-while-revalidate=600");
    return res.end(html);
  }

  if (q.mcsync !== undefined) {
    res.setHeader("Cache-Control", "no-store");
    const secret = process.env.CRON_SECRET || "", got = String((req.headers || {}).authorization || "");
    // constant-time compare; without a configured secret the endpoint is closed
    const ok = secret.length >= 16 && got.length === secret.length + 7 && require("crypto").timingSafeEqual(Buffer.from(got), Buffer.from("Bearer " + secret));
    if (!ok) return json(res, 401, { ok: false, error: "Unauthorized" });
    if (!store.configured()) return json(res, 503, { ok: false, error: "Storage is not connected" });
    try { return json(res, 200, { ok: true, log: await mc.syncYouTube("cron") }); } catch (e) { return fail(e); }
  }
  // browser-safe Supabase Auth settings for the MAX'S CODE sign-in page (the publishable key is public by design)
  if (q.mc === "authcfg") {
    res.setHeader("Cache-Control", "public, max-age=300");
    const url = process.env.SUPABASE_URL || "", key = process.env.SUPABASE_PUBLISHABLE_KEY || "";
    const tg = process.env.TELEGRAM_LOGIN_BOT_TOKEN && /^[A-Za-z0-9_]{5,32}$/.test(process.env.TELEGRAM_LOGIN_BOT || "") ? process.env.TELEGRAM_LOGIN_BOT : "";
    return json(res, 200, { ok: true, enabled: !!(url && key), url, key, telegramBot: tg });
  }
  if (q.mc === "preview") {
    res.setHeader("Cache-Control", "no-store");
    if (!(await requireAuth(req))) return json(res, 401, { ok: false, error: "Unauthorized" });
    try { return json(res, 200, { ok: true, preview: true, item: await mc.previewItem(String(q.kind || ""), String(q.id || "")) }); } catch (e) { return fail(e); }
  }
  if (!store.configured()) return json(res, 200, { ok: true, initialized: false, settings: {}, journal: [], projects: [], milestones: [], snippets: [], videos: [], stats: {} });
  try {
    if (q.mc === "index") {
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
      return json(res, 200, Object.assign({ ok: true, initialized: true }, await mc.publicIndex()));
    }
    if (["journal", "project", "snippet", "video"].includes(q.mc)) {
      const item = await mc.publicItem(q.mc, String(q.slug || ""));
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
      return json(res, 200, { ok: true, item });
    }
    return json(res, 400, { ok: false, error: "Unknown request" });
  } catch (e) { if (!e.status) console.error("maxcode read:", e.message); res.setHeader("Cache-Control", "no-store"); return fail(e); }
}

module.exports = { handle, pageMeta, setMeta };
