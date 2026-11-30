// MAX'S CODE — the private learning headquarters (/maxcode/app). Owner only: reached through api/workspace.js → ln.* actions.
// The public coding journal (/maxcode, api/_lib/maxcode.js) is a separate thing and is not touched here.
//
// Storage: one JSON document per record type, ln/<type>.json = { rev, items: [...] } (Supabase Storage via store.js).
// One person writes, so a whole-type document keeps loading fast (one read per type) and makes backups trivial.
// Every write checks `rev`, so a second tab cannot silently overwrite newer data.
//
// Honesty rules (from the product brief):
//   · nothing is marked completed automatically — statuses change only when Max sets them
//   · DataCamp progress is stored separately (course.external) and never derived from MAX'S CODE progress
//   · statistics are computed in the app from saved records only
//   · no invented DataCamp lesson titles, URLs or transcripts — lessons start empty and Max adds them
const store = require("./store");
const { getJSON, putJSON } = store._raw;

class Bad extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }
const need = (c, msg, status) => { if (!c) throw new Bad(msg, status); };
const now = () => new Date().toISOString();
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const ID = /^[a-z0-9_-]{2,48}$/i;

/* ---------- field types ---------- */
const S = (v, max) => typeof v === "string" ? v.replace(/\r\n/g, "\n").slice(0, max) : typeof v === "number" ? String(v).slice(0, max) : "";
const T = {
  str: max => v => S(v, max).trim(),
  text: max => v => S(v, max),
  num: (min, max) => v => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 100) / 100)) : null; },
  bool: () => v => v === true || v === "true" || v === 1,
  enum: list => v => list.includes(v) ? v : list[0],
  date: () => v => /^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v : "",
  time: () => v => typeof v === "string" && !isNaN(Date.parse(v)) ? new Date(v).toISOString() : "",
  ref: () => v => typeof v === "string" && ID.test(v) ? v : "",
  url: () => v => { const s = S(v, 600).trim(); return /^https?:\/\/[^\s"'<>]+$/i.test(s) ? s : ""; },
  list: (n, max) => v => (Array.isArray(v) ? v : typeof v === "string" ? v.split(/\n|,(?=\s)/) : []).map(x => S(x, max).trim()).filter(Boolean).slice(0, n),
  // list of small objects with their own fields
  objs: (n, fields) => v => (Array.isArray(v) ? v : []).slice(0, n).map(o => clean(fields, o && typeof o === "object" ? o : {}, true)).filter(o => Object.values(o).some(x => x !== "" && x !== false && x !== null && !(Array.isArray(x) && !x.length)))
};
function clean(fields, src, nested) {
  const out = {};
  for (const [k, f] of Object.entries(fields)) out[k] = f(src[k]);
  if (nested && fields.id && !out.id) out.id = newId();
  return out;
}

const LESSON_STATUS = ["not_started", "in_progress", "completed", "needs_revision"];
const DIFF = ["beginner", "intermediate", "advanced"];
const STEP = { id: T.ref(), text: T.str(400), done: T.bool() };
// bilingual study note (parts A–G of the brief): Uzbek first, then English
const STUDY = {
  uz: T.text(12000), en: T.text(12000), code: T.text(8000), lines: T.text(8000), notes: T.text(4000),
  vocab: T.objs(40, { en: T.str(80), uz: T.str(120), example: T.str(200) }),
  questions: T.objs(20, { q: T.str(600), a: T.str(1200) })
};
const study = v => clean(STUDY, v && typeof v === "object" ? v : {});

const TYPES = {
  courses: {
    title: T.str(160), subtitle: T.str(300), order: T.num(0, 999), provider: T.str(60), description: T.text(4000),
    status: T.enum(["not_started", "in_progress", "completed"]), projectId: T.ref(), stageId: T.ref(),
    // progress recorded on the external platform (e.g. DataCamp), typed in by Max — never computed
    external: v => clean({ progress: T.num(0, 100), score: T.num(0, 100000), scoreMax: T.num(0, 100000), updated: T.date(), note: T.str(400) }, v && typeof v === "object" ? v : {})
  },
  chapters: {
    courseId: T.ref(), num: T.num(0, 999), title: T.str(200), summary: T.text(4000), topics: T.list(80, 160),
    status: T.enum(LESSON_STATUS), study
  },
  lessons: {
    chapterId: T.ref(), order: T.num(0, 999), title: T.str(200), videoUrl: T.url(), transcript: T.text(100000), summary: T.text(6000),
    objectives: T.list(30, 300), concepts: T.list(40, 200), status: T.enum(LESSON_STATUS),
    workflow: v => (Array.isArray(v) ? v : []).slice(0, 9).map(x => x === true),   // the 9 study steps, ticked by hand
    notes: T.text(20000), minutes: T.num(0, 100000), completedAt: T.date(), study
  },
  exercises: {
    title: T.str(200), chapterId: T.ref(), lessonId: T.ref(), projectId: T.ref(), difficulty: T.enum(DIFF), instructions: T.text(8000),
    starter: T.text(20000), stdin: T.text(4000), expected: T.text(8000), hints: T.list(10, 600),
    tests: T.objs(20, { name: T.str(160), code: T.text(4000) }), topic: T.str(120)
  },
  submissions: {
    exerciseId: T.ref(), code: T.text(40000), output: T.text(20000), passed: T.bool(), results: T.objs(20, { name: T.str(160), ok: T.bool(), msg: T.str(600) }), at: T.time()
  },
  journal: {
    category: T.enum(["concepts", "syntax", "snippets", "vocabulary", "errors", "exercise", "project", "weekly"]),
    title: T.str(200), date: T.date(), courseId: T.ref(), chapterId: T.ref(), lessonId: T.ref(), concept: T.str(300),
    uz: T.text(20000), en: T.text(20000), notes: T.text(20000), code: T.text(20000), vocab: T.text(4000), mistakes: T.text(8000),
    reflection: T.text(8000), next: T.str(400), tags: T.list(20, 40), favorite: T.bool(), body: T.text(60000)
  },
  snippets: {
    title: T.str(160), description: T.str(600), category: T.str(60), code: T.text(20000), uz: T.text(4000), en: T.text(4000),
    output: T.text(4000), chapterId: T.ref(), tags: T.list(20, 40), difficulty: T.enum(DIFF), favorite: T.bool(), starter: T.bool()
  },
  vocab: {
    en: T.str(120), uz: T.str(160), definition: T.str(600), example: T.str(400), python: T.text(1000), category: T.str(60),
    difficulty: T.enum(DIFF), status: T.enum(["new", "learning", "known"]), reviews: T.num(0, 100000), correct: T.num(0, 100000), lastReviewed: T.date()
  },
  projects: {
    num: T.num(0, 999), name: T.str(200), description: T.text(4000), objectives: T.list(30, 300), difficulty: T.enum(DIFF), courseId: T.ref(),
    concepts: T.list(40, 120), folder: T.text(4000), tasks: T.objs(80, STEP), milestones: T.objs(30, STEP), testing: T.objs(40, STEP), checklist: T.objs(40, STEP),
    code: T.text(60000), notes: T.text(20000), testResults: T.text(8000), status: T.enum(["not_started", "in_progress", "completed"]),
    repo: T.url(), reflection: T.text(8000), bonus: T.bool(), source: T.str(80)
  },
  assessments: {
    title: T.str(200), courseId: T.ref(), chapterId: T.ref(), description: T.text(2000),
    questions: T.objs(80, {
      id: T.ref(), type: T.enum(["mc", "tf", "output", "error", "complete", "function", "challenge"]), prompt: T.text(2000), code: T.text(4000),
      options: T.list(8, 400), answer: T.text(4000), explanation: T.text(2000), topic: T.str(120), chapterId: T.ref(), points: T.num(1, 100)
    })
  },
  attempts: {
    assessmentId: T.ref(), at: T.time(), score: T.num(0, 100000), max: T.num(0, 100000),
    answers: T.objs(80, { qid: T.ref(), given: T.text(4000), ok: T.bool(), selfMarked: T.bool() }), weak: T.list(40, 120)
  },
  sessions: {
    date: T.date(), minutes: T.num(1, 1440), kind: T.enum(["lesson", "video", "exercise", "project", "review", "reading", "other"]),
    courseId: T.ref(), chapterId: T.ref(), lessonId: T.ref(), note: T.str(400)
  },
  resources: { title: T.str(200), url: T.url(), kind: T.enum(["documentation", "article", "video", "book", "course", "tool", "other"]), courseId: T.ref(), notes: T.text(4000), tags: T.list(20, 40) },
  stages: {
    num: T.num(0, 99), title: T.str(160), status: T.enum(["planned", "in_progress", "completed"]), objectives: T.list(30, 300), topics: T.list(60, 160),
    prerequisites: T.list(20, 200), criteria: T.list(20, 300), courseIds: T.list(20, 48), projectIds: T.list(20, 48), assessment: T.str(400)
  }
};
const REQUIRED = { courses: "title", chapters: "title", lessons: "title", exercises: "title", journal: "title", snippets: "title", vocab: "en", projects: "name", assessments: "title", resources: "title", stages: "title", sessions: "minutes", submissions: "exerciseId", attempts: "assessmentId" };
const NAMES = Object.keys(TYPES);

// the student's own profile (My profile page): what they choose to show about themselves inside their space
const handle = v => S(v, 40).trim().replace(/^@+/, "").replace(/[^\w.-]/g, "").slice(0, 39);
const PROFILE = {
  name: T.str(60), headline: T.str(100), bio: T.text(600), goal: T.str(200), city: T.str(60),
  level: T.enum(["beginner", "intermediate", "advanced"]), color: T.enum(["accent", "blue", "green", "violet", "amber", "pink"]),
  github: handle, telegram: handle, website: T.url()
};
const SETTINGS = {
  profile: v => clean(PROFILE, v && typeof v === "object" ? v : {}),
  studyDays: T.list(7, 3), dailyMinutes: T.num(10, 600), videosPerDay: T.num(1, 10), weeklyTarget: T.num(0, 10000),
  reminders: T.bool(), reminderTime: v => /^\d{2}:\d{2}$/.test(v || "") ? v : "",
  schedule: v => { const o = {}; ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].forEach(d => { o[d] = T.list(8, 120)(v && v[d]); }); return o; },
  currentLessonId: T.ref(), currentCourseId: T.ref(), seeded: T.str(40), timer: v => clean({ startedAt: T.time(), kind: T.str(20), lessonId: T.ref() }, v && typeof v === "object" ? v : {})
};

