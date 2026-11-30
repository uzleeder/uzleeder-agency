/* /maxcode — Max’s Code public pages (one script for /maxcode, /journal[/slug], /videos[/slug], /projects[/slug], /roadmap,
   /snippets[/slug], /topics[/tag], /about). Data: /api/content?mc=… (published only). Owner preview: ?preview=<kind>:<id> with
   the Control Center session token. Nothing is invented: empty sections say so; counts, dates and statuses come from saved
   records. Connections (video ↔ lesson ↔ code ↔ project ↔ milestone) are read both ways. Markdown: maxcode-md.js (window.MCMD). */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var M = window.MCMD, esc = M.esc, root = document.documentElement, view = $("#mcView");
  var LKEY = "uzleeder_mc_lang", lang = "en";
  try { var sl = localStorage.getItem(LKEY); lang = sl === "uz" || sl === "en" ? sl : /^uz/i.test(navigator.language || "") ? "uz" : "en"; } catch (e) {}

  /* ---------- interface text (content itself is written in the admin, uz/en) ---------- */
  var T = {
    en: { eyebrow: "MAX’S CODE / DEVELOPER JOURNAL", h1a: "Learning Today.", h1b: "Engineering Tomorrow.",
      desc: "My journey through programming, AI engineering and real software development — documented through lessons, code, experiments and projects.",
      tagline: "Building the Future, One Line at a Time.", journal: "Journal", videos: "Videos", projects: "Projects", roadmap: "Roadmap", snippets: "Snippets", topics: "Topics", about: "About",
      explore: "Explore Journal", viewProjects: "View Projects", telegram: "Follow on Telegram", subscribe: "Subscribe on YouTube", watchYt: "Watch on YouTube",
      latest: "Latest From the Journal", latestVideos: "Latest Videos", journey: "Learning Roadmap", building: "What I’m Building", recentSnippets: "Code Snippets", follow: "Follow the Journey", all: "See all", readMore: "Read the entry",
      status: "Developer status", stNow: "Currently learning", stLatest: "Latest entry", stActive: "Active projects", stRecent: "Recently completed", stNone: "—", stFrom: "From published records only.",
      min: "min read", noPosts: "No journal entries are published yet. The first one is being written.", noProjects: "No projects are published yet.", noSnippets: "No snippets are published yet.",
      noVideos: "No videos are published here yet.", noTopics: "No topics yet — topics appear as tagged lessons, videos and snippets are published.",
      plannedTopics: "Suggested learning stages — the road ahead, not completed qualifications. Statuses appear only when a milestone is published.", noMilestones: "No roadmap milestones are published yet.",
      search: "Search", searchAll: "Search lessons, videos, code and projects", allCats: "All categories", allLangs: "All languages", allStages: "All stages", allLevels: "All levels", allTypes: "Everything",
      nothing: "Nothing matches this search.", published: "Published", updated: "Updated", onYt: "On YouTube", tags: "Tags", github: "GitHub repository", demo: "Live demo",
      stack: "Tech stack", stage: "Status", started: "Started", completed: "Completed", resources: "Resources", articles: "Articles", progress: "of the published milestones are completed",
      explanation: "Explanation", copy: "Copy", copied: "Copied", copyFail: "Copy failed — select the code and copy it manually.", back: "Back", notFound: "This page doesn’t exist or isn’t published.",
      preview: "Draft preview — only you can see this. It is not public.", otherLang: "This entry is only available in Uzbek.", load: "Couldn’t load Max’s Code. Please refresh the page.",
      aboutLead: "Max’s Code is the founder of UzLeeder learning in public — lessons, videos, code, experiments and projects, documented honestly as they happen.",
      honest: "It does not claim expertise that isn’t there yet. Progress shown here comes only from published entries, dates and statuses set by hand.",
      relation: "It is part of UzLeeder’s long-term vision: learning today → building real systems → deeper engineering knowledge → exploring the future of AI. Not every lesson is research — most are honest steps on that road.",
      philosophy: "Learn. Build. Share. Evolve.", video: "Video", connected: "Connected", tested: "Tested by the author", repo: "Source on GitHub", timeline: "Development timeline",
      moreTopic: "More on this topic", prev: "Previous entry", next: "Next entry", watch: "Watch the lesson", sourceCode: "Source code", stageN: "Stage", ofDone: "completed", vision: "UzLeeder’s vision",
      kind_journal: "Lesson", kind_video: "Video", kind_snippet: "Snippet", kind_project: "Project", kind_milestone: "Milestone", items: "items", level: "Level", results: "Results", otherMs: "Other milestones" },
    uz: { eyebrow: "MAX’S CODE / DASTURCHI JURNALI", h1a: "Bugun o‘rganaman.", h1b: "Ertaga quraman.",
      desc: "Dasturlash, AI muhandisligi va real dasturiy ta’minot yaratish yo‘lim — darslar, kod, tajribalar va loyihalar orqali hujjatlangan.",
      tagline: "Kelajakni har bir qator bilan qurish.", journal: "Jurnal", videos: "Videolar", projects: "Loyihalar", roadmap: "Yo‘l xaritasi", snippets: "Snippetlar", topics: "Mavzular", about: "Haqida",
      explore: "Jurnalni o‘qish", viewProjects: "Loyihalarni ko‘rish", telegram: "Telegramda kuzatish", subscribe: "YouTube’ga obuna", watchYt: "YouTube’da ko‘rish",
      latest: "Jurnaldagi so‘nggi yozuvlar", latestVideos: "So‘nggi videolar", journey: "O‘rganish yo‘l xaritasi", building: "Nima qurayapman", recentSnippets: "Kod snippetlari", follow: "Yo‘lni kuzatish", all: "Hammasi", readMore: "Yozuvni o‘qish",
      status: "Dasturchi holati", stNow: "Hozir o‘rganilmoqda", stLatest: "So‘nggi yozuv", stActive: "Faol loyihalar", stRecent: "Yaqinda tugatilgan", stNone: "—", stFrom: "Faqat chop etilgan yozuvlardan.",
      min: "daq o‘qish", noPosts: "Hozircha jurnal yozuvi chop etilmagan. Birinchisi yozilmoqda.", noProjects: "Hozircha loyiha chop etilmagan.", noSnippets: "Hozircha snippet chop etilmagan.",
      noVideos: "Hozircha bu yerda video chop etilmagan.", noTopics: "Hali mavzu yo‘q — teglangan darslar, videolar va snippetlar chop etilganda paydo bo‘ladi.",
      plannedTopics: "Tavsiya etilgan o‘rganish bosqichlari — oldindagi yo‘l, olingan malaka emas. Holatlar faqat bosqich chop etilganda chiqadi.", noMilestones: "Yo‘l xaritasida hali chop etilgan bosqich yo‘q.",
      search: "Qidirish", searchAll: "Darslar, videolar, kod va loyihalardan qidirish", allCats: "Barcha bo‘limlar", allLangs: "Barcha tillar", allStages: "Barcha holatlar", allLevels: "Barcha darajalar", allTypes: "Hammasi",
      nothing: "Bu qidiruvga mos narsa yo‘q.", published: "Chop etilgan", updated: "Yangilangan", onYt: "YouTube’da", tags: "Teglar", github: "GitHub repozitoriy", demo: "Jonli demo",
      stack: "Texnologiyalar", stage: "Holat", started: "Boshlangan", completed: "Tugatilgan", resources: "Manbalar", articles: "Maqolalar", progress: "chop etilgan bosqichlardan tugatilgan",
      explanation: "Tushuntirish", copy: "Nusxa", copied: "Nusxalandi", copyFail: "Nusxalab bo‘lmadi — kodni belgilab, qo‘lda nusxalang.", back: "Orqaga", notFound: "Bu sahifa mavjud emas yoki chop etilmagan.",
      preview: "Qoralama ko‘rinishi — buni faqat siz ko‘ryapsiz. U ommaviy emas.", otherLang: "Bu yozuv faqat ingliz tilida.", load: "Max’s Code yuklanmadi. Sahifani yangilang.",
      aboutLead: "Max’s Code — UzLeeder asoschisining ochiq o‘rganish jurnali: darslar, videolar, kod, tajribalar va loyihalar, sodir bo‘lganidek, rostgo‘y hujjatlangan.",
      honest: "Bu yerda hali yo‘q mutaxassislik da’vo qilinmaydi. Ko‘rsatilgan rivojlanish faqat chop etilgan yozuvlar, sanalar va qo‘lda belgilangan holatlardan olinadi.",
      relation: "Bu UzLeeder’ning uzoq muddatli vizyonining bir qismi: bugun o‘rganish → real tizimlar qurish → chuqurroq muhandislik bilimi → AI kelajagini o‘rganish. Har bir dars tadqiqot emas — ko‘pi shu yo‘ldagi halol qadamlar.",
      philosophy: "O‘rgan. Qur. Ulash. Rivojlan.", video: "Video", connected: "Bog‘liq", tested: "Muallif tomonidan sinab ko‘rilgan", repo: "GitHub’dagi manba", timeline: "Ishlab chiqish tarixi",
      moreTopic: "Shu mavzuda yana", prev: "Oldingi yozuv", next: "Keyingi yozuv", watch: "Darsni ko‘rish", sourceCode: "Manba kodi", stageN: "Bosqich", ofDone: "tugatilgan", vision: "UzLeeder vizyoni",
      kind_journal: "Dars", kind_video: "Video", kind_snippet: "Snippet", kind_project: "Loyiha", kind_milestone: "Bosqich", items: "ta", level: "Daraja", results: "Natijalar", otherMs: "Boshqa bosqichlar" }
  };
  var t = function (k) { return (T[lang] && T[lang][k]) || T.en[k] || k; };
  // content text: the chosen language, else the other one (marked so screen readers read it right)
  var tx = function (o) { if (!o || typeof o !== "object") return String(o || ""); return o[lang] || o[lang === "uz" ? "en" : "uz"] || ""; };
  var txLang = function (o) { return o && o[lang] ? lang : lang === "uz" ? "en" : "uz"; };
  var STAGE = { idea: ["Concept", "G‘oya"], experiment: ["Experiment", "Tajriba"], prototype: ["Prototype", "Prototip"], development: ["In Development", "Ishlab chiqilmoqda"], testing: ["Testing", "Sinovda"],
    released: ["Released", "Chiqarilgan"], maintenance: ["Maintenance", "Qo‘llab-quvvatlanmoqda"], archived: ["Archived", "Arxivlangan"] };
  var ACTIVE = ["experiment", "prototype", "development", "testing"];
  var LEARN = { not_started: ["Not Started", "Boshlanmagan"], learning: ["Learning", "O‘rganilmoqda"], practicing: ["Practicing", "Mashq qilinmoqda"], completed: ["Completed", "Tugatilgan"] };
  var LEVEL = { fundamentals: ["Fundamentals", "Asoslar"], intermediate: ["Intermediate", "O‘rta"], advanced: ["Advanced", "Yuqori"], project: ["Project", "Loyiha"] };
  var lab = function (map, k) { var v = map[k]; return v ? v[lang === "uz" ? 1 : 0] : ""; };
  // the five suggested stages (the server sends the same list; this copy shows them before anything is published)
  var STAGES = [{ id: 1, en: "Programming Foundations", uz: "Dasturlash asoslari", topics: "Python syntax · variables · data types · strings · lists · dictionaries · tuples and sets · conditionals · loops · functions" },
    { id: 2, en: "Software Development", uz: "Dasturiy ta’minot ishlab chiqish", topics: "Modules · error handling · files · Git · APIs · testing · backend fundamentals" },
    { id: 3, en: "AI Engineering", uz: "AI muhandisligi", topics: "LLM APIs · prompt engineering · embeddings · vector databases · RAG · evaluation · AI workflows" },
    { id: 4, en: "Advanced AI Systems", uz: "Murakkab AI tizimlar", topics: "AI agents · orchestration · model evaluation · observability · scalable infrastructure · reliability and security" },
    { id: 5, en: "Future Intelligence Exploration", uz: "Kelajak intellektini o‘rganish", topics: "AGI concepts · advanced architectures · AI safety and alignment · frontier research literacy · superintelligence (ASI) theory" }];
  var fmt = function (iso) { if (!iso) return ""; try { return new Intl.DateTimeFormat(lang === "uz" ? "uz-Latn-UZ" : "en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)); } catch (e) { return String(iso).slice(0, 10); } };
  var isoDate = function (iso) { return iso ? '<time datetime="' + esc(String(iso).slice(0, 10)) + '">' + esc(fmt(iso)) + "</time>" : ""; };

  /* ---------- header: menu, theme (same as the other pages) ---------- */
  var navMenu = $("#navMenu"), menuBtn = $("#menuBtn");
  function setMenu(o) { navMenu.classList.toggle("open", o); menuBtn.setAttribute("aria-expanded", o ? "true" : "false"); menuBtn.setAttribute("aria-label", o ? "Close menu" : "Open menu"); }
  menuBtn.addEventListener("click", function () { setMenu(!navMenu.classList.contains("open")); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && navMenu.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
  $("#themeToggle").addEventListener("click", function () { var th = root.getAttribute("data-theme") === "light" ? "dark" : "light"; root.setAttribute("data-theme", th); try { localStorage.setItem("uzleeder_theme", th); } catch (e) {} });
  var nav = $("#navbar"), onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); }; window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- route ---------- */
  var parts = location.pathname.replace(/^\/maxcode\/?/, "").replace(/\/+$/, "").split("/").filter(Boolean);
  var sec = parts[0] || "", slug = parts[1] ? decodeURIComponent(parts[1]) : "";
  var pv = /^(journal|project|snippet|video):([a-z0-9_-]{4,40})$/i.exec(new URLSearchParams(location.search).get("preview") || "");
  $$("#mcSub a").forEach(function (a) { if (a.dataset.sec === sec) { a.classList.add("on"); a.setAttribute("aria-current", "page"); } });

  /* ---------- data ---------- */
  var cache = {};
  function getJSON(url, headers) { return fetch(url, { headers: headers || {} }).then(function (r) { return r.json().then(function (j) { j.__status = r.status; return j; }); }); }
  function index() {
    return cache.index || (cache.index = getJSON("/api/content?mc=index").then(function (d) {
      if (!d || !d.ok) throw new Error("index");
      ["journal", "projects", "milestones", "snippets", "videos"].forEach(function (k) { d[k] = d[k] || []; });
      return d;
    }));
  }
  function item(kind) {
    if (pv) { var tok = null; try { tok = sessionStorage.getItem("uz_admin_token"); } catch (e) {} return getJSON("/api/content?mc=preview&kind=" + pv[1] + "&id=" + pv[2], tok ? { Authorization: "Bearer " + tok } : {}); }
    return getJSON("/api/content?mc=" + kind + "&slug=" + encodeURIComponent(slug));
  }

  /* ---------- small builders ---------- */
  var SECOF = { journal: "journal", project: "projects", snippet: "snippets", video: "videos" };
  var href = function (k, s) { return "/maxcode/" + (SECOF[k] || k) + "/" + encodeURIComponent(s); };
  var chip = function (s, cls) { return '<span class="mc-chip' + (cls ? " " + cls : "") + '">' + esc(s) + "</span>"; };
  var head = function (kicker, title, lede) { return '<header class="mc-head"><p class="mc-kicker"><span aria-hidden="true">&gt;_</span> ' + esc(kicker) + "</p><h1>" + esc(title) + "</h1>" + (lede ? '<p class="mc-lede">' + esc(lede) + "</p>" : "") + "</header>"; };
  var empty = function (msg) { return '<div class="mc-empty"><span aria-hidden="true">$</span> ' + esc(msg) + '<span class="mc-cursor" aria-hidden="true"></span></div>'; };
  var secHead = function (title, link) { return '<div class="mc-sec-h"><h2>' + esc(title) + "</h2>" + (link ? '<a class="mc-all" href="' + link + '">' + esc(t("all")) + ' <span aria-hidden="true">→</span></a>' : "") + "</div>"; };
  var tagChips = function (tags) { return (tags || []).length ? '<p class="mc-tags">' + tags.map(function (g) { return '<a class="mc-chip" href="/maxcode/topics/' + encodeURIComponent(g) + '">#' + esc(g) + "</a>"; }).join("") + "</p>" : ""; };
  function journalCard(j) {
    return '<article class="mc-card mc-jcard">' + (j.coverImage ? '<img class="mc-cover" src="' + esc(j.coverImage) + '" alt="" loading="lazy" decoding="async"/>' : "") +
      '<div class="mc-card-b"><p class="mc-meta">' + isoDate(j.publishedAt) + (j.category ? " · " + esc(j.category) : "") + " · " + (j.readingTime || 1) + " " + esc(t("min")) + (j.video ? " · ▶ " + esc(t("video")) : "") + "</p>" +
      '<h3 lang="' + txLang(j.title) + '"><a href="' + href("journal", j.slug) + '">' + esc(tx(j.title)) + "</a></h3>" +
      '<p lang="' + txLang(j.summary) + '">' + esc(tx(j.summary)) + "</p>" + ((j.tags || []).length ? '<p class="mc-tags">' + j.tags.slice(0, 4).map(function (g) { return chip("#" + g); }).join("") + "</p>" : "") +
      '<a class="mc-more" href="' + href("journal", j.slug) + '" aria-hidden="true" tabindex="-1">' + esc(t("readMore")) + " →</a></div></article>";
  }
  function videoCard(v) {
    return '<article class="mc-card mc-vcard"><a class="mc-thumb" href="' + href("video", v.slug) + '" tabindex="-1" aria-hidden="true"><img class="mc-cover" src="' + esc(v.thumbnail) + '" alt="" loading="lazy" decoding="async"/>' +
      '<span class="mc-play" aria-hidden="true"></span>' + (v.duration ? '<span class="mc-dur">' + esc(v.duration) + "</span>" : "") + "</a>" +
      '<div class="mc-card-b"><p class="mc-meta">' + isoDate(v.youtubePublishedAt || v.publishedAt) + (v.category ? " · " + esc(v.category) : "") + (v.learningStage ? " · " + esc(lab(LEVEL, v.learningStage)) : "") + "</p>" +
      '<h3 lang="' + txLang(v.title) + '"><a href="' + href("video", v.slug) + '">' + esc(tx(v.title)) + "</a></h3></div></article>";
  }
  function projectCard(p) {
    return '<article class="mc-card mc-pcard">' + (p.thumbnail ? '<img class="mc-cover" src="' + esc(p.thumbnail) + '" alt="" loading="lazy" decoding="async"/>' : '<div class="mc-cover mc-cover-ph" aria-hidden="true"><span>&lt;/&gt;</span></div>') +
      '<div class="mc-card-b"><p class="mc-meta">' + chip(lab(STAGE, p.stage), "st-" + p.stage) + "</p>" +
      '<h3 lang="' + txLang(p.title) + '"><a href="' + href("project", p.slug) + '">' + esc(tx(p.title)) + "</a></h3><p>" + esc(tx(p.description)) + "</p>" +
      ((p.technologyStack || []).length ? '<p class="mc-tags">' + p.technologyStack.map(function (s) { return chip(s); }).join("") + "</p>" : "") +
      '<p class="mc-links">' + (p.githubUrl ? '<a href="' + esc(p.githubUrl) + '" target="_blank" rel="noopener noreferrer">GitHub ↗</a>' : "") + (p.demoUrl ? '<a href="' + esc(p.demoUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t("demo")) + " ↗</a>" : "") + "</p></div></article>";
  }
  function snippetCard(s, full) {
    var code = String(s.code || ""), lines = code.split("\n"), short = !full && lines.length > 14 ? lines.slice(0, 14).join("\n") + "\n…" : code;
    return '<article class="mc-card mc-scard"><div class="mc-card-b"><p class="mc-meta">' + chip(M.LABEL[M.langOf(s.language)] || s.language) + (s.category ? " " + chip(s.category) : "") + (s.tested ? " " + chip("✓ " + t("tested"), "mc-ok") : "") + "</p>" +
      '<h3 lang="' + txLang(s.title) + '"><a href="' + href("snippet", s.slug) + '">' + esc(tx(s.title)) + "</a></h3></div>" + M.codeBlock(short, s.language) + "</article>";
  }
  // connections from the index (list pages): both directions, published only
  function linksOf(kind, r, d) {
    var key = kind + ":" + r.id, want = (r.rel || []).slice();
    (r.projectIds || []).forEach(function (id) { want.push("project:" + id); }); (r.articleIds || []).forEach(function (id) { want.push("journal:" + id); });
    var pools = { journal: d.journal, project: d.projects, snippet: d.snippets, video: d.videos, milestone: d.milestones }, out = {};
    Object.keys(pools).forEach(function (k) {
      out[k] = pools[k].filter(function (x) {
        return x.id !== r.id && (want.indexOf(k + ":" + x.id) >= 0 || (x.rel || []).indexOf(key) >= 0 ||
          (kind === "project" && (x.projectIds || []).indexOf(r.id) >= 0) || (kind === "journal" && (x.articleIds || []).indexOf(r.id) >= 0));
      });
    });
    return out;
  }
  function relLinks(k, rows) {
    return rows.map(function (x) {
      return k === "milestone" ? '<a href="/maxcode/roadmap#m-' + esc(x.id) + '">' + esc(tx(x.title)) + "</a>" : '<a href="' + href(k, x.slug) + '">' + esc(tx(x.title)) + "</a>" + (k === "project" && x.stage ? " " + chip(lab(STAGE, x.stage), "st-" + x.stage) : "");
    }).join(" · ");
  }
  // "Connected" block for detail pages: video → lesson → code → project → roadmap
  function connectedBlock(rel) {
    rel = rel || {};
    var order = [["video", "videos"], ["journal", "articles"], ["snippet", "snippets"], ["project", "projects"], ["milestone", "roadmap"]], rows = order.filter(function (o) { return (rel[o[0]] || []).length; });
    if (!rows.length) return "";
    return '<aside class="mc-connected" aria-label="' + esc(t("connected")) + '"><h2>' + esc(t("connected")) + "</h2><dl>" + rows.map(function (o) { return "<dt>" + esc(t(o[1])) + "</dt><dd>" + relLinks(o[0], rel[o[0]]) + "</dd>"; }).join("") + "</dl></aside>";
  }
  function milestoneRow(m, d) {
    var L = linksOf("milestone", m, d);
    return '<li class="mc-ms st-' + esc(m.learningStatus) + '" id="m-' + esc(m.id) + '"><span class="mc-dot" aria-hidden="true"></span><div class="mc-ms-b">' +
      '<p class="mc-meta">' + chip(lab(LEARN, m.learningStatus), "ls-" + m.learningStatus) + (m.category ? " " + chip(m.category) : "") +
      (m.startDate ? ' <span>' + esc(t("started")) + " " + isoDate(m.startDate) + "</span>" : "") + (m.completionDate ? ' <span>· ' + esc(t("completed")) + " " + isoDate(m.completionDate) + "</span>" : "") + "</p>" +
      '<h3 lang="' + txLang(m.title) + '">' + esc(tx(m.title)) + "</h3>" + (tx(m.description) ? '<div class="mc-prose" lang="' + txLang(m.description) + '">' + M.render(tx(m.description), { shift: 2 }).html + "</div>" : "") +
      (L.journal.length ? '<p class="mc-rel"><b>' + esc(t("articles")) + ":</b> " + relLinks("journal", L.journal) + "</p>" : "") +
      (L.video.length ? '<p class="mc-rel"><b>' + esc(t("videos")) + ":</b> " + relLinks("video", L.video) + "</p>" : "") +
      (L.project.length ? '<p class="mc-rel"><b>' + esc(t("projects")) + ":</b> " + relLinks("project", L.project) + "</p>" : "") +
      ((m.resources || []).length ? '<p class="mc-rel"><b>' + esc(t("resources")) + ":</b> " + m.resources.map(function (r) { return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.label) + " ↗</a>"; }).join(" · ") + "</p>" : "") +
      "</div></li>";
  }
  function ytId(u) { var y = /(?:youtube\.com\/watch\?(?:[^#\s]*&)?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([\w-]{11})/.exec(u || ""); return y ? y[1] : ""; }
  function videoEmbed(u, title) {
    var y = ytId(u), v = /vimeo\.com\/(\d+)/.exec(u || "");
    if (y) return '<div class="mc-video"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(y) + '" title="' + esc(title || t("video")) + '" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
    if (v) return '<div class="mc-video"><iframe src="https://player.vimeo.com/video/' + esc(v[1]) + '" title="' + esc(title || t("video")) + '" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
    if (u) return '<video class="mc-video-f" src="' + esc(u) + '" controls preload="metadata"></video>';
    return "";
  }
  function prose(o) {
    if (!tx(o)) return "";
    var note = o && !o[lang] ? '<p class="mc-note">' + esc(lang === "uz" ? t("otherLang") : T.en.otherLang) + "</p>" : "";
    return note + '<div class="mc-prose" lang="' + txLang(o) + '">' + M.render(tx(o), { shift: 0 }).html + "</div>";
  }
  function setTitle(s) { document.title = "UzLeeder — " + (s || "Coding & Learning Journey"); }
  // "3 entries · 2 videos · 1 project · since 2 Nov 2026" — from the real published counts
  function countLine(st) {
    var n = function (k, one, many, uz) { return k + " " + (lang === "uz" ? uz : k === 1 ? one : many); };
    var out = [n(st.posts || 0, "entry", "entries", "yozuv")];
    if (st.videos) out.push(n(st.videos, "video", "videos", "video"));
    out.push(n(st.projects || 0, "project", "projects", "loyiha"), n(st.snippets || 0, "snippet", "snippets", "snippet"));
    if (st.firstPost) out.push(lang === "uz" ? fmt(st.firstPost) + " dan beri" : "since " + fmt(st.firstPost));
    return out.join(" · ");
  }
  function followLinks(s) {
    var links = (s.links || []).slice();
    if (s.youtubeChannelUrl) links.unshift({ label: "YouTube", url: s.youtubeChannelUrl });
    if (s.telegramChannel) links.push({ label: "Telegram", url: s.telegramChannel });
    return links;
  }

  /* ---------- views ---------- */
  var V = {};
  // status panel: every line comes from published records; empty lines say "—"
  function statusPanel(d) {
    var now = d.milestones.filter(function (m) { return m.learningStatus === "learning" || m.learningStatus === "practicing"; })
      .sort(function (a, b) { return String(b.startDate || "").localeCompare(String(a.startDate || "")); })[0];
    var latest = d.journal[0], active = d.projects.filter(function (p) { return ACTIVE.indexOf(p.stage) >= 0; });
    var done = d.milestones.filter(function (m) { return m.learningStatus === "completed"; }).sort(function (a, b) { return String(b.completionDate || "").localeCompare(String(a.completionDate || "")); }).slice(0, 2);
    var row = function (k, v) { return '<div class="mc-st-row"><dt><span aria-hidden="true">$</span> ' + esc(t(k)) + "</dt><dd>" + (v || '<span class="mc-muted">' + esc(t("stNone")) + "</span>") + "</dd></div>"; };
    return '<div class="mc-editor mc-status" role="group" aria-label="' + esc(t("status")) + '"><div class="mc-ed-bar"><i></i><i></i><i></i><span>status.log</span></div><dl class="mc-st">' +
      row("stNow", now ? '<a href="/maxcode/roadmap#m-' + esc(now.id) + '">' + esc(tx(now.title)) + "</a> " + chip(lab(LEARN, now.learningStatus), "ls-" + now.learningStatus) : "") +
      row("stLatest", latest ? '<a href="' + href("journal", latest.slug) + '">' + esc(tx(latest.title)) + "</a> " + isoDate(latest.publishedAt) : "") +
      row("stActive", active.length ? active.slice(0, 3).map(function (p) { return '<a href="' + href("project", p.slug) + '">' + esc(tx(p.title)) + "</a>"; }).join(" · ") + (active.length > 3 ? " +" + (active.length - 3) : "") : "") +
      row("stRecent", done.length ? done.map(function (m) { return esc(tx(m.title)) + (m.completionDate ? " " + isoDate(m.completionDate) : ""); }).join(" · ") : "") +
      '</dl><p class="mc-st-foot">' + esc(t("stFrom")) + "</p></div>";
  }
  V.home = function (d) {
    setTitle("");
    var s = d.settings || {}, st = d.stats || {};
    var html = '<section class="mc-hero"><div class="container mc-hero-in"><div class="mc-hero-t"><p class="mc-kicker"><span aria-hidden="true">&gt;_</span> ' + esc(t("eyebrow")) + "</p>" +
      '<h1><span>' + esc(t("h1a")) + '</span> <span class="mc-h1b">' + esc(t("h1b")) + '</span></h1><p class="mc-lede">' + esc(tx(s.description) || t("desc")) + "</p>" +
      '<div class="mc-ctas"><a class="btn btn-primary" href="/maxcode/journal">' + esc(t("explore")) + '</a><a class="btn btn-ghost" href="/maxcode/projects">' + esc(t("viewProjects")) + "</a>" +
      (s.telegramChannel ? '<a class="btn btn-ghost" href="' + esc(s.telegramChannel) + '" target="_blank" rel="noopener noreferrer">' + esc(t("telegram")) + " ↗</a>" : "") + "</div>" +
      (st.posts || st.videos ? '<p class="mc-stats">' + esc(countLine(st)) + "</p>" : "") + '<p class="mc-philo-s">' + esc(t("philosophy")) + "</p>" +
      "</div>" + statusPanel(d) + "</div></section>";
    html += '<div class="container mc-home">';
    if ((s.highlights || []).length) html += '<ul class="mc-highlights">' + s.highlights.map(function (h) { return '<li lang="' + txLang(h) + '">' + esc(tx(h)) + "</li>"; }).join("") + "</ul>";
    html += '<section class="mc-sec">' + secHead(t("latest"), d.journal.length ? "/maxcode/journal" : "") + (d.journal.length ? '<div class="mc-grid">' + d.journal.slice(0, 3).map(journalCard).join("") + "</div>" : empty(t("noPosts"))) + "</section>";
    if (d.videos.length) html += '<section class="mc-sec">' + secHead(t("latestVideos"), "/maxcode/videos") + '<div class="mc-grid">' + d.videos.slice(0, 3).map(videoCard).join("") + "</div></section>";
    html += '<section class="mc-sec">' + secHead(t("journey"), "/maxcode/roadmap") + roadmapSummary(d) + "</section>";
    var feat = d.projects.filter(function (p) { return p.featured; }); feat = (feat.length ? feat : d.projects).slice(0, 3);
    html += '<section class="mc-sec">' + secHead(t("building"), d.projects.length ? "/maxcode/projects" : "") + (feat.length ? '<div class="mc-grid">' + feat.map(projectCard).join("") + "</div>" : empty(t("noProjects"))) + "</section>";
    html += '<section class="mc-sec">' + secHead(t("recentSnippets"), d.snippets.length ? "/maxcode/snippets" : "") + (d.snippets.length ? '<div class="mc-grid mc-grid-2">' + d.snippets.slice(0, 2).map(function (x) { return snippetCard(x); }).join("") + "</div>" : empty(t("noSnippets"))) + "</section>";
    var links = followLinks(s);
    if (links.length) html += '<section class="mc-sec">' + secHead(t("follow")) + '<p class="mc-follow">' + links.map(function (l) { return '<a class="mc-follow-a" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.label) + " ↗</a>"; }).join("") + "</p></section>";
    view.innerHTML = html + "</div>";
  };
  // five stages with real counts; before anything is published, the stages are shown as a suggested path (no statuses)
  function roadmapSummary(d) {
    var stages = d.stages && d.stages.length ? d.stages : STAGES;
    if (!d.milestones.length) return '<p class="mc-note">' + esc(t("plannedTopics")) + '</p><ol class="mc-stages">' + STAGES.map(function (g) {
      return '<li><span class="mc-stage-n">' + esc(t("stageN")) + " " + g.id + '</span><b>' + esc(g[lang] || g.en) + '</b><span class="mc-muted">' + esc(g.topics) + "</span></li>"; }).join("") + "</ol>";
    return '<ol class="mc-stages">' + stages.map(function (g) {
      var ms = d.milestones.filter(function (m) { return m.stage === g.id; }), done = ms.filter(function (m) { return m.learningStatus === "completed"; }).length;
      var cur = ms.filter(function (m) { return m.learningStatus === "learning" || m.learningStatus === "practicing"; }).length;
      return '<li class="' + (cur ? "is-cur" : done && done === ms.length ? "is-done" : "") + '"><span class="mc-stage-n">' + esc(t("stageN")) + " " + g.id + "</span><b>" + esc(g[lang] || g.en) + '</b><span class="mc-muted">' +
        (ms.length ? done + " / " + ms.length + " " + esc(t("ofDone")) : "—") + "</span></li>";
    }).join("") + "</ol>";
  }
  V.journal = function (d) {
    setTitle(t("journal"));
    var cats = uniq(d.journal.map(function (j) { return j.category; })), tags = uniq([].concat.apply([], d.journal.map(function (j) { return j.tags || []; })));
    view.innerHTML = '<div class="container">' + head(t("journal"), t("journal"), t("desc")) + (d.journal.length ? filters({ cats: cats, tags: tags, levels: uniq(d.journal.map(function (j) { return j.learningStage; })), langs: uniq(d.journal.map(function (j) { return j.programmingLanguage; })) }) +
      '<h2 class="pp-vh">' + esc(t("results")) + '</h2><p class="mc-count" id="mcCount" aria-live="polite"></p><div class="mc-grid" id="mcList"></div>' : empty(t("noPosts"))) + "</div>";
    if (d.journal.length) bindFilter(d.journal, journalCard, function (j) { return [tx(j.title), tx(j.summary), (j.tags || []).join(" "), j.category].join(" "); },
      function (j, f) { return (!f.cat || j.category === f.cat) && (!f.tag || (j.tags || []).indexOf(f.tag) >= 0) && (!f.level || j.learningStage === f.level) && (!f.lang || j.programmingLanguage === f.lang); });
  };
  V.videos = function (d) {
    setTitle(t("videos"));
    var s = d.settings || {};
    view.innerHTML = '<div class="container">' + head(t("videos"), t("videos"), "") +
      (s.youtubeChannelUrl ? '<p class="mc-ctas" style="margin:-6px 0 22px"><a class="btn btn-ghost" href="' + esc(s.youtubeChannelUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t("subscribe")) + " ↗</a></p>" : "") +
      (d.videos.length ? filters({ cats: uniq(d.videos.map(function (v) { return v.category; })), levels: uniq(d.videos.map(function (v) { return v.learningStage; })), tags: uniq([].concat.apply([], d.videos.map(function (v) { return v.tags || []; }))) }) +
        '<h2 class="pp-vh">' + esc(t("results")) + '</h2><p class="mc-count" id="mcCount" aria-live="polite"></p><div class="mc-grid" id="mcList"></div>' : empty(t("noVideos"))) + "</div>";
    if (d.videos.length) bindFilter(d.videos, videoCard, function (v) { return [tx(v.title), tx(v.description), (v.tags || []).join(" "), v.category].join(" "); },
      function (v, f) { return (!f.cat || v.category === f.cat) && (!f.level || v.learningStage === f.level) && (!f.tag || (v.tags || []).indexOf(f.tag) >= 0); });
  };
  V.projects = function (d) {
    setTitle(t("projects"));
    view.innerHTML = '<div class="container">' + head(t("projects"), t("projects")) + (d.projects.length ? filters({ stages: uniq(d.projects.map(function (p) { return p.stage; })) }) +
      '<h2 class="pp-vh">' + esc(t("results")) + '</h2><p class="mc-count" id="mcCount" aria-live="polite"></p><div class="mc-grid" id="mcList"></div>' : empty(t("noProjects"))) + "</div>";
    if (d.projects.length) bindFilter(d.projects, projectCard, function (p) { return [tx(p.title), tx(p.description), (p.technologyStack || []).join(" ")].join(" "); }, function (p, f) { return !f.stage || p.stage === f.stage; });
  };
  V.roadmap = function (d) {
    setTitle(t("roadmap"));
    var done = d.milestones.filter(function (m) { return m.learningStatus === "completed"; }).length, stages = d.stages && d.stages.length ? d.stages : STAGES;
    if (!d.milestones.length) { view.innerHTML = '<div class="container">' + head(t("roadmap"), t("journey")) + '<p class="mc-note">' + esc(t("noMilestones")) + "</p>" + roadmapSummary(d) + "</div>"; return; }
    var groups = stages.map(function (g) { return { g: g, ms: d.milestones.filter(function (m) { return m.stage === g.id; }) }; }).concat([{ g: null, ms: d.milestones.filter(function (m) { return !m.stage; }) }]).filter(function (x) { return x.ms.length; });
    view.innerHTML = '<div class="container">' + head(t("roadmap"), t("journey")) + '<p class="mc-progress"><b>' + done + " / " + d.milestones.length + "</b> " + esc(t("progress")) + "</p>" + roadmapSummary(d) +
      groups.map(function (x) {
        return '<section class="mc-stage-sec">' + (x.g ? '<h2><span class="mc-stage-n">' + esc(t("stageN")) + " " + x.g.id + "</span> " + esc(x.g[lang] || x.g.en) + "</h2>" : "<h2>" + esc(t("otherMs")) + "</h2>") + '<ol class="mc-timeline">' + x.ms.map(function (m) { return milestoneRow(m, d); }).join("") + "</ol></section>";
      }).join("") + "</div>";
    if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
  };
  V.snippets = function (d) {
    setTitle(t("snippets"));
    view.innerHTML = '<div class="container">' + head(t("snippets"), t("recentSnippets")) + (d.snippets.length ? filters({ cats: uniq(d.snippets.map(function (s) { return s.category; })), langs: uniq(d.snippets.map(function (s) { return s.language; })), tags: uniq([].concat.apply([], d.snippets.map(function (s) { return s.tags || []; }))) }) +
      '<h2 class="pp-vh">' + esc(t("results")) + '</h2><p class="mc-count" id="mcCount" aria-live="polite"></p><div class="mc-grid mc-grid-2" id="mcList"></div>' : empty(t("noSnippets"))) + "</div>";
    if (d.snippets.length) bindFilter(d.snippets, function (s) { return snippetCard(s); }, function (s) { return [tx(s.title), tx(s.explanation), s.code, (s.tags || []).join(" ")].join(" "); },
      function (s, f) { return (!f.cat || s.category === f.cat) && (!f.lang || s.language === f.lang) && (!f.tag || (s.tags || []).indexOf(f.tag) >= 0); });
  };
  // everything published, as one searchable list (topics index + /topics/<tag>)
  function everything(d) {
    var rows = [];
    d.journal.forEach(function (r) { rows.push({ k: "journal", r: r, text: [tx(r.title), tx(r.summary), r.category].join(" "), lang: r.programmingLanguage, level: r.learningStage, date: r.publishedAt }); });
    d.videos.forEach(function (r) { rows.push({ k: "video", r: r, text: [tx(r.title), tx(r.description), r.category].join(" "), level: r.learningStage, date: r.youtubePublishedAt || r.publishedAt }); });
    d.snippets.forEach(function (r) { rows.push({ k: "snippet", r: r, text: [tx(r.title), tx(r.explanation), r.code, r.category].join(" "), lang: r.language, date: r.publishedAt }); });
    d.projects.forEach(function (r) { rows.push({ k: "project", r: r, text: [tx(r.title), tx(r.description), (r.technologyStack || []).join(" ")].join(" "), date: r.publishedAt }); });
    rows.forEach(function (x) { x.tags = x.r.tags || []; x.text += " " + x.tags.join(" "); });
    return rows.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
  }
  function rowCard(x) { return '<li class="mc-hit"><span class="mc-chip">' + esc(t("kind_" + x.k)) + '</span> <a href="' + href(x.k, x.r.slug) + '" lang="' + txLang(x.r.title) + '">' + esc(tx(x.r.title)) + "</a>" + (x.date ? " " + isoDate(x.date) : "") + "</li>"; }
  V.topics = function (d) {
    var rows = everything(d), counts = {};
    rows.forEach(function (x) { x.tags.forEach(function (g) { counts[g] = (counts[g] || 0) + 1; }); });
    if (slug) {
      var tag = slug.toLowerCase(), hits = rows.filter(function (x) { return x.tags.indexOf(tag) >= 0; });
      setTitle("#" + tag);
      view.innerHTML = '<div class="container mc-article"><p class="mc-back"><a href="/maxcode/topics">← ' + esc(t("topics")) + "</a></p>" + head(t("topics"), "#" + tag) +
        (hits.length ? '<ul class="mc-hits">' + hits.map(rowCard).join("") + "</ul>" : empty(t("nothing"))) + "</div>";
      return;
    }
    setTitle(t("topics"));
    var tags = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
    view.innerHTML = '<div class="container">' + head(t("topics"), t("topics"), t("searchAll")) +
      (rows.length ? '<div class="mc-filters" role="search"><label class="mc-f mc-f-q"><span class="pp-vh">' + esc(t("search")) + '</span><input id="mcQ" type="search" placeholder="' + esc(t("searchAll")) + '…" autocomplete="off"/></label>' +
        '<label class="mc-f"><span class="pp-vh">' + esc(t("allTypes")) + '</span><select id="mcType"><option value="">' + esc(t("allTypes")) + "</option>" + ["journal", "video", "snippet", "project"].filter(function (k) { return rows.some(function (x) { return x.k === k; }); }).map(function (k) { return '<option value="' + k + '">' + esc(t("kind_" + k)) + "</option>"; }).join("") + "</select></label>" +
        sel("mcLang", t("allLangs"), uniq(rows.map(function (x) { return x.lang; })), function (l) { return M.LABEL[M.langOf(l)] || l; }) + sel("mcLevel", t("allLevels"), uniq(rows.map(function (x) { return x.level; })), function (l) { return lab(LEVEL, l); }) + "</div>" +
        (tags.length ? '<div class="mc-tagcloud">' + tags.map(function (g) { return '<a class="mc-chip" href="/maxcode/topics/' + encodeURIComponent(g) + '">#' + esc(g) + " <small>" + counts[g] + "</small></a>"; }).join("") + "</div>" : '<p class="mc-note">' + esc(t("noTopics")) + "</p>") +
        '<p class="mc-count" id="mcCount" aria-live="polite"></p><ul class="mc-hits" id="mcList"></ul>' : empty(t("noTopics"))) + "</div>";
    if (!rows.length) return;
    var f = { q: "", type: "", lang: "", level: "" }, list = $("#mcList"), count = $("#mcCount");
    function draw() {
      var q = f.q.toLowerCase().trim(), out = rows.filter(function (x) { return (!q || x.text.toLowerCase().indexOf(q) >= 0) && (!f.type || x.k === f.type) && (!f.lang || x.lang === f.lang) && (!f.level || x.level === f.level); });
      list.innerHTML = out.map(rowCard).join(""); count.textContent = out.length ? out.length + " / " + rows.length : t("nothing");
    }
    [["mcQ", "q", "input"], ["mcType", "type", "change"], ["mcLang", "lang", "change"], ["mcLevel", "level", "change"]].forEach(function (x) { var el = $("#" + x[0]); if (el) el.addEventListener(x[2], function () { f[x[1]] = el.value; draw(); }); });
    draw();
  };
  V.about = function (d) {
    setTitle(t("about"));
    var s = d.settings || {}, links = followLinks(s);
    view.innerHTML = '<div class="container mc-article">' + head(t("about"), "Max’s Code", t("tagline")) + '<div class="mc-prose">' + (tx(s.description) ? M.render(tx(s.description), { shift: 1 }).html : "<p>" + esc(t("aboutLead")) + "</p>") +
      "<p>" + esc(t("honest")) + "</p><p>" + esc(t("relation")) + ' <a href="/vision">' + esc(t("vision")) + ' →</a></p><p class="mc-philo">' + esc(t("philosophy")) + "</p></div>" +
      (links.length ? '<p class="mc-follow">' + links.map(function (l) { return '<a class="mc-follow-a" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.label) + " ↗</a>"; }).join("") + "</p>" : "") +
      '<p class="mc-back"><a href="/">UzLeeder ↗</a></p></div>';
  };
  function detailFrame(inner, backHref, backLabel) { return '<div class="container mc-article">' + (pv ? '<p class="mc-preview" role="status">' + esc(t("preview")) + "</p>" : "") + '<p class="mc-back"><a href="' + backHref + '">← ' + esc(backLabel) + "</a></p>" + inner + "</div>"; }
  V.journalItem = function (j) {
    setTitle(tx(j.title));
    var rel = j.related || {}, hasVideoRel = (rel.video || []).length;
    view.innerHTML = detailFrame('<article class="mc-post"><header class="mc-post-h"><p class="mc-meta">' + (j.publishedAt ? isoDate(j.publishedAt) : chip("Draft")) + (j.category ? " · " + esc(j.category) : "") + " · " + (j.readingTime || 1) + " " + esc(t("min")) +
      (j.programmingLanguage ? " · " + esc(M.LABEL[M.langOf(j.programmingLanguage)] || j.programmingLanguage) : "") + (j.learningStage ? " · " + esc(lab(LEVEL, j.learningStage)) : "") + "</p>" +
      '<h1 lang="' + txLang(j.title) + '">' + esc(tx(j.title)) + "</h1>" + (tx(j.summary) ? '<p class="mc-lede" lang="' + txLang(j.summary) + '">' + esc(tx(j.summary)) + "</p>" : "") + "</header>" +
      (j.coverImage ? '<img class="mc-post-cover" src="' + esc(j.coverImage) + '" alt="" decoding="async"/>' : "") + (j.video ? videoEmbed(j.video, tx(j.title)) : hasVideoRel ? '<p class="mc-rel"><b>▶ ' + esc(t("watch")) + ":</b> " + relLinks("video", rel.video) + "</p>" : "") +
      prose(j.content) + tagChips(j.tags) + connectedBlock(rel) +
      (j.updatedAt && j.publishedAt && j.updatedAt.slice(0, 10) !== j.publishedAt.slice(0, 10) ? '<p class="mc-meta">' + esc(t("updated")) + " " + isoDate(j.updatedAt) + "</p>" : "") +
      '<div id="mcMore"></div></article>', "/maxcode/journal", t("journal"));
    if (!pv) moreFor("journal", j);
  };
  V.videoItem = function (v) {
    setTitle(tx(v.title));
    var desc = tx(v.description);
    view.innerHTML = detailFrame('<article class="mc-post"><header class="mc-post-h"><p class="mc-meta">' + (v.youtubePublishedAt ? esc(t("onYt")) + " " + isoDate(v.youtubePublishedAt) : "") + (v.category ? " · " + esc(v.category) : "") +
      (v.learningStage ? " · " + esc(lab(LEVEL, v.learningStage)) : "") + (v.duration ? " · " + esc(v.duration) : "") + "</p>" +
      '<h1 lang="' + txLang(v.title) + '">' + esc(tx(v.title)) + "</h1></header>" + videoEmbed(v.url, tx(v.title)) +
      '<p class="mc-links"><a class="btn btn-ghost" href="' + esc(v.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t("watchYt")) + " ↗</a>" + '<span id="mcSubBtn"></span></p>' +
      (desc ? '<div class="mc-ytdesc" lang="' + txLang(v.description) + '">' + esc(desc) + "</div>" : "") + tagChips(v.tags) + connectedBlock(v.related) + '<div id="mcMore"></div></article>', "/maxcode/videos", t("videos"));
    index().then(function (d) { var s = d.settings || {}, b = $("#mcSubBtn"); if (b && s.youtubeChannelUrl) b.innerHTML = '<a class="btn btn-ghost" href="' + esc(s.youtubeChannelUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t("subscribe")) + " ↗</a>"; }).catch(function () {});
    if (!pv) moreFor("video", v);
  };
  V.projectItem = function (p) {
    setTitle(tx(p.title));
    var gal = (p.gallery || []).map(function (g) { return '<img src="' + esc(g) + '" alt="" loading="lazy" decoding="async"/>'; }).join("");
    var tl = (p.timeline || []).map(function (x) { return '<li class="mc-ms"><span class="mc-dot" aria-hidden="true"></span><div class="mc-ms-b"><p class="mc-meta">' + isoDate(x.date) + "</p><h3 lang=\"" + txLang(x.title) + '">' + esc(tx(x.title)) + "</h3>" + (tx(x.note) ? "<p>" + esc(tx(x.note)) + "</p>" : "") + "</div></li>"; }).join("");
    view.innerHTML = detailFrame('<article class="mc-post"><header class="mc-post-h"><p class="mc-meta">' + chip(lab(STAGE, p.stage), "st-" + p.stage) + "</p>" +
      '<h1 lang="' + txLang(p.title) + '">' + esc(tx(p.title)) + "</h1>" + (tx(p.description) ? '<p class="mc-lede">' + esc(tx(p.description)) + "</p>" : "") +
      '<p class="mc-links">' + (p.githubUrl ? '<a class="btn btn-ghost" href="' + esc(p.githubUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t("github")) + " ↗</a>" : "") + (p.demoUrl ? '<a class="btn btn-primary" href="' + esc(p.demoUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t("demo")) + " ↗</a>" : "") + "</p></header>" +
      (p.thumbnail ? '<img class="mc-post-cover" src="' + esc(p.thumbnail) + '" alt="" decoding="async"/>' : "") +
      ((p.technologyStack || []).length ? '<p class="mc-tags"><b>' + esc(t("stack")) + ":</b> " + p.technologyStack.map(function (s) { return chip(s); }).join("") + "</p>" : "") +
      prose(p.content) + (gal ? '<div class="mc-gallery">' + gal + "</div>" : "") + (tl ? "<h2>" + esc(t("timeline")) + '</h2><ol class="mc-timeline">' + tl + "</ol>" : "") + connectedBlock(p.related) + "</article>", "/maxcode/projects", t("projects"));
  };
  V.snippetItem = function (s) {
    setTitle(tx(s.title));
    view.innerHTML = detailFrame('<article class="mc-post"><header class="mc-post-h"><p class="mc-meta">' + chip(M.LABEL[M.langOf(s.language)] || s.language) + (s.category ? " " + chip(s.category) : "") +
      (s.tested ? " " + chip("✓ " + t("tested") + (s.testedNote ? " — " + s.testedNote : ""), "mc-ok") : "") + "</p>" +
      '<h1 lang="' + txLang(s.title) + '">' + esc(tx(s.title)) + "</h1></header>" + M.codeBlock(s.code, s.language) +
      (s.repoUrl ? '<p class="mc-links"><a class="btn btn-ghost" href="' + esc(s.repoUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t("repo")) + " ↗</a></p>" : "") +
      (tx(s.explanation) ? "<h2>" + esc(t("explanation")) + "</h2>" + prose(s.explanation) : "") + tagChips(s.tags) + connectedBlock(s.related) + "</article>", "/maxcode/snippets", t("snippets"));
  };
  // "More on this topic" (shared tags or category, not already connected) and previous / next journal entry
  function moreFor(kind, r) {
    index().then(function (d) {
      var box = $("#mcMore"); if (!box) return;
      var rel = r.related || {}, skip = {}; Object.keys(rel).forEach(function (k) { rel[k].forEach(function (x) { skip[k + ":" + x.id] = 1; }); }); skip[kind + ":" + r.id] = 1;
      var tags = r.tags || [], score = function (x) { return x.tags.filter(function (g) { return tags.indexOf(g) >= 0; }).length * 2 + (r.category && x.r.category === r.category ? 1 : 0); };
      var more = everything(d).filter(function (x) { return !skip[x.k + ":" + x.r.id] && x.r.id !== r.id; }).map(function (x) { return { x: x, s: score(x) }; }).filter(function (o) { return o.s > 0; })
        .sort(function (a, b) { return b.s - a.s; }).slice(0, 4).map(function (o) { return o.x; });
      var html = more.length ? '<section class="mc-more-sec"><h2>' + esc(t("moreTopic")) + '</h2><ul class="mc-hits">' + more.map(rowCard).join("") + "</ul></section>" : "";
      if (kind === "journal") {
        var seq = d.journal.slice().sort(function (a, b) { return String(a.publishedAt || "").localeCompare(String(b.publishedAt || "")); }), i = seq.findIndex(function (x) { return x.id === r.id; });
        var prev = i > 0 ? seq[i - 1] : null, next = i >= 0 && i < seq.length - 1 ? seq[i + 1] : null;
        if (prev || next) html += '<nav class="mc-seq" aria-label="' + esc(t("journal")) + '">' + (prev ? '<a href="' + href("journal", prev.slug) + '"><small>← ' + esc(t("prev")) + "</small>" + esc(tx(prev.title)) + "</a>" : "<span></span>") +
          (next ? '<a class="nx" href="' + href("journal", next.slug) + '"><small>' + esc(t("next")) + " →</small>" + esc(tx(next.title)) + "</a>" : "") + "</nav>";
      }
      box.innerHTML = html;
    }).catch(function () {});
  }
  function notFound() { setTitle("Not found"); view.innerHTML = '<div class="container">' + head("404", t("notFound")) + '<p><a class="btn btn-ghost" href="/maxcode">← Max’s Code</a></p></div>'; }

  /* ---------- filters (search + selects + tag chips), all client-side over the published list ---------- */
  function uniq(a) { return a.filter(Boolean).filter(function (x, i, s) { return s.indexOf(x) === i; }).sort(); }
  function sel(id, label, opts, map) { return opts.length > 1 ? '<label class="mc-f"><span class="pp-vh">' + esc(label) + '</span><select id="' + id + '"><option value="">' + esc(label) + "</option>" + opts.map(function (o) { return '<option value="' + esc(o) + '">' + esc(map ? map(o) : o) + "</option>"; }).join("") + "</select></label>" : ""; }
  function filters(o) {
    var tags = o.tags || [];
    return '<div class="mc-filters" role="search"><label class="mc-f mc-f-q"><span class="pp-vh">' + esc(t("search")) + '</span><input id="mcQ" type="search" placeholder="' + esc(t("search")) + '…" autocomplete="off"/></label>' +
      sel("mcCat", t("allCats"), o.cats || []) + sel("mcLang", t("allLangs"), o.langs || [], function (l) { return M.LABEL[M.langOf(l)] || l; }) + sel("mcLevel", t("allLevels"), o.levels || [], function (l) { return lab(LEVEL, l); }) +
      sel("mcStage", t("allStages"), o.stages || [], function (s) { return lab(STAGE, s); }) + "</div>" +
      (tags.length > 1 ? '<div class="mc-tagbar" role="group" aria-label="' + esc(t("tags")) + '">' + tags.slice(0, 24).map(function (g) { return '<button type="button" class="mc-tagbtn" data-tag="' + esc(g) + '" aria-pressed="false">#' + esc(g) + "</button>"; }).join("") + "</div>" : "");
  }
  function bindFilter(rows, card, text, match) {
    var f = { q: "", cat: "", lang: "", stage: "", level: "", tag: "" }, list = $("#mcList"), count = $("#mcCount");
    var initTag = new URLSearchParams(location.search).get("tag"); if (initTag) f.tag = initTag;
    function draw() {
      var q = f.q.toLowerCase().trim(), out = rows.filter(function (r) { return (!q || text(r).toLowerCase().indexOf(q) >= 0) && match(r, f); });
      list.innerHTML = out.length ? out.map(card).join("") : "";
      count.textContent = out.length ? out.length + " / " + rows.length : t("nothing");
      $$(".mc-tagbtn").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.tag === f.tag ? "true" : "false"); });
    }
    var on = function (id, k) { var el = $("#" + id); if (el) el.addEventListener(id === "mcQ" ? "input" : "change", function () { f[k] = el.value; draw(); }); };
    on("mcQ", "q"); on("mcCat", "cat"); on("mcLang", "lang"); on("mcStage", "stage"); on("mcLevel", "level");
    $$(".mc-tagbtn").forEach(function (b) { b.addEventListener("click", function () { f.tag = f.tag === b.dataset.tag ? "" : b.dataset.tag; draw(); }); });
    draw();
  }

  /* ---------- copy buttons (delegated; works for code added later) ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]"); if (!b) return;
    var code = b.closest(".mc-code").querySelector("code").textContent;
    var done = function (ok) { b.textContent = ok ? t("copied") : t("copy"); b.setAttribute("aria-label", ok ? t("copied") : t("copyFail")); if (!ok) b.title = t("copyFail"); setTimeout(function () { b.textContent = t("copy"); }, 1800); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(code).then(function () { done(true); }, function () { done(fallback(code)); });
    else done(fallback(code));
  });
  function fallback(text) { try { var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); var ok = document.execCommand("copy"); ta.remove(); return ok; } catch (e) { return false; } }

  /* ---------- language toggle ---------- */
  function syncLang() { root.setAttribute("lang", lang); $$("[data-uz][data-en]").forEach(function (el) { el.textContent = lang === "uz" ? el.dataset.uz : el.dataset.en; }); $$(".mc-copy").forEach(function (b) { b.textContent = t("copy"); }); $$(".mc-lang button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false"); }); }
  $$(".mc-lang button").forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.lang === lang) return; lang = b.dataset.lang; try { localStorage.setItem(LKEY, lang); } catch (e) {} syncLang(); draw(); }); });

  /* ---------- go ---------- */
  var KIND = { journal: "journal", projects: "project", snippets: "snippet", videos: "video" };
  function draw() {
    var sub = $$("#mcSub a"); sub.forEach(function (a) { a.textContent = t(a.dataset.sec); });
    var lg = $("#mcLogin span"); if (lg) lg.textContent = lang === "uz" ? "Kirish" : "Login";
    setTimeout(syncLang, 0);   // menu, footer and Copy buttons drawn with this screen follow the language too
    if ((slug && sec !== "topics") || pv) {
      var kind = pv ? pv[1].toLowerCase() : KIND[sec];
      if (!kind) return notFound();
      return (cache.item || (cache.item = item(kind))).then(function (j) {
        if (!j || !j.ok || !j.item) return notFound();
        ({ journal: V.journalItem, project: V.projectItem, snippet: V.snippetItem, video: V.videoItem })[kind](j.item);
        if (pv) { var m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m); }
      }).catch(function () { view.innerHTML = '<div class="container">' + empty(t("load")) + "</div>"; });
    }
    if (sec && !V[sec]) return notFound();
    return index().then(function (d) { (sec ? V[sec] : V.home)(d); }).catch(function () { view.innerHTML = '<div class="container">' + empty(t("load")) + "</div>"; });
  }
  syncLang(); draw();
})();