/* ---------- storage ---------- */
// ns = "ln/" for the owner, "ln/students/<uid>/" for a student (chosen by api/workspace.js from the session, never by the client)
const NS = /^ln\/(students\/[0-9a-f-]{36}\/)?$/;
const space = ns => { ns = ns || "ln/"; need(NS.test(ns), "Bad data space", 400); return ns; };
const path = (t, ns) => space(ns) + t + ".json";
async function readType(t, ns) { need(TYPES[t], "Unknown type"); return (await getJSON(path(t, ns)).catch(() => null)) || { rev: 0, items: [] }; }
async function writeType(t, doc, rev, ns) {
  const cur = await readType(t, ns);
  if (rev !== undefined && rev !== null && rev !== cur.rev) throw new Bad("This list changed in another tab. Reload and try again.", 409);
  doc.rev = cur.rev + 1; doc.updatedAt = now();
  await putJSON(path(t, ns), doc);
  return doc;
}
async function readSettings(ns) { return (await getJSON(space(ns) + "settings.json").catch(() => null)) || {}; }

function sanitize(t, src, prev) {
  const out = clean(TYPES[t], Object.assign({}, prev || {}, src || {}));
  const req = REQUIRED[t];
  need(out[req] !== "" && out[req] !== null && out[req] !== undefined, "Please fill in: " + req);
  return out;
}

async function load(ns) {
  // a space set up with an older starter curriculum gets the newly added records (never overwriting anything)
  const was = await readSettings(ns), VERSION = require("./learn-seed").VERSION;
  if (was.seeded && was.seeded !== VERSION) {
    await seed(ns, space(ns) !== "ln/");
    await saveSettings({ seeded: VERSION }, ns);
  }
  const docs = await Promise.all(NAMES.map(t => readType(t, ns)));
  const out = { settings: await readSettings(ns), revs: {} };
  NAMES.forEach((t, i) => { out[t] = docs[i].items; out.revs[t] = docs[i].rev; });
  return out;
}
async function save(t, item, rev, ns) {
  need(TYPES[t], "Unknown type");
  need(item && typeof item === "object", "Missing item");
  const doc = await readType(t, ns);
  const i = item.id ? doc.items.findIndex(x => x.id === item.id) : -1;
  const prev = i >= 0 ? doc.items[i] : null;
  const rec = Object.assign(sanitize(t, item, prev), {
    id: prev ? prev.id : (typeof item.id === "string" && ID.test(item.id) ? item.id : newId()),
    createdAt: prev ? prev.createdAt : now(), updatedAt: now()
  });
  if (i >= 0) doc.items[i] = rec; else doc.items.push(rec);
  need(doc.items.length <= 5000, "Too many records of this type");
  const w = await writeType(t, doc, rev, ns);
  return { item: rec, rev: w.rev };
}
async function remove(t, id, rev, ns) {
  need(TYPES[t], "Unknown type");
  const doc = await readType(t, ns);
  const before = doc.items.length;
  doc.items = doc.items.filter(x => x.id !== id);
  need(doc.items.length < before, "Not found", 404);
  const w = await writeType(t, doc, rev, ns);
  return { rev: w.rev };
}
async function saveSettings(p, ns) {
  const cur = await readSettings(ns);
  const next = Object.assign({}, cur, clean(SETTINGS, Object.assign({}, cur, p || {})), { updatedAt: now() });
  await putJSON(space(ns) + "settings.json", next);
  return next;
}
async function exportAll(ns) {
  const data = await load(ns);
  delete data.revs;
  return Object.assign({ app: "MAXS-CODE", version: 1, exportedAt: now() }, data);
}
// import: "merge" upserts by id, "replace" swaps a whole type. Every record goes through the same validation.
async function importData(data, mode, ns) {
  need(data && typeof data === "object", "Nothing to import");
  const report = {};
  for (const t of NAMES) {
    if (!Array.isArray(data[t])) continue;
    need(data[t].length <= 5000, "Too many " + t);
    const doc = mode === "replace" ? { items: [] } : await readType(t, ns);
    let added = 0, updated = 0, skipped = 0;
    for (const src of data[t]) {
      try {
        const i = src && src.id ? doc.items.findIndex(x => x.id === src.id) : -1;
        const rec = Object.assign(sanitize(t, src, null), { id: src && typeof src.id === "string" && ID.test(src.id) ? src.id : newId(), createdAt: (src && T.time()(src.createdAt)) || now(), updatedAt: now() });
        if (i >= 0) { doc.items[i] = rec; updated++; } else { doc.items.push(rec); added++; }
      } catch (e) { skipped++; }
    }
    await writeType(t, doc, undefined, ns);
    report[t] = { added, updated, skipped };
  }
  if (data.settings && typeof data.settings === "object") { await saveSettings(data.settings, ns); report.settings = "updated"; }
  return report;
}
// a student's copy starts clean: Max's own platform progress and statuses are not theirs
function forStudent(t, src) {
  const r = JSON.parse(JSON.stringify(src));
  if (t === "courses") { delete r.external; r.status = "not_started"; }
  if (t === "stages" && r.status === "in_progress") r.status = "planned";
  return r;
}
// the starting curriculum (api/_lib/learn-seed.js): added once; records already there (same id) are never overwritten
async function seed(ns, student) {
  const set = await readSettings(ns);
  const SEED = require("./learn-seed");
  const report = {};
  for (const t of NAMES) {
    if (!SEED[t]) continue;
    const doc = await readType(t, ns);
    const have = new Set(doc.items.map(x => x.id));
    let added = 0;
    for (const src0 of SEED[t]) {
      if (have.has(src0.id)) continue;
      const src = student ? forStudent(t, src0) : src0;
      doc.items.push(Object.assign(sanitize(t, src, null), { id: src.id, createdAt: now(), updatedAt: now() }));
      added++;
    }
    if (added) await writeType(t, doc, undefined, ns);
    report[t] = added;
  }
  if (!set.seeded) await saveSettings(Object.assign({}, SEED.settings, { seeded: SEED.VERSION }), ns);
  return report;
}

module.exports = { Bad, TYPES: NAMES, load, save, remove, saveSettings, exportAll, importData, seed, _clean: clean, _T: T };
