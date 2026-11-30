/* MAX'S CODE — views. Every number shown is computed from saved records (MX.metrics); nothing is invented. */
(function () {
  "use strict";
  var MX = window.MX, S = MX.S, M = MX.metrics, $ = MX.$, $$ = MX.$$, esc = MX.esc, ico = MX.ico, V = MX.views, TT = MX.titles;
  // Uzbek fields follow the 2026 alphabet (uz-latin.js); the saved text itself is not changed
  var UZ = function (s) { return window.UZL ? UZL.text(String(s == null ? "" : s)) : s; }, UZH = function (h) { return window.UZL ? UZL.html(h) : h; };

  /* ---------- shared pieces ---------- */
  var STATUS = { not_started: ["Not started", ""], in_progress: ["In progress", "info"], completed: ["Completed", "ok"], needs_revision: ["Needs revision", "warn"], planned: ["Planned", "violet"], new: ["New", ""], learning: ["Learning", "info"], known: ["Known", "ok"] };
  var pill = function (s) { var x = STATUS[s] || [s, ""]; return '<span class="pill ' + x[1] + '"><i></i>' + esc(x[0]) + "</span>"; };
  var bar = function (p, cls) { return '<div class="bar ' + (cls || "") + '" role="progressbar" aria-valuenow="' + MX.pct(p) + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + MX.pct(p) + '%"></i></div>'; };
  var ring = function (p) { return '<div class="ring" style="--p:' + MX.pct(p) + '" data-label="' + MX.pct(p) + '%"></div>'; };
  var head = function (eyebrow, title, sub, actions) { return '<div class="head"><div>' + (eyebrow ? '<div class="eyebrow">' + esc(eyebrow) + "</div>" : "") + "<h1>" + esc(title) + "</h1>" + (sub ? "<p>" + sub + "</p>" : "") + '</div><div class="row">' + (actions || "") + "</div></div>"; };
  var empty = function (title, text, btn) { return '<div class="empty"><b>' + esc(title) + "</b>" + esc(text) + (btn ? "<div>" + btn + "</div>" : "") + "</div>"; };
  var diffPill = function (d) { return '<span class="pill ' + ({ beginner: "ok", intermediate: "info", advanced: "violet" })[d] + '">' + esc(d || "") + "</span>"; };
  var courseName = function (id) { var c = MX.get("courses", id); return c ? c.title : ""; };
  var chapterName = function (id) { var c = MX.get("chapters", id); return c ? "Ch " + c.num + " · " + c.title : ""; };
  var stat = function (k, v, s, icon) { return '<div class="card stat"><div class="k">' + (icon ? ico(icon) : "") + esc(k) + '</div><div class="v">' + v + "</div>" + (s ? '<div class="s">' + s + "</div>" : "") + "</div>"; };
  var on = function (root, sel, ev, fn) { $$(sel, root).forEach(function (el) { el.addEventListener(ev, function (e) { fn(e, el); }); }); };
  var searchBox = function (ph, val) { return '<div class="search">' + ico("search") + '<input class="input" data-search placeholder="' + esc(ph) + ' ( / )" value="' + esc(val || "") + '" aria-label="' + esc(ph) + '"></div>'; };
  var match = function (q, parts) { q = (q || "").toLowerCase().trim(); return !q || parts.join(" ").toLowerCase().indexOf(q) >= 0; };
  var UI = {};                                                 // per-view UI state kept between renders (filters, tabs)
  MX.ui = UI;

  // the bilingual study note — parts A–G, Uzbek always first
  function studyHtml(st, opts) {
    st = st || {}; opts = opts || {};
    var has = st.uz || st.en || st.code;
    if (!has) return '<div class="placeholder"><b>No explanation yet.</b> Add the Uzbek and English explanation, a code example, vocabulary, notes and questions' + (opts.editBtn ? " — " + opts.editBtn : ".") + "</div>";
    var part = function (L, title, body, extra) { return body ? '<section class="part"><header><span class="letter">' + L + "</span><h3>" + title + "</h3>" + (extra || "") + '</header><div class="body">' + body + "</div></section>" : ""; };
    return '<div class="stack">' +
      part("A", UZ("O‘zbekcha tushuntirish"), st.uz ? '<div class="prose">' + UZH(MX.md(st.uz)) + "</div>" : "", '<span class="lang">UZ</span>') +
      part("B", "English explanation", st.en ? '<div class="prose">' + MX.md(st.en) + "</div>" : "", '<span class="lang">EN</span>') +
      part("C", "Code example", st.code ? MX.code(st.code) + '<div class="row"><button class="btn sm" data-try="' + esc(st.code) + '">' + ico("play") + "Try it in the Coding Lab</button><button class=\"btn sm ghost\" data-copy=\"" + esc(st.code) + '">' + ico("copy") + "Copy</button></div>" : "") +
      part("D", "Line by line", st.lines ? '<div class="prose">' + esc(st.lines).replace(/\n/g, "<br>") + "</div>" : "") +
      part("E", "Vocabulary", (st.vocab || []).length ? '<table class="table"><thead><tr><th>English</th><th>" + UZ("O‘zbekcha") + "</th><th>Example</th></tr></thead><tbody>' + st.vocab.map(function (v) { return "<tr><td><b>" + esc(v.en) + "</b></td><td>" + esc(UZ(v.uz)) + "</td><td><code>" + esc(v.example) + "</code></td></tr>"; }).join("") + "</tbody></table>" : "") +
      part("F", "Essential notes", st.notes ? '<div class="prose" style="white-space:pre-line">' + esc(st.notes) + "</div>" : "") +
      part("G", "Knowledge check", (st.questions || []).length ? st.questions.map(function (q) { return '<details class="qa"><summary>' + esc(q.q) + "</summary><div>" + esc(q.a || "—") + "</div></details>"; }).join("") : "") +
      "</div>";
  }
  function wireStudy(root) {
    on(root, "[data-try]", "click", function (e, b) { UI.labCode = b.dataset.try; MX.go("lab"); });
    on(root, "[data-copy]", "click", function (e, b) { MX.copy(b.dataset.copy); });
  }

  /* =====================================================================  OVERVIEW */
  V.overview = function (v) {
    var D = S.data;
    if (!D.courses.length && !D.chapters.length) {
      var student = S.role === "student";
      v.innerHTML = head("MAX'S CODE", "Welcome" + (MX.firstName() ? ", " + MX.firstName() : "") + ".", "Every concept you understand brings you closer to becoming an engineer.") +
        '<div class="card glass"><h2>Set up your learning headquarters</h2><p class="muted">This adds the Python program as your starting point: 4 Python courses with 13 chapters (topics, examples and Uzbek + English study notes), the 12-stage roadmap, 6 projects including the DataCamp bonus project, 36 vocabulary words, 22 starter snippets, practice exercises and a Course 1 revision check.</p>' +
        '<p class="muted">' + (student ? "Everything starts at zero and is private to you — your progress, journal and code are only yours." : "Course 1 keeps your recorded DataCamp progress (77%, assessment 100/200).") + " Nothing is marked as completed. Lessons, video links and transcripts are added by you.</p><button class=\"btn primary\" id=\"seed\">" + ico("plus") + "Set up my curriculum</button></div>";
      $("#seed").onclick = function (e) { e.target.disabled = true; MX.api("ln.seed").then(function () { MX.toast("Your curriculum is ready.", "ok"); return MX.reload(); }).catch(function (err) { MX.toast(err.message, "err"); e.target.disabled = false; }); };
      return;
    }
    var lesson = M.currentLesson(), chap = M.currentChapter(), course = M.currentCourse();
    var lessonsDone = D.lessons.filter(function (l) { return l.status === "completed"; }).length;
    var projDone = D.projects.filter(function (p) { return p.status === "completed"; }).length;
    var streak = M.streak(), minutes = M.minutes();
    var cont;
    if (lesson) {
      var lch = MX.get("chapters", lesson.chapterId), lc = lch && MX.get("courses", lch.courseId), cp = lch ? M.chapterProgress(lch) : 0;
      cont = '<div class="row between"><div><div class="eyebrow">Continue learning</div><h2 style="margin-top:6px">' + esc(lesson.title) + '</h2><div class="muted small">' + esc(lc ? lc.title : "") + " · " + esc(chapterName(lesson.chapterId)) + "</div></div>" + ring(cp) + "</div>" +
        '<div class="row" style="margin-top:14px"><a class="btn primary" href="#/lesson/' + lesson.id + '">' + ico("play") + "Continue</a>" + pill(lesson.status) + "</div>";
    } else if (chap) {
      cont = '<div class="row between"><div><div class="eyebrow">Continue learning</div><h2 style="margin-top:6px">' + esc(chapterName(chap.id)) + '</h2><div class="muted small">' + esc(course ? course.title : "") + '</div></div>' + ring(M.chapterProgress(chap)) + "</div>" +
        '<p class="muted small" style="margin-top:10px">No lessons are added to this chapter yet. Add the lessons from your course to track them one by one.</p><div class="row"><a class="btn primary" href="#/chapter/' + chap.id + '">' + ico("arrow") + "Open chapter</a></div>";
    } else cont = empty("Nothing in progress", "Pick a course to start.", '<a class="btn" href="#/courses">Courses</a>');
    v.innerHTML = head("Overview", "Welcome back" + (MX.firstName() ? ", " + MX.firstName() : "") + ".","Every concept you understand brings you closer to becoming an engineer.", '<a class="btn" href="#/journals/new">' + ico("journals") + 'New journal entry</a><a class="btn primary" href="#/lab">' + ico("lab") + "Coding Lab</a>") +
      '<div class="grid g4 keep2">' +
      stat("Roadmap progress", MX.pct(M.overall()) + "%", bar(M.overall(), "thin"), "roadmap") +
      stat("Current course", esc(course ? course.title.replace(" for Developers", "") : "—"), course ? MX.pct(M.courseProgress(course)) + "% in MAX'S CODE" : "", "courses") +
      stat("Current chapter", esc(chap ? "Ch " + chap.num : "—"), chap ? esc(chap.title) : "", "book") +
      stat("Lessons completed", lessonsDone + '<span class="faint" style="font-size:14px"> / ' + D.lessons.length + "</span>", D.lessons.length ? "" : "add lessons to track them", "videos") +
      stat("Study time", MX.mins(minutes), MX.mins(M.minutes(weekStart())) + " this week", "clock") +
      stat("Learning streak", streak + (streak === 1 ? " day" : " days"), streak ? "keep it going" : "start today", "flame") +
      stat("Exercises solved", M.solved().length + '<span class="faint" style="font-size:14px"> / ' + D.exercises.length + "</span>", "", "lab") +
      stat("Projects · Journal", projDone + " · " + D.journal.length, "projects completed · journal entries", "projects") + "</div>" +
      '<div class="grid g-side" style="margin-top:14px"><div class="stack"><div class="card glass">' + cont + "</div>" + missionHtml() + "</div>" +
      '<div class="stack"><div class="card"><h2>Upcoming milestones</h2>' + milestonesHtml() + '</div><div class="card"><h2>Recent activity</h2>' + recentHtml() + "</div></div></div>";
    wireMission(v);
  };
  TT.overview = function () { return ["Overview"]; };
  function weekStart() { var d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return MX.dayKey(d); }
  var DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], DAY_NAMES = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };
  // today's mission: the plan for today from Settings; each item is ticked automatically only when a matching record exists today
  function missionHtml() {
    var today = MX.today(), dk = DAYS[new Date().getDay()], plan = (S.settings.schedule || {})[dk] || [], studyDay = (S.settings.studyDays || []).indexOf(dk) >= 0;
    var D = S.data, done = {
      lesson: D.lessons.some(function (l) { return l.completedAt === today; }) || D.sessions.some(function (s) { return s.date === today && (s.kind === "lesson" || s.kind === "video"); }),
      code: D.submissions.some(function (s) { return s.at && MX.dayKey(s.at) === today; }) || D.sessions.some(function (s) { return s.date === today && s.kind === "exercise"; }),
      journal: D.journal.some(function (j) { return j.date === today; }),
      review: D.attempts.some(function (a) { return MX.dayKey(a.at) === today; }) || D.sessions.some(function (s) { return s.date === today && s.kind === "review"; }),
      project: D.sessions.some(function (s) { return s.date === today && s.kind === "project"; })
    };
    var kindOf = function (t) { t = t.toLowerCase(); return /journal|notes/.test(t) ? "journal" : /exercise|coding|practice|debug/.test(t) ? "code" : /revision|review|check/.test(t) ? "review" : /project/.test(t) ? "project" : /lesson|video/.test(t) ? "lesson" : ""; };
    var items = plan.map(function (t) { var k = kindOf(t); return { text: t, done: k ? done[k] : false, auto: !!k }; });
    if (studyDay && !plan.some(function (t) { return kindOf(t) === "journal"; })) items.push({ text: "Update your journal", done: done.journal, auto: true });
    var weak = M.weak()[0];
    if (weak) items.push({ text: "Review: " + weak.topic, done: done.review, auto: true, href: weak.chapterId ? "#/chapter/" + weak.chapterId : "" });
    return '<div class="card"><div class="card-head"><h2>Today\'s mission</h2><span class="muted small">' + DAY_NAMES[dk] + (studyDay ? "" : " · rest day") + '</span></div>' +
      (items.length ? '<div class="list">' + items.map(function (it) { return '<div class="check' + (it.done ? " done" : "") + '"><input type="checkbox" disabled' + (it.done ? " checked" : "") + ' aria-label="' + esc(it.text) + '"><span>' + (it.href ? '<a href="' + it.href + '">' + esc(it.text) + "</a>" : esc(it.text)) + "</span></div>"; }).join("") + "</div>" +
        '<p class="small faint" style="margin:8px 0 0">Ticks appear when you complete a lesson, run an exercise, write a journal entry or log a session today.</p>' : '<p class="muted">Nothing planned for today. Change your weekly plan in <a href="#/settings">Settings</a>.</p>') + "</div>";
  }
  function wireMission() {}
  function milestonesHtml() {
    var out = [];
    var ch = M.currentChapter(); if (ch) { var next = M.chaptersOf(ch.courseId).find(function (c) { return c.num > ch.num && M.chapterProgress(c) < 1; }); if (next) out.push(['<a href="#/chapter/' + next.id + '">' + esc(chapterName(next.id)) + "</a>", "Next chapter"]); }
    S.data.projects.filter(function (p) { return p.status !== "completed"; }).sort(function (a, b) { return (a.bonus ? 99 : a.num) - (b.bonus ? 99 : b.num); }).slice(0, 2).forEach(function (p) { var t = p.tasks || [], d = t.filter(function (x) { return x.done; }).length; out.push(['<a href="#/project/' + p.id + '">' + esc(p.name) + "</a>", "Project · " + d + "/" + t.length + " tasks"]); });
    S.data.assessments.forEach(function (a) { var at = S.data.attempts.filter(function (x) { return x.assessmentId === a.id; }); out.push(['<a href="#/take/' + a.id + '">' + esc(a.title) + "</a>", at.length ? "Best: " + Math.max.apply(null, at.map(function (x) { return Math.round(x.score / x.max * 100); })) + "%" : "Not taken yet"]); });
    return out.length ? '<div class="list">' + out.slice(0, 5).map(function (o) { return '<div class="item"><div class="grow"><div class="t">' + o[0] + '</div><div class="d">' + o[1] + "</div></div></div>"; }).join("") + "</div>" : '<p class="muted">No milestones yet.</p>';
  }
  function recentHtml() {
    var D = S.data, ev = [];
    D.lessons.forEach(function (l) { if (l.completedAt) ev.push([l.updatedAt, "videos", "Completed lesson", l.title, "#/lesson/" + l.id]); });
    D.journal.forEach(function (j) { ev.push([j.updatedAt, "journals", "Journal", j.title, "#/journal/" + j.id]); });
    D.submissions.forEach(function (s) { var e = MX.get("exercises", s.exerciseId); ev.push([s.at, "lab", s.passed ? "Solved" : "Practiced", e ? e.title : "Exercise", e ? "#/exercise/" + e.id : "#/lab"]); });
    D.sessions.forEach(function (s) { ev.push([s.createdAt, "clock", "Study session · " + MX.mins(s.minutes), s.note || s.kind, "#/analytics"]); });
    D.attempts.forEach(function (a) { var as = MX.get("assessments", a.assessmentId); ev.push([a.at, "assess", "Assessment · " + a.score + "/" + a.max, as ? as.title : "", "#/result/" + a.id]); });
    D.projects.forEach(function (p) { if (p.status !== "not_started") ev.push([p.updatedAt, "projects", "Project updated", p.name, "#/project/" + p.id]); });
    ev.sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); });
    return ev.length ? '<div class="list">' + ev.slice(0, 7).map(function (e) { return '<a class="item" href="' + e[4] + '"><span class="num">' + ico(e[1]) + '</span><div class="grow"><div class="t">' + esc(e[3]) + '</div><div class="d">' + esc(e[2]) + " · " + MX.ago(e[0]) + "</div></div></a>"; }).join("") + "</div>" : '<p class="muted">Your activity will appear here as you study.</p>';
  }

  /* =====================================================================  ROADMAP */
  V.roadmap = function (v) {
    var st = S.data.stages.slice().sort(MX.byOrder);
    v.innerHTML = head("Learning Roadmap", "From Python fundamentals to production engineering", "Stage progress comes from your courses in MAX'S CODE. Future stages stay “planned” until you start them.", '<button class="btn" id="addStage">' + ico("plus") + "Add stage</button>") +
      '<div class="road">' + st.map(function (s) {
        var p = M.stageProgress(s), cs = (s.courseIds || []).map(function (id) { return MX.get("courses", id); }).filter(Boolean), ps = (s.projectIds || []).map(function (id) { return MX.get("projects", id); }).filter(Boolean);
        var ex = S.data.exercises.filter(function (e) { var ch = MX.get("chapters", e.chapterId); return ch && (s.courseIds || []).indexOf(ch.courseId) >= 0; }).length;
        var lessons = S.data.lessons.filter(function (l) { var ch = MX.get("chapters", l.chapterId); return ch && (s.courseIds || []).indexOf(ch.courseId) >= 0; }).length;
        return '<div class="stage ' + s.status + '"><div class="dot">' + String(s.num).padStart(2, "0") + '</div><div class="card pad-s"><div class="row between"><div><div class="eyebrow">Stage ' + String(s.num).padStart(2, "0") + "</div><h3 style=\"margin-top:4px\">" + esc(s.title) + '</h3></div><div class="row">' + pill(s.status) + '<button class="btn sm ghost icon" data-edit="' + s.id + '" aria-label="Edit stage">' + ico("edit") + "</button></div></div>" +
          (cs.length ? '<div style="margin:10px 0 4px">' + bar(p) + '</div><div class="small muted">' + MX.pct(p) + "% · " + lessons + " lessons · " + ex + " exercises</div>" : "") +
          '<details style="margin-top:8px"><summary class="small muted" style="cursor:pointer">Objectives, topics and completion criteria</summary><div class="grid g2" style="margin-top:10px">' +
          listBlock("Learning objectives", s.objectives) + listBlock("Topics", s.topics) + listBlock("Prerequisites", s.prerequisites) + listBlock("Completion criteria", s.criteria) +
          '<div><div class="small faint">Courses</div>' + (cs.length ? cs.map(function (c) { return '<a href="#/course/' + c.id + '">' + esc(c.title) + "</a>"; }).join("<br>") : '<span class="faint small">—</span>') + "</div>" +
          '<div><div class="small faint">Projects</div>' + (ps.length ? ps.map(function (x) { return '<a href="#/project/' + x.id + '">' + esc(x.name) + "</a>"; }).join("<br>") : '<span class="faint small">—</span>') + "</div>" +
          (s.assessment ? '<div class="full"><div class="small faint">Assessment</div>' + esc(s.assessment) + "</div>" : "") + "</div></details></div></div>";
      }).join("") + "</div>";
    on(v, "[data-edit]", "click", function (e, b) { MX.form("stages", MX.get("stages", b.dataset.edit), { title: "Edit stage" }); });
    $("#addStage").onclick = function () { MX.form("stages", { num: st.length + 1, status: "planned" }, { title: "New stage" }); };
  };
  function listBlock(t, arr) { return "<div><div class=\"small faint\">" + esc(t) + "</div>" + ((arr || []).length ? '<ul style="margin:4px 0;padding-left:18px">' + arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : '<span class="faint small">—</span>') + "</div>"; }

  /* =====================================================================  COURSES */
  V.courses = function (v) {
    var cs = S.data.courses.slice().sort(MX.byOrder);
    v.innerHTML = head("Courses", "Your courses", "MAX'S CODE progress comes from the lessons you complete here. Progress on DataCamp is recorded separately — completing one never changes the other.", '<button class="btn primary" id="addCourse">' + ico("plus") + "New course</button>") +
      (cs.length ? '<div class="grid g2">' + cs.map(courseCard).join("") + "</div>" : empty("No courses yet", "Create your first course.", ""));
    $("#addCourse").onclick = function () { MX.form("courses", { order: cs.length + 1, status: "not_started", provider: "DataCamp" }, { title: "New course" }); };
  };
  function courseCard(c) {
    var chs = M.chaptersOf(c.id), p = M.courseProgress(c), ext = c.external || {};
    return '<a class="card" href="#/course/' + c.id + '" style="color:inherit;text-decoration:none;display:block"><div class="row between"><span class="eyebrow">Course ' + (c.order || "") + (c.provider ? " · " + esc(c.provider) : "") + "</span>" + pill(c.status) + '</div><h2 style="margin:8px 0 4px">' + esc(c.title) + '</h2><p class="muted small">' + esc(c.description || "") + "</p>" +
      '<div class="small muted row between" style="margin-top:10px"><span>MAX\'S CODE</span><span>' + MX.pct(p) + "%</span></div>" + bar(p) +
      (ext.progress != null ? '<div class="small muted row between" style="margin-top:8px"><span>' + esc(c.provider || "Platform") + " (recorded)</span><span>" + ext.progress + "%" + (ext.scoreMax ? " · score " + ext.score + "/" + ext.scoreMax : "") + "</span></div>" + bar(ext.progress / 100, "ok") : "") +
      '<div class="small faint" style="margin-top:10px">' + chs.length + " chapters · " + chs.reduce(function (n, ch) { return n + M.lessonsOf(ch.id).length; }, 0) + " lessons</div></a>";
  }
  V.course = function (v, r) {
    var c = MX.get("courses", r.id); if (!c) return V.notfound(v);
    var chs = M.chaptersOf(c.id), ext = c.external || {}, proj = MX.get("projects", c.projectId), asm = S.data.assessments.filter(function (a) { return a.courseId === c.id; });
    v.innerHTML = head("Course " + (c.order || "") + (c.provider ? " · " + c.provider : ""), c.title, esc(c.description || ""), '<button class="btn" id="edit">' + ico("edit") + 'Edit course</button><button class="btn primary" id="addCh">' + ico("plus") + "Add chapter</button>") +
      '<div class="grid g-side"><div class="card"><h2>Chapters</h2>' + (chs.length ? '<div class="list">' + chs.map(function (ch) {
        var p = M.chapterProgress(ch), n = M.lessonsOf(ch.id).length;
        return '<a class="item" href="#/chapter/' + ch.id + '"><span class="num ' + (p >= 1 ? "ok" : p > 0 ? "on" : "") + '">' + ch.num + '</span><div class="grow"><div class="t">' + esc(ch.title) + '</div><div class="d">' + (ch.topics || []).length + " topics · " + n + " lessons</div></div><div style=\"width:120px\" class=\"hide-m\">" + bar(p, "thin") + "</div></a>";
      }).join("") + "</div>" : empty("No chapters", "Add the chapters of this course.")) + "</div>" +
      '<div class="stack"><div class="card"><h2>Progress</h2><div class="small muted row between"><span>MAX\'S CODE</span><b>' + MX.pct(M.courseProgress(c)) + "%</b></div>" + bar(M.courseProgress(c)) +
      '<div class="hr"></div><div class="small muted">' + esc(c.provider || "Course platform") + ' — recorded by you</div><div class="row between" style="margin-top:6px"><span>Progress</span><b>' + (ext.progress != null ? ext.progress + "%" : "—") + '</b></div><div class="row between"><span>Assessment</span><b>' + (ext.scoreMax ? ext.score + " / " + ext.scoreMax : "—") + "</b></div>" + (ext.note ? '<p class="small faint" style="margin-top:8px">' + esc(ext.note) + "</p>" : "") +
      '<button class="btn sm" id="ext" style="margin-top:8px">' + ico("edit") + "Update recorded progress</button></div>" +
      (proj ? '<div class="card"><h2>Course project</h2><a class="item" href="#/project/' + proj.id + '"><span class="num">' + ico("projects") + '</span><div class="grow"><div class="t">' + esc(proj.name) + '</div><div class="d">' + pill(proj.status) + "</div></div></a></div>" : "") +
      (asm.length ? '<div class="card"><h2>Assessments</h2>' + asm.map(function (a) { return '<a class="item" href="#/take/' + a.id + '"><span class="num">' + ico("assess") + '</span><div class="grow"><div class="t">' + esc(a.title) + '</div><div class="d">' + (a.questions || []).length + " questions</div></div></a>"; }).join("") + "</div>" : "") + "</div></div>";
    $("#edit").onclick = function () { MX.form("courses", c, { title: "Edit course" }); };
    $("#ext").onclick = function () { MX.form("courses", c, { title: "Recorded progress on " + (c.provider || "the course platform"), fields: MX.FORMS.courses.slice(5) }); };
    $("#addCh").onclick = function () { MX.form("chapters", { courseId: c.id, num: (chs.length ? chs[chs.length - 1].num : 0) + 1, status: "not_started" }, { title: "New chapter" }); };
  };
  TT.course = function (r) { var c = MX.get("courses", r.id); return [["Courses", "courses"], c ? c.title : "Course"]; };

  /* =====================================================================  CHAPTER */
  V.chapter = function (v, r) {
    var ch = MX.get("chapters", r.id); if (!ch) return V.notfound(v);
    var c = MX.get("courses", ch.courseId), ls = M.lessonsOf(ch.id), exs = S.data.exercises.filter(function (e) { return e.chapterId === ch.id; }), sn = S.data.snippets.filter(function (s) { return s.chapterId === ch.id; });
    var tab = UI.chTab || "study";
    v.innerHTML = head((c ? c.title : "") + " · Chapter " + ch.num, ch.title, "", '<button class="btn" id="edit">' + ico("edit") + 'Edit chapter</button><button class="btn" id="editStudy">' + ico("book") + 'Edit study notes</button><button class="btn primary" id="addL">' + ico("plus") + "Add lesson</button>") +
      '<div class="grid g-side"><div class="stack"><div class="tabs" role="tablist">' + [["study", "Study notes"], ["lessons", "Lessons (" + ls.length + ")"], ["practice", "Practice (" + exs.length + ")"]].map(function (t) { return '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + "</div>" +
      '<div id="tabBody"></div></div><div class="stack"><div class="card"><h2>Progress</h2>' + bar(M.chapterProgress(ch)) + '<div class="small muted" style="margin-top:6px">' + MX.pct(M.chapterProgress(ch)) + "% · " + (ls.length ? ls.filter(function (l) { return l.status === "completed"; }).length + " of " + ls.length + " lessons completed" : "no lessons yet — status: " + (MX.LESSON_STATUS.find(function (s) { return s[0] === ch.status; }) || [0, ch.status])[1]) + "</div>" +
      (ls.length ? "" : '<div class="row" style="margin-top:10px"><select class="input" id="chStatus" aria-label="Chapter status" style="width:auto">' + MX.LESSON_STATUS.map(function (s) { return '<option value="' + s[0] + '"' + (ch.status === s[0] ? " selected" : "") + ">" + s[1] + "</option>"; }).join("") + "</select></div>") +
      '</div><div class="card"><h2>Topics</h2><div class="chips">' + (ch.topics || []).map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("") + "</div></div>" +
      (sn.length ? '<div class="card"><h2>Related snippets</h2>' + sn.map(function (s) { return '<a class="item" href="#/snippets?' + s.id + '" data-sn="' + s.id + '"><span class="num">' + ico("snippets") + '</span><div class="grow"><div class="t">' + esc(s.title) + "</div></div></a>"; }).join("") + "</div>" : "") + "</div></div>";
    var body = $("#tabBody");
    if (tab === "study") { body.innerHTML = studyHtml(ch.study, { editBtn: "use “Edit study notes”." }); wireStudy(body); }
    if (tab === "lessons") body.innerHTML = '<div class="card">' + (ls.length ? '<div class="list">' + ls.map(function (l, i) { return '<a class="item" href="#/lesson/' + l.id + '"><span class="num ' + (l.status === "completed" ? "ok" : l.status === "in_progress" ? "on" : "") + '">' + (i + 1) + '</span><div class="grow"><div class="t">' + esc(l.title) + '</div><div class="d">' + (l.videoUrl ? "Video · " : "") + ((l.workflow || []).filter(Boolean).length) + "/9 study steps</div></div>" + pill(l.status) + "</a>"; }).join("") + "</div>" :
      empty("No lessons yet", "Add each lesson from your course with its real title and, if you have it, the video link and transcript.", '<button class="btn primary" data-addl>' + ico("plus") + "Add lesson</button>")) + "</div>";
    if (tab === "practice") body.innerHTML = '<div class="card">' + (exs.length ? '<div class="list">' + exs.map(exerciseItem).join("") + "</div>" : empty("No exercises yet", "Create one for this chapter.")) + '<div class="row" style="margin-top:10px"><button class="btn" data-addex>' + ico("plus") + "New exercise</button></div></div>";
    on(v, "[data-tab]", "click", function (e, b) { UI.chTab = b.dataset.tab; MX.render(); });
    $("#edit").onclick = function () { MX.form("chapters", ch, { title: "Edit chapter" }); };
    $("#editStudy").onclick = function () { MX.form("chapters", ch, { title: "Study notes — Chapter " + ch.num, fields: MX.FORMS.study }); };
    var addL = function () { MX.form("lessons", { chapterId: ch.id, order: ls.length + 1, status: "not_started" }, { title: "New lesson" }).then(function (l) { MX.go("lesson/" + l.id); }); };
    $("#addL").onclick = addL; on(v, "[data-addl]", "click", addL);
    on(v, "[data-addex]", "click", function () { MX.form("exercises", { chapterId: ch.id, difficulty: "beginner" }, { title: "New exercise" }); });
    on(v, "[data-sn]", "click", function (e, b) { e.preventDefault(); UI.snQ = MX.get("snippets", b.dataset.sn).title; MX.go("snippets"); });
    var cs = $("#chStatus"); if (cs) cs.onchange = function () { MX.save("chapters", { id: ch.id, status: cs.value }).then(MX.render); };
  };
  TT.chapter = function (r) { var ch = MX.get("chapters", r.id), c = ch && MX.get("courses", ch.courseId); return [["Courses", "courses"], c ? [c.title, "course/" + c.id] : "", ch ? "Chapter " + ch.num : "Chapter"].filter(Boolean); };
  function exerciseItem(e) {
    var subs = S.data.submissions.filter(function (s) { return s.exerciseId === e.id; }), solved = subs.some(function (s) { return s.passed; });
    return '<a class="item" href="#/exercise/' + e.id + '"><span class="num ' + (solved ? "ok" : subs.length ? "on" : "") + '">' + ico(solved ? "check" : "lab") + '</span><div class="grow"><div class="t">' + esc(e.title) + '</div><div class="d">' + esc(chapterName(e.chapterId)) + (e.topic ? " · " + esc(e.topic) : "") + "</div></div>" + diffPill(e.difficulty) + "</a>";
  }

  /* =====================================================================  LESSON (video study workflow) */
  var WORKFLOW = ["Watch the video", "Understand the concept", "Read the explanation", "Review the code", "Reproduce the code", "Experiment with the code", "Complete exercises", "Write journal notes", "Knowledge check"];
  function embed(url) {
    var y = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/.exec(url || "");
    if (y) return '<div style="position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;background:#000"><iframe src="https://www.youtube-nocookie.com/embed/' + y[1] + '" title="Lesson video" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>';
    if (/\.(mp4|webm)(\?|$)/i.test(url || "")) return '<video src="' + esc(url) + '" controls style="width:100%;border-radius:12px;background:#000"></video>';
    if (url) return '<a class="card glass row" href="' + esc(url) + '" target="_blank" rel="noopener" style="text-decoration:none">' + ico("play") + '<div class="grow"><b>Open the lesson video</b><div class="small muted">' + esc(url) + "</div></div>" + ico("arrow") + "</a>";
    return '<div class="placeholder"><b>No video link.</b> Add the lesson URL with “Edit lesson”.</div>';
  }
  V.lesson = function (v, r) {
    var l = MX.get("lessons", r.id); if (!l) return V.notfound(v);
    var ch = MX.get("chapters", l.chapterId), wf = (l.workflow || []).slice(); while (wf.length < 9) wf.push(false);
    var exs = S.data.exercises.filter(function (e) { return e.lessonId === l.id || (!e.lessonId && e.chapterId === l.chapterId); });
    var tab = UI.lTab || "learn";
    v.innerHTML = head(chapterName(l.chapterId), l.title, "", '<select class="input" id="lst" aria-label="Lesson status" style="width:auto">' + MX.LESSON_STATUS.map(function (s) { return '<option value="' + s[0] + '"' + (l.status === s[0] ? " selected" : "") + ">" + s[1] + "</option>"; }).join("") + '</select><button class="btn" id="edit">' + ico("edit") + 'Edit lesson</button><button class="btn" id="del">' + ico("trash") + "</button>") +
      '<div class="card pad-s" style="margin-bottom:14px"><div class="row between" style="margin-bottom:8px"><b class="small">Study workflow</b><span class="small muted">' + wf.filter(Boolean).length + "/9 · tick each step yourself</span></div><div class=\"steps\">" + WORKFLOW.map(function (w, i) { return '<button class="step" data-step="' + i + '" aria-pressed="' + !!wf[i] + '"><b>' + (i + 1) + "</b>" + esc(w) + "</button>"; }).join("") + "</div></div>" +
      '<div class="grid g-side"><div class="stack">' + embed(l.videoUrl) +
      '<div class="tabs" role="tablist">' + [["learn", "Explanation"], ["transcript", "Transcript"], ["notes", "My notes"], ["practice", "Practice (" + exs.length + ")"]].map(function (t) { return '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + '</div><div id="tabBody"></div></div>' +
      '<div class="stack"><div class="card"><h2>Lesson</h2>' + (l.summary ? '<div class="prose small">' + MX.md(l.summary) + "</div>" : '<p class="faint small">No summary yet.</p>') +
      listBlock("Learning objectives", l.objectives) + '<div style="margin-top:8px">' + listBlock("Key concepts", l.concepts) + "</div>" +
      '<div class="hr"></div><div class="row between small"><span class="muted">Study time logged</span><b>' + MX.mins(S.data.sessions.filter(function (s) { return s.lessonId === l.id; }).reduce(function (a, s) { return a + s.minutes; }, 0) + (l.minutes || 0)) + "</b></div>" +
      '<div class="row" style="margin-top:10px"><button class="btn sm" id="time">' + ico("clock") + 'Study this lesson</button><button class="btn sm" id="jr">' + ico("journals") + "Journal entry</button></div></div>" +
      (ch && ch.study && (ch.study.uz || ch.study.en) ? '<div class="card"><h2>Chapter study notes</h2><p class="small muted">Chapter ' + ch.num + ' has a bilingual explanation with code, vocabulary and questions.</p><a class="btn sm" href="#/chapter/' + ch.id + '">Open chapter notes</a></div>' : "") + "</div></div>";
    var body = $("#tabBody");
    if (tab === "learn") { body.innerHTML = studyHtml(l.study, { editBtn: '<a href="#" data-es>add it now</a>.' }) + '<div class="row" style="margin-top:10px"><button class="btn sm" data-es>' + ico("edit") + "Edit explanation (A–G)</button></div>"; wireStudy(body); }
    if (tab === "transcript") { body.innerHTML = '<div class="card">' + (l.transcript ? '<div class="prose" style="white-space:pre-wrap;max-height:520px;overflow:auto">' + esc(l.transcript) + "</div>" : '<div class="placeholder"><b>No transcript.</b> Paste it in “Edit lesson” or import a .txt file.</div>') + '<div class="row" style="margin-top:10px"><button class="btn sm" id="imp">' + ico("upload") + "Import .txt transcript</button></div></div>"; }
    if (tab === "notes") { body.innerHTML = '<div class="card"><textarea class="input" id="notes" rows="12" placeholder="Your personal notes (Markdown)…">' + esc(l.notes || "") + '</textarea><div class="row between" style="margin-top:8px"><span class="small faint">Markdown supported</span><button class="btn primary sm" id="saveNotes">Save notes</button></div>' + (l.notes ? '<div class="hr"></div><div class="prose">' + MX.md(l.notes) + "</div>" : "") + "</div>"; }
    if (tab === "practice") body.innerHTML = '<div class="card">' + (exs.length ? '<div class="list">' + exs.map(exerciseItem).join("") + "</div>" : empty("No exercises", "Create an exercise for this lesson.")) + '<div class="row" style="margin-top:10px"><button class="btn" data-addex>' + ico("plus") + "New exercise</button></div></div>";
    on(v, "[data-tab]", "click", function (e, b) { UI.lTab = b.dataset.tab; MX.render(); });
    on(v, "[data-step]", "click", function (e, b) { wf[+b.dataset.step] = !wf[+b.dataset.step]; b.setAttribute("aria-pressed", wf[+b.dataset.step]); MX.save("lessons", { id: l.id, workflow: wf }, true); });
    $("#lst").onchange = function () {
      var st = $("#lst").value, patch = { id: l.id, status: st };
      if (st === "completed") patch.completedAt = MX.today(); else patch.completedAt = "";
      MX.save("lessons", patch).then(function () { if (st === "in_progress") MX.saveSettings({ currentLessonId: l.id }, true); MX.render(); });
    };
    $("#edit").onclick = function () { MX.form("lessons", l, { title: "Edit lesson" }); };
    $("#del").onclick = function () { MX.confirm("Delete the lesson “" + l.title + "”? Its notes and transcript are deleted too.").then(function (ok) { if (ok) MX.remove("lessons", l.id).then(function () { MX.go("chapter/" + l.chapterId); }); }); };
    on(v, "[data-es]", "click", function (e) { e.preventDefault(); MX.form("lessons", l, { title: "Explanation — " + l.title, fields: MX.FORMS.study }); });
    $("#time").onclick = function () { MX.startTimer(l.id); };
    $("#jr").onclick = function () { UI.newJournal = { title: l.title, category: "concepts", date: MX.today(), lessonId: l.id, chapterId: l.chapterId, courseId: ch ? ch.courseId : "" }; MX.go("journals/new"); };
    var imp = $("#imp"); if (imp) imp.onclick = function () { MX.readFile(".txt,.md,.srt,.vtt,text/plain").then(function (f) { if (f) MX.save("lessons", { id: l.id, transcript: f.text }).then(MX.render); }); };
    var sn = $("#saveNotes"); if (sn) sn.onclick = function () { MX.save("lessons", { id: l.id, notes: $("#notes").value }).then(MX.render); };
    on(v, "[data-addex]", "click", function () { MX.form("exercises", { chapterId: l.chapterId, lessonId: l.id, difficulty: "beginner" }, { title: "New exercise" }); });
  };
  TT.lesson = function (r) { var l = MX.get("lessons", r.id), ch = l && MX.get("chapters", l.chapterId); return [["Video Lessons", "videos"], ch ? ["Chapter " + ch.num, "chapter/" + ch.id] : "", l ? l.title : "Lesson"].filter(Boolean); };

  /* =====================================================================  VIDEO LESSONS */
  V.videos = function (v) {
    var f = UI.vf || "all", q = UI.vq || "";
    var ls = S.data.lessons.filter(function (l) { return (f === "all" || l.status === f) && match(q, [l.title, l.summary, chapterName(l.chapterId)]); });
    var chs = S.data.chapters.slice().sort(function (a, b) { return a.num - b.num; });
    v.innerHTML = head("Video Lessons", "Lessons and videos", "Add each lesson with its real title, video link and transcript. Then follow the 9-step study workflow.", '<button class="btn primary" id="add">' + ico("plus") + "Add lesson</button>") +
      '<div class="row between" style="margin-bottom:12px"><div class="tabs">' + [["all", "All"]].concat(MX.LESSON_STATUS).map(function (s) { return '<button data-f="' + s[0] + '" aria-selected="' + (f === s[0]) + '">' + s[1] + " (" + (s[0] === "all" ? S.data.lessons.length : S.data.lessons.filter(function (l) { return l.status === s[0]; }).length) + ")</button>"; }).join("") + "</div>" + searchBox("Search lessons", q) + "</div>" +
      (S.data.lessons.length ? chs.map(function (ch) {
        var list = ls.filter(function (l) { return l.chapterId === ch.id; }).sort(MX.byOrder);
        return list.length ? '<div class="card" style="margin-bottom:12px"><div class="card-head"><h3><a href="#/chapter/' + ch.id + '">' + esc(chapterName(ch.id)) + '</a></h3><span class="small faint">' + esc(courseName(ch.courseId)) + '</span></div><div class="list">' + list.map(function (l) {
          return '<a class="item" href="#/lesson/' + l.id + '"><span class="num ' + (l.status === "completed" ? "ok" : l.status === "in_progress" ? "on" : "") + '">' + ico(l.videoUrl ? "videos" : "book") + '</span><div class="grow"><div class="t">' + esc(l.title) + '</div><div class="d">' + (l.videoUrl ? "Video" : "No video link") + (l.transcript ? " · transcript" : "") + " · " + (l.workflow || []).filter(Boolean).length + "/9 steps</div></div>" + pill(l.status) + "</a>";
        }).join("") + "</div></div>" : "";
      }).join("") || empty("No lessons match", "Change the filter or search.") :
        empty("No lessons yet", "Lessons are not invented here — add them from your course, one by one, with the exact titles.", '<button class="btn primary" data-add>' + ico("plus") + "Add your first lesson</button>"));
    on(v, "[data-f]", "click", function (e, b) { UI.vf = b.dataset.f; MX.render(); });
    var s = $("[data-search]", v); s.oninput = function () { UI.vq = s.value; clearTimeout(s._t); s._t = setTimeout(function () { MX.render(); var n = $("[data-search]"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    var add = function () { var ch = M.currentChapter(); MX.form("lessons", { chapterId: ch ? ch.id : "", status: "not_started" }, { title: "New lesson" }).then(function (l) { MX.go("lesson/" + l.id); }); };
    $("#add").onclick = add; on(v, "[data-add]", "click", add);
  };

  /* =====================================================================  CODING LAB */
  V.lab = function (v) {
    var exs = S.data.exercises.slice().sort(function (a, b) { var ca = MX.get("chapters", a.chapterId), cb = MX.get("chapters", b.chapterId); return ((ca && ca.num) || 99) - ((cb && cb.num) || 99) || a.title.localeCompare(b.title); });
    var solved = M.solved();
    v.innerHTML = head("Coding Lab", "Write and run Python", "Code runs with real Python (Pyodide) inside your browser — isolated from the page and never on the server. Ctrl+Enter runs.", '<button class="btn" id="addEx">' + ico("plus") + "New exercise</button>") +
      '<div class="grid g-side"><div class="stack"><div class="card"><div class="card-head"><h2>Playground</h2><div class="row"><button class="btn sm ghost" id="reset">' + ico("refresh") + 'Reset</button><button class="btn sm ghost" id="saveSn">' + ico("snippets") + 'Save as snippet</button><button class="btn sm primary" id="run">' + ico("play") + 'Run</button></div></div><div id="ed"></div>' +
      '<details style="margin-top:10px"><summary class="small muted" style="cursor:pointer">Program input (for input())</summary><textarea class="input mono" id="stdin" rows="3" placeholder="One line per input() call" style="margin-top:6px"></textarea></details>' +
      '<div class="row between" style="margin:12px 0 6px"><b class="small">Output</b><span class="small faint" id="pyst"></span></div><div class="console" id="out" aria-live="polite"><span class="sys">Press Run to execute your code.</span></div></div></div>' +
      '<div class="card"><div class="card-head"><h2>Exercises</h2><span class="small muted">' + solved.length + "/" + exs.length + " solved</span></div>" + (exs.length ? '<div class="list">' + exs.map(exerciseItem).join("") + "</div>" : empty("No exercises", "Create your first exercise.")) + "</div></div>";
    var start = UI.labCode != null ? UI.labCode : (UI.playground || '# Write Python here\nname = "Max"\nprint(f"Hello, {name}!")\n');
    UI.labCode = null;
    var ed = MX.editor($("#ed"), start, { minHeight: 260, onChange: function (val) { UI.playground = val; }, onRun: run });
    function run() { runInto(ed.get(), $("#stdin").value, [], $("#out"), $("#run"), $("#pyst")); }
    $("#run").onclick = run;
    $("#reset").onclick = function () { ed.set(""); UI.playground = ""; $("#out").innerHTML = '<span class="sys">Cleared.</span>'; ed.focus(); };
    $("#saveSn").onclick = function () { MX.form("snippets", { code: ed.get(), category: "Variables", difficulty: "beginner" }, { title: "Save as snippet" }); };
    $("#addEx").onclick = function () { MX.form("exercises", { difficulty: "beginner" }, { title: "New exercise" }); };
  };
  function runInto(code, stdin, tests, out, btn, st) {
    btn.disabled = true;
    out.innerHTML = '<span class="sys">' + (MX.py.isReady() ? "Running…" : "Loading Python (first time ≈ 10 MB, then cached)…") + "</span>";
    if (st) st.textContent = MX.py.isReady() ? "" : "loading";
    return MX.py.run(code, stdin, tests, 8000).then(function (r) {
      out.innerHTML = (r.stdout ? esc(r.stdout) : "") + (r.error ? '<span class="err">' + esc(r.error) + "</span>" : "") + (!r.stdout && !r.error ? '<span class="sys">(no output)</span>' : "");
      if (st) st.textContent = r.error ? "error" : "ok";
      return r;
    }).catch(function (e) { out.innerHTML = '<span class="err">' + esc(e.message) + "</span>"; if (st) st.textContent = "not available"; return { error: e.message, loadFailed: true }; })
      .then(function (r) { btn.disabled = false; return r; });
  }

  /* =====================================================================  EXERCISE */
  V.exercise = function (v, r) {
    var e = MX.get("exercises", r.id); if (!e) return V.notfound(v);
    var subs = S.data.submissions.filter(function (s) { return s.exerciseId === e.id; }).sort(function (a, b) { return String(b.at).localeCompare(a.at); });
    var last = subs[0], hintsShown = UI["h" + e.id] || 0;
    v.innerHTML = head(chapterName(e.chapterId) + (e.topic ? " · " + e.topic : ""), e.title, "", diffPill(e.difficulty) + (subs.some(function (s) { return s.passed; }) ? pill("completed") : "") + '<button class="btn" id="edit">' + ico("edit") + 'Edit</button><button class="btn" id="del">' + ico("trash") + "</button>") +
      '<div class="grid g-side"><div class="stack"><div class="card"><div class="card-head"><h2>Your solution</h2><div class="row"><button class="btn sm ghost" id="reset">' + ico("refresh") + 'Reset</button><button class="btn sm" id="run">' + ico("play") + 'Run</button><button class="btn sm primary" id="submit">' + ico("check") + "Submit</button></div></div><div id=\"ed\"></div>" +
      '<div class="row between" style="margin:12px 0 6px"><b class="small">Output</b><span class="small faint" id="pyst"></span></div><div class="console" id="out"><span class="sys">Run to see output. Submit to check it against the expected output and tests.</span></div><div id="res" class="stack" style="margin-top:10px;gap:6px"></div></div></div>' +
      '<div class="stack"><div class="card"><h2>Instructions</h2><div class="prose">' + MX.md(e.instructions || "") + "</div>" +
      (e.stdin ? '<div class="small faint">Example input</div><div class="console" style="min-height:0">' + esc(e.stdin) + "</div>" : "") +
      (e.expected ? '<div class="small faint" style="margin-top:8px">Expected output</div><div class="console" style="min-height:0">' + esc(e.expected) + "</div>" : "") +
      ((e.tests || []).length ? '<div class="small faint" style="margin-top:8px">Test cases</div><ul style="margin:4px 0;padding-left:18px">' + e.tests.map(function (t) { return "<li>" + esc(t.name) + "</li>"; }).join("") + "</ul>" : "") + "</div>" +
      ((e.hints || []).length ? '<div class="card"><h2>Hints</h2>' + e.hints.slice(0, hintsShown).map(function (h, i) { return '<p class="small"><b>' + (i + 1) + ".</b> " + esc(h) + "</p>"; }).join("") + (hintsShown < e.hints.length ? '<button class="btn sm" id="hint">Show hint ' + (hintsShown + 1) + " of " + e.hints.length + "</button>" : "") + "</div>" : "") +
      '<div class="card"><h2>Submissions</h2>' + (subs.length ? '<div class="list">' + subs.slice(0, 6).map(function (s) { return '<div class="item click" data-load="' + s.id + '"><span class="num ' + (s.passed ? "ok" : "") + '">' + ico(s.passed ? "check" : "x") + '</span><div class="grow"><div class="t">' + (s.passed ? "Passed" : "Not yet") + '</div><div class="d">' + MX.ago(s.at) + "</div></div></div>"; }).join("") + '</div><p class="small faint">Click one to load its code.</p>' : '<p class="muted small">No submissions yet.</p>') + "</div></div></div>";
    var ed = MX.editor($("#ed"), UI["c" + e.id] != null ? UI["c" + e.id] : last ? last.code : e.starter, { minHeight: 280, onChange: function (val) { UI["c" + e.id] = val; }, onRun: function () { $("#run").click(); } });
    $("#run").onclick = function () { runInto(ed.get(), e.stdin, [], $("#out"), $("#run"), $("#pyst")); };
    $("#submit").onclick = function () {
      var code = ed.get();
      runInto(code, e.stdin, e.tests || [], $("#out"), $("#submit"), $("#pyst")).then(function (r) {
        if (r.loadFailed) return;
        var results = (r.results || []).slice();
        if (e.expected) results.unshift({ name: "Output matches the expected output", ok: !r.error && MX.sameOutput(r.stdout, e.expected), msg: r.error ? "The code stopped with an error." : "" });
        if (r.error) results.unshift({ name: "Runs without errors", ok: false, msg: r.error.split("\n").pop() });
        if (!results.length) results.push({ name: "Runs without errors", ok: !r.error });
        var passed = results.every(function (x) { return x.ok; });
        $("#res").innerHTML = results.map(function (x) { return '<div class="result ' + (x.ok ? "ok" : "bad") + '">' + ico(x.ok ? "check" : "x") + "<span><b>" + esc(x.name) + "</b>" + (x.msg ? " — " + esc(x.msg) : "") + "</span></div>"; }).join("") +
          (passed ? '<div class="small muted">All checks passed. Consider a journal entry about what you learned.</div>' : "");
        MX.save("submissions", { exerciseId: e.id, code: code, output: (r.stdout || "") + (r.error || ""), passed: passed, results: results, at: new Date().toISOString() }, true);
      });
    };
    $("#reset").onclick = function () { ed.set(e.starter || ""); };
    var hb = $("#hint"); if (hb) hb.onclick = function () { UI["h" + e.id] = hintsShown + 1; MX.render(); };
    on(v, "[data-load]", "click", function (ev, b) { var s = MX.get("submissions", b.dataset.load); if (s) ed.set(s.code); });
    $("#edit").onclick = function () { MX.form("exercises", e, { title: "Edit exercise" }); };
    $("#del").onclick = function () { MX.confirm("Delete this exercise? Its submissions stay in your history.").then(function (ok) { if (ok) MX.remove("exercises", e.id).then(function () { MX.go("lab"); }); }); };
  };
  TT.exercise = function (r) { var e = MX.get("exercises", r.id); return [["Coding Lab", "lab"], e ? e.title : "Exercise"]; };

  /* =====================================================================  PROJECTS */
  V.projects = function (v) {
    var ps = S.data.projects.slice().sort(function (a, b) { return (a.bonus ? 99 : a.num) - (b.bonus ? 99 : b.num); });
    var card = function (p) { var t = p.tasks || [], d = t.filter(function (x) { return x.done; }).length;
      return '<a class="card" href="#/project/' + p.id + '" style="color:inherit;text-decoration:none;display:block"><div class="row between"><span class="eyebrow">' + (p.bonus ? "Bonus project" : "Project " + String(p.num).padStart(2, "0")) + "</span>" + pill(p.status) + '</div><h2 style="margin:8px 0 4px">' + esc(p.name) + '</h2><p class="muted small">' + esc(p.description) + '</p><div class="row between small muted" style="margin-top:8px"><span>' + d + "/" + t.length + " tasks</span>" + diffPill(p.difficulty) + "</div>" + bar(t.length ? d / t.length : 0, "thin") + "</a>"; };
    v.innerHTML = head("Projects", "Build what you learn", "Every project has requirements, step-by-step tasks, tests and a final checklist. Solutions are not given away — you build them.", '<button class="btn primary" id="add">' + ico("plus") + "New project</button>") +
      (ps.length ? '<div class="grid g2">' + ps.map(card).join("") + "</div>" : empty("No projects yet", "Create your first project."));
    $("#add").onclick = function () { MX.form("projects", { num: ps.length + 1, status: "not_started", difficulty: "beginner" }, { title: "New project" }); };
  };
  V.project = function (v, r) {
    var p = MX.get("projects", r.id); if (!p) return V.notfound(v);
    var tab = UI.pTab || "plan";
    var steps = function (key, title) { var arr = p[key] || [], d = arr.filter(function (x) { return x.done; }).length; return '<div class="card"><div class="card-head"><h2>' + title + '</h2><span class="small muted">' + d + "/" + arr.length + "</span></div>" + (arr.length ? arr.map(function (s) { return '<label class="check' + (s.done ? " done" : "") + '"><input type="checkbox" data-step="' + key + ":" + s.id + '"' + (s.done ? " checked" : "") + "><span>" + esc(s.text) + "</span></label>"; }).join("") : '<p class="faint small">None yet — add them with “Edit project”.</p>') + "</div>"; };
    v.innerHTML = head(p.bonus ? "Bonus project" + (p.source ? " · " + p.source : "") : "Project " + String(p.num).padStart(2, "0") + (p.courseId ? " · " + courseName(p.courseId) : ""), p.name, esc(p.description),
      '<select class="input" id="pst" style="width:auto" aria-label="Project status">' + [["not_started", "Not started"], ["in_progress", "In progress"], ["completed", "Completed"]].map(function (s) { return '<option value="' + s[0] + '"' + (p.status === s[0] ? " selected" : "") + ">" + s[1] + "</option>"; }).join("") + '</select><button class="btn" id="exp">' + ico("download") + 'Export</button><button class="btn" id="edit">' + ico("edit") + "Edit project</button>") +
      '<div class="tabs" style="margin-bottom:14px">' + [["plan", "Plan & tasks"], ["code", "Code & tests"], ["review", "Notes & review"]].map(function (t) { return '<button data-tab="' + t[0] + '" aria-selected="' + (tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + '</div><div id="tabBody"></div>';
    var body = $("#tabBody");
    if (tab === "plan") body.innerHTML = '<div class="grid g-side"><div class="stack">' + steps("tasks", "Tasks") + steps("milestones", "Milestones") + '</div><div class="stack"><div class="card"><h2>Overview</h2>' + listBlock("Learning objectives", p.objectives) + '<div style="margin-top:10px"><div class="small faint">Required concepts</div><div class="chips" style="margin-top:4px">' + (p.concepts || []).map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("") + "</div></div>" +
      (p.folder ? '<div style="margin-top:10px"><div class="small faint">Suggested folder structure</div><div class="console" style="min-height:0;margin-top:4px">' + esc(p.folder) + "</div></div>" : "") + '<div class="row between small" style="margin-top:10px">' + diffPill(p.difficulty) + (p.repo ? '<a href="' + esc(p.repo) + '" target="_blank" rel="noopener">' + ico("github") + " Repository</a>" : '<span class="faint">No repository yet</span>') + "</div></div>" + steps("testing", "Testing requirements") + "</div></div>";
    if (tab === "code") { body.innerHTML = '<div class="grid g-side"><div class="card"><div class="card-head"><h2>Project code</h2><div class="row"><button class="btn sm" id="run">' + ico("play") + 'Run</button><button class="btn sm primary" id="saveCode">Save code</button></div></div><div id="ed"></div><div class="console" id="out" style="margin-top:10px"><span class="sys">Run to test your code here, or link your files on GitHub.</span></div></div><div class="card"><h2>Test results</h2><textarea class="input" id="tr" rows="10" placeholder="Write what you tested and what happened…">' + esc(p.testResults || "") + '</textarea><button class="btn sm" id="saveTr" style="margin-top:8px">Save test results</button></div></div>';
      var ed = MX.editor($("#ed"), p.code || "# " + p.name + "\n", { minHeight: 320, onRun: function () { $("#run").click(); } });
      $("#run").onclick = function () { runInto(ed.get(), "", [], $("#out"), $("#run")); };
      $("#saveCode").onclick = function () { MX.save("projects", { id: p.id, code: ed.get() }); };
      $("#saveTr").onclick = function () { MX.save("projects", { id: p.id, testResults: $("#tr").value }); }; }
    if (tab === "review") { body.innerHTML = '<div class="grid g2"><div class="stack">' + steps("checklist", "Final evaluation checklist") + '<div class="card"><h2>GitHub repository</h2><div class="row"><input class="input" id="repo" type="url" placeholder="https://github.com/…" value="' + esc(p.repo || "") + '" style="flex:1"><button class="btn" id="saveRepo">Save</button></div></div></div><div class="stack"><div class="card"><h2>Notes</h2><textarea class="input" id="pn" rows="7">' + esc(p.notes || "") + '</textarea></div><div class="card"><h2>Final reflection</h2><textarea class="input" id="pr" rows="7" placeholder="What did you learn? What would you do differently?">' + esc(p.reflection || "") + '</textarea><button class="btn primary sm" id="saveNR" style="margin-top:8px">Save notes and reflection</button></div></div></div>';
      $("#saveRepo").onclick = function () { MX.save("projects", { id: p.id, repo: $("#repo").value.trim() }).then(MX.render); };
      $("#saveNR").onclick = function () { MX.save("projects", { id: p.id, notes: $("#pn").value, reflection: $("#pr").value }); }; }
    on(v, "[data-tab]", "click", function (e, b) { UI.pTab = b.dataset.tab; MX.render(); });
    on(v, "[data-step]", "change", function (e, el) { var kv = el.dataset.step.split(":"), arr = (p[kv[0]] || []).map(function (s) { return s.id === kv[1] ? Object.assign({}, s, { done: el.checked }) : s; }); var patch = { id: p.id }; patch[kv[0]] = arr; el.closest(".check").classList.toggle("done", el.checked); MX.save("projects", patch, true).then(function () { MX.render(); }); });
    $("#pst").onchange = function () { MX.save("projects", { id: p.id, status: $("#pst").value }).then(MX.render); };
    $("#edit").onclick = function () { MX.form("projects", p, { title: "Edit project" }); };
    $("#exp").onclick = function () { MX.download(p.name.replace(/[^\w-]+/g, "-") + ".md", projectMd(p), "text/markdown"); };
  };
  TT.project = function (r) { var p = MX.get("projects", r.id); return [["Projects", "projects"], p ? p.name : "Project"]; };
  function projectMd(p) {
    var l = function (t, arr) { return arr && arr.length ? "## " + t + "\n\n" + arr.map(function (x) { return typeof x === "string" ? "- " + x : "- [" + (x.done ? "x" : " ") + "] " + x.text; }).join("\n") + "\n\n" : ""; };
    return "# " + p.name + "\n\n" + (p.description || "") + "\n\n**Status:** " + p.status + " · **Difficulty:** " + p.difficulty + (p.repo ? " · **Repository:** " + p.repo : "") + "\n\n" + l("Learning objectives", p.objectives) + l("Required concepts", p.concepts) +
      (p.folder ? "## Folder structure\n\n```\n" + p.folder + "\n```\n\n" : "") + l("Tasks", p.tasks) + l("Milestones", p.milestones) + l("Testing requirements", p.testing) + l("Final evaluation checklist", p.checklist) +
      (p.code ? "## Code\n\n```python\n" + p.code + "\n```\n\n" : "") + (p.testResults ? "## Test results\n\n" + p.testResults + "\n\n" : "") + (p.notes ? "## Notes\n\n" + p.notes + "\n\n" : "") + (p.reflection ? "## Final reflection\n\n" + p.reflection + "\n" : "");
  }

  /* =====================================================================  JOURNALS */
  var TEMPLATES = {
    daily: { title: "Daily journal — " + MX.today(), category: "concepts", concept: "", uz: "", en: "", notes: "- \n- \n- ", mistakes: "", reflection: "What was hard today? What clicked?", next: "" },
    weekly: { title: "Weekly review — week of " + MX.today(), category: "weekly", body: "## What I learned this week\n\n- \n\n## What I built\n\n- \n\n## What was difficult\n\n- \n\n## Errors I fixed\n\n- \n\n## Topics to revise\n\n- \n\n## Goals for next week\n\n- " }
  };
  function journalMd(j) {
    var sec = function (t, s, code) { return s ? "## " + t + "\n\n" + (code ? "```python\n" + s + "\n```" : s) + "\n\n" : ""; };
    return "# " + j.title + "\n\n" + [j.date, (MX.JOURNALS.find(function (c) { return c[0] === j.category; }) || [0, ""])[1], courseName(j.courseId), chapterName(j.chapterId)].filter(Boolean).join(" · ") + "\n\n" +
      (j.concept ? "**Main concept:** " + j.concept + "\n\n" : "") + sec(UZ("O‘zbekcha tushuntirish"), UZ(j.uz)) + sec("English explanation", j.en) + sec("Essential notes", j.notes) + sec("Code", j.code, true) + sec("Vocabulary", j.vocab) + sec("Mistakes", j.mistakes) + sec("Reflection", j.reflection) + (j.body ? j.body + "\n\n" : "") + (j.next ? "**Next learning objective:** " + j.next + "\n\n" : "") + ((j.tags || []).length ? "Tags: " + j.tags.join(", ") + "\n" : "");
  }
  V.journals = function (v, r) {
    if (r.id === "new") return journalEdit(v, UI.newJournal || { category: "concepts", date: MX.today() });
    var cat = UI.jc || "all", q = UI.jq || "", fav = UI.jfav, course = UI.jcourse || "";
    var js = S.data.journal.filter(function (j) { return (cat === "all" || j.category === cat) && (!fav || j.favorite) && (!course || j.courseId === course) && match(q, [j.title, j.concept, j.uz, j.en, j.notes, j.body, (j.tags || []).join(" ")]); })
      .sort(function (a, b) { return String(b.date || b.createdAt).localeCompare(a.date || a.createdAt); });
    v.innerHTML = head("My Journals", "Your coding journal", "Write what you understand — in Uzbek and English. Markdown and code are supported.", '<button class="btn" id="exp">' + ico("download") + 'Export Markdown</button><button class="btn" id="imp">' + ico("upload") + 'Import .md</button><button class="btn" id="weekly">Weekly review</button><button class="btn primary" id="daily">' + ico("plus") + "New entry</button>") +
      '<div class="row between" style="margin-bottom:12px"><div class="chips"><button class="chip" data-c="all" aria-pressed="' + (cat === "all") + '">All (' + S.data.journal.length + ")</button>" + MX.JOURNALS.map(function (c) { var n = S.data.journal.filter(function (j) { return j.category === c[0]; }).length; return '<button class="chip" data-c="' + c[0] + '" aria-pressed="' + (cat === c[0]) + '">' + esc(c[1].replace(" Journal", "")) + (n ? " (" + n + ")" : "") + "</button>"; }).join("") + '<button class="chip" id="fav" aria-pressed="' + !!fav + '">' + ico("star") + " Favorites</button></div><div class=\"row\">" +
      '<select class="input" id="jcourse" style="width:auto" aria-label="Filter by course"><option value="">All courses</option>' + S.data.courses.map(function (c) { return '<option value="' + c.id + '"' + (course === c.id ? " selected" : "") + ">" + esc(c.title) + "</option>"; }).join("") + "</select>" + searchBox("Search journal", q) + "</div></div>" +
      (js.length ? '<div class="grid g2">' + js.map(function (j) { return '<a class="card" href="#/journal/' + j.id + '" style="color:inherit;text-decoration:none;display:block"><div class="row between"><span class="eyebrow">' + esc((MX.JOURNALS.find(function (c) { return c[0] === j.category; }) || [0, ""])[1]) + "</span>" + (j.favorite ? '<span style="color:var(--warn)">' + ico("star") + "</span>" : "") + '</div><h3 style="margin:8px 0 4px">' + esc(j.title) + '</h3><div class="small muted">' + MX.fmtDate(j.date) + (j.concept ? " · " + esc(j.concept) : "") + '</div><div class="chips" style="margin-top:8px">' + (j.tags || []).map(function (t) { return '<span class="chip">#' + esc(t) + "</span>"; }).join("") + "</div></a>"; }).join("") + "</div>" :
        empty(S.data.journal.length ? "No entries match" : "Your journal is empty", S.data.journal.length ? "Change the filters." : "Start with the daily template — a few honest lines are enough.", S.data.journal.length ? "" : '<button class="btn primary" data-daily>' + ico("plus") + "Write today's entry</button>"));
    on(v, "[data-c]", "click", function (e, b) { UI.jc = b.dataset.c; MX.render(); });
    $("#fav").onclick = function () { UI.jfav = !fav; MX.render(); };
    $("#jcourse").onchange = function () { UI.jcourse = $("#jcourse").value; MX.render(); };
    var s = $("[data-search]", v); s.oninput = function () { UI.jq = s.value; clearTimeout(s._t); s._t = setTimeout(function () { MX.render(); var n = $("[data-search]"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    var daily = function () { UI.newJournal = Object.assign({ date: MX.today() }, TEMPLATES.daily, { title: "Daily journal — " + MX.today() }); MX.go("journals/new"); };
    $("#daily").onclick = daily; on(v, "[data-daily]", "click", daily);
    $("#weekly").onclick = function () { UI.newJournal = Object.assign({ date: MX.today() }, TEMPLATES.weekly, { title: "Weekly review — week of " + weekStart() }); MX.go("journals/new"); };
    $("#exp").onclick = function () { if (!js.length) return MX.toast("Nothing to export.", "err"); MX.download("maxs-code-journal-" + MX.today() + ".md", js.map(journalMd).join("\n---\n\n"), "text/markdown"); };
    $("#imp").onclick = function () { MX.readFile(".md,.txt,text/markdown,text/plain").then(function (f) { if (!f) return; var parts = f.text.split(/\n---\n/).map(function (s) { return s.trim(); }).filter(Boolean); var n = 0;
      parts.reduce(function (p, part) { return p.then(function () { var t = (/^#\s+(.+)$/m.exec(part) || [0, f.name.replace(/\.\w+$/, "")])[1]; n++; return MX.save("journal", { title: t.slice(0, 200), category: "concepts", date: MX.today(), body: part.replace(/^#\s+.+\n?/, "").trim() }, true); }); }, Promise.resolve())
        .then(function () { MX.toast("Imported " + n + " entr" + (n === 1 ? "y" : "ies") + ". The original text is kept in each entry.", "ok"); MX.render(); }); }); };
  };
  TT.journals = function (r) { return r.id === "new" ? [["My Journals", "journals"], "New entry"] : ["My Journals"]; };
  function journalEdit(v, j) {
    var isNew = !j.id;
    v.innerHTML = head(isNew ? "New entry" : "Edit entry", j.title || "Journal entry", "Uzbek first, then English. Every field is optional except the title.", "") + '<div class="card"><div class="form" id="jf"></div><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="cancel">Cancel</button><button class="btn primary" id="save">Save entry</button></div></div>';
    var fields = MX.FORMS.journal.slice(); if (j.body != null) fields.splice(fields.length - 2, 0, ["body", "Entry (Markdown)", "md", { full: 1, rows: 12 }]);
    $("#jf").innerHTML = fields.map(function (f, i) { return fieldHtmlProxy(f, j, i); }).join("");
    var editors = {}; fields.forEach(function (f, i) { if (f[2] === "code") editors[i] = MX.editor(document.getElementById("f" + i), j[f[0]] || "", { minHeight: 140 }); });
    $("#cancel").onclick = function () { UI.newJournal = null; history.back(); };
    $("#save").onclick = function () { var d = JSON.parse(JSON.stringify(j)); fields.forEach(function (f, i) { readFieldProxy(f, i, d, editors); }); if (!d.title) return MX.toast("Please add a title.", "err");
      $("#save").disabled = true; MX.save("journal", d).then(function (rec) { UI.newJournal = null; MX.go("journal/" + rec.id); }).catch(function () { $("#save").disabled = false; }); };
  }
  // the form helpers are private to the core; reach them through a tiny bridge
  function fieldHtmlProxy(f, item, i) { return MX._fieldHtml(f, item, i); }
  function readFieldProxy(f, i, item, editors) { return MX._readField(f, i, item, editors); }
  V.journal = function (v, r) {
    var j = MX.get("journal", r.id); if (!j) return V.notfound(v);
    if (r.sub === "edit") return journalEdit(v, j);
    var sec = function (t, s, lang) { return s ? '<section class="part"><header>' + (lang ? '<span class="lang">' + lang + "</span>" : "") + "<h3>" + t + '</h3></header><div class="body prose">' + (lang === "UZ" ? UZH(MX.md(s)) : MX.md(s)) + "</div></section>" : ""; };
    v.innerHTML = head((MX.JOURNALS.find(function (c) { return c[0] === j.category; }) || [0, ""])[1] + " · " + MX.fmtDate(j.date), j.title, [courseName(j.courseId), chapterName(j.chapterId), j.lessonId && MX.get("lessons", j.lessonId) ? MX.get("lessons", j.lessonId).title : ""].filter(Boolean).map(esc).join(" · "),
      '<button class="btn" id="fav">' + ico("star") + (j.favorite ? "Unfavorite" : "Favorite") + '</button><button class="btn" id="print">' + ico("printer") + 'Print</button><button class="btn" id="md">' + ico("download") + '.md</button><a class="btn" href="#/journal/' + j.id + '/edit">' + ico("edit") + 'Edit</a><button class="btn" id="del">' + ico("trash") + "</button>") +
      '<div class="stack" style="max-width:860px">' + (j.concept ? '<div class="card glass pad-s"><span class="small faint">Main concept</span><div><b>' + esc(j.concept) + "</b></div></div>" : "") +
      sec(UZ("O‘zbekcha tushuntirish"), j.uz, "UZ") + sec("English explanation", j.en, "EN") + sec("Essential notes", j.notes) + (j.code ? '<section class="part"><header><h3>Code</h3></header><div class="body">' + MX.code(j.code) + "</div></section>" : "") +
      sec("Vocabulary", j.vocab) + sec("Mistakes", j.mistakes) + sec("Reflection", j.reflection) + (j.body ? '<div class="card prose">' + MX.md(j.body) + "</div>" : "") +
      (j.next ? '<div class="card pad-s"><span class="small faint">Next learning objective</span><div><b>' + esc(j.next) + "</b></div></div>" : "") + '<div class="chips">' + (j.tags || []).map(function (t) { return '<span class="chip">#' + esc(t) + "</span>"; }).join("") + "</div></div>";
    $("#fav").onclick = function () { MX.save("journal", { id: j.id, favorite: !j.favorite }, true).then(MX.render); };
    $("#print").onclick = function () { window.print(); };
    $("#md").onclick = function () { MX.download(j.title.replace(/[^\w-]+/g, "-") + ".md", journalMd(j), "text/markdown"); };
    $("#del").onclick = function () { MX.confirm("Delete the journal entry “" + j.title + "”?").then(function (ok) { if (ok) MX.remove("journal", j.id).then(function () { MX.go("journals"); }); }); };
  };
  TT.journal = function (r) { var j = MX.get("journal", r.id); return [["My Journals", "journals"], j ? j.title : "Entry"]; };

  /* =====================================================================  SNIPPETS */
  V.snippets = function (v) {
    var cat = UI.sc || "all", q = UI.snQ || "", fav = UI.sfav;
    var sn = S.data.snippets.filter(function (s) { return (cat === "all" || s.category === cat) && (!fav || s.favorite) && match(q, [s.title, s.description, s.code, s.en, s.uz, (s.tags || []).join(" ")]); }).sort(function (a, b) { return MX.SNIPPET_CATS.indexOf(a.category) - MX.SNIPPET_CATS.indexOf(b.category) || a.title.localeCompare(b.title); });
    var cats = MX.SNIPPET_CATS.filter(function (c) { return S.data.snippets.some(function (s) { return s.category === c; }); });
    v.innerHTML = head("Code Snippets", "Your snippet library", "Small, correct examples you can copy, run and learn from.", '<button class="btn" id="exp">' + ico("download") + 'Export</button><button class="btn primary" id="add">' + ico("plus") + "New snippet</button>") +
      '<div class="row between" style="margin-bottom:12px"><div class="chips"><button class="chip" data-c="all" aria-pressed="' + (cat === "all") + '">All (' + S.data.snippets.length + ")</button>" + cats.map(function (c) { return '<button class="chip" data-c="' + esc(c) + '" aria-pressed="' + (cat === c) + '">' + esc(c) + "</button>"; }).join("") + '<button class="chip" id="fav" aria-pressed="' + !!fav + '">' + ico("star") + " Favorites</button></div>" + searchBox("Search snippets", q) + "</div>" +
      (sn.length ? '<div class="grid g2">' + sn.map(function (s) {
        return '<div class="card pad-s"><div class="row between"><div><span class="eyebrow">' + esc(s.category) + "</span><h3 style=\"margin-top:4px\">" + esc(s.title) + '</h3></div><div class="row">' + diffPill(s.difficulty) + '<button class="btn sm ghost icon" data-fav="' + s.id + '" aria-label="Favorite" style="' + (s.favorite ? "color:var(--warn)" : "") + '">' + ico("star") + "</button></div></div>" + MX.code(s.code) +
          (s.output ? '<div class="small faint">Output</div><div class="console" style="min-height:0;margin:4px 0 8px">' + esc(s.output) + "</div>" : "") +
          (s.uz ? '<p class="small"><span class="lang">UZ</span> ' + esc(UZ(s.uz)) + "</p>" : "") + (s.en ? '<p class="small"><span class="lang">EN</span> ' + esc(s.en) + "</p>" : "") +
          '<div class="row between"><span class="small faint">' + (s.chapterId ? '<a href="#/chapter/' + s.chapterId + '">' + esc(chapterName(s.chapterId)) + "</a>" : "") + '</span><div class="row"><button class="btn sm ghost" data-copy="' + s.id + '">' + ico("copy") + 'Copy</button><button class="btn sm ghost" data-try="' + s.id + '">' + ico("play") + 'Run</button><button class="btn sm ghost icon" data-edit="' + s.id + '" aria-label="Edit">' + ico("edit") + '</button><button class="btn sm ghost icon" data-del="' + s.id + '" aria-label="Delete">' + ico("trash") + "</button></div></div></div>";
      }).join("") + "</div>" : empty("No snippets match", "Change the filters or create a snippet."));
    on(v, "[data-c]", "click", function (e, b) { UI.sc = b.dataset.c; MX.render(); });
    $("#fav").onclick = function () { UI.sfav = !fav; MX.render(); };
    var s = $("[data-search]", v); s.oninput = function () { UI.snQ = s.value; clearTimeout(s._t); s._t = setTimeout(function () { MX.render(); var n = $("[data-search]"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    on(v, "[data-copy]", "click", function (e, b) { MX.copy(MX.get("snippets", b.dataset.copy).code); });
    on(v, "[data-try]", "click", function (e, b) { UI.labCode = MX.get("snippets", b.dataset.try).code; MX.go("lab"); });
    on(v, "[data-fav]", "click", function (e, b) { var x = MX.get("snippets", b.dataset.fav); MX.save("snippets", { id: x.id, favorite: !x.favorite }, true).then(MX.render); });
    on(v, "[data-edit]", "click", function (e, b) { MX.form("snippets", MX.get("snippets", b.dataset.edit), { title: "Edit snippet" }); });
    on(v, "[data-del]", "click", function (e, b) { var x = MX.get("snippets", b.dataset.del); MX.confirm("Delete the snippet “" + x.title + "”?").then(function (ok) { if (ok) MX.remove("snippets", x.id).then(MX.render); }); });
    $("#add").onclick = function () { MX.form("snippets", { category: cat !== "all" ? cat : "Variables", difficulty: "beginner" }, { title: "New snippet" }); };
    $("#exp").onclick = function () { MX.download("maxs-code-snippets-" + MX.today() + ".md", "# MAX'S CODE — Code Snippets\n\n" + sn.map(function (x) { return "## " + x.title + "\n\n*" + x.category + " · " + x.difficulty + "*\n\n```python\n" + x.code + "\n```\n\n" + (x.output ? "Output:\n\n```\n" + x.output + "\n```\n\n" : "") + (x.uz ? "UZ: " + x.uz + "\n\n" : "") + (x.en ? "EN: " + x.en + "\n\n" : ""); }).join(""), "text/markdown"); };
  };

  /* =====================================================================  VOCABULARY */
  var csvCell = function (s) { s = String(s == null ? "" : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  function parseCsv(text) {
    var rows = [], row = [], cell = "", q = false;
    for (var i = 0; i < text.length; i++) { var c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; } else cell += c; }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return x.trim(); }); });
  }
  var VCOLS = ["en", "uz", "definition", "example", "python", "category", "difficulty", "status"];
  V.vocab = function (v) {
    var mode = UI.vm || "list", q = UI.vq2 || "", cat = UI.vc || "all", stf = UI.vs || "all";
    var words = S.data.vocab.filter(function (w) { return (cat === "all" || w.category === cat) && (stf === "all" || w.status === stf) && match(q, [w.en, w.uz, w.definition]); }).sort(function (a, b) { return a.en.localeCompare(b.en); });
    var cats = Array.from(new Set(S.data.vocab.map(function (w) { return w.category; }).filter(Boolean)));
    var known = S.data.vocab.filter(function (w) { return w.status === "known"; }).length;
    v.innerHTML = head("Vocabulary", "Programming vocabulary", "English → O‘zbekcha, with definitions and Python examples. " + known + " of " + S.data.vocab.length + " words known.", '<button class="btn" id="imp">' + ico("upload") + 'Import CSV</button><button class="btn" id="exp">' + ico("download") + 'Export CSV</button><button class="btn primary" id="add">' + ico("plus") + "New word</button>") +
      '<div class="row between" style="margin-bottom:12px"><div class="tabs">' + [["list", "Word list"], ["cards", "Flashcards"], ["quiz", "Quiz"]].map(function (t) { return '<button data-m="' + t[0] + '" aria-selected="' + (mode === t[0]) + '">' + t[1] + "</button>"; }).join("") + '</div><div class="row"><select class="input" id="vc" style="width:auto" aria-label="Category"><option value="all">All categories</option>' + cats.map(function (c) { return '<option' + (cat === c ? " selected" : "") + ">" + esc(c) + "</option>"; }).join("") +
      '</select><select class="input" id="vs" style="width:auto" aria-label="Learning status"><option value="all">Any status</option><option value="new"' + (stf === "new" ? " selected" : "") + '>New</option><option value="learning"' + (stf === "learning" ? " selected" : "") + '>Learning</option><option value="known"' + (stf === "known" ? " selected" : "") + '>Known</option></select>' + (mode === "list" ? searchBox("Search words", q) : "") + "</div></div><div id=\"vb\"></div>";
    var vb = $("#vb");
    if (mode === "list") vb.innerHTML = words.length ? '<div class="card" style="padding:6px 0"><table class="table"><thead><tr><th>English</th><th>" + UZ("O‘zbekcha") + "</th><th class="hide-m">Definition</th><th class="hide-m">Python</th><th>Status</th><th></th></tr></thead><tbody>' + words.map(function (w) {
      return "<tr><td><b>" + esc(w.en) + '</b><div class="small faint">' + esc(w.category || "") + "</div></td><td>" + esc(UZ(w.uz)) + '</td><td class="hide-m small">' + esc(w.definition) + (w.example ? '<div class="faint">“' + esc(w.example) + "”</div>" : "") + '</td><td class="hide-m"><code>' + esc(w.python) + "</code></td><td>" + pill(w.status) + '</td><td><button class="btn sm ghost icon" data-edit="' + w.id + '" aria-label="Edit">' + ico("edit") + "</button></td></tr>";
    }).join("") + "</tbody></table></div>" : empty("No words match", "Change the filters.");
    if (mode === "cards") flashcards(vb, words);
    if (mode === "quiz") vocabQuiz(vb, words);
    on(v, "[data-m]", "click", function (e, b) { UI.vm = b.dataset.m; MX.render(); });
    $("#vc").onchange = function () { UI.vc = $("#vc").value; MX.render(); };
    $("#vs").onchange = function () { UI.vs = $("#vs").value; MX.render(); };
    var s = $("[data-search]", v); if (s) s.oninput = function () { UI.vq2 = s.value; clearTimeout(s._t); s._t = setTimeout(function () { MX.render(); var n = $("[data-search]"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    on(v, "[data-edit]", "click", function (e, b) { MX.form("vocab", MX.get("vocab", b.dataset.edit), { title: "Edit word" }); });
    $("#add").onclick = function () { MX.form("vocab", { status: "new", difficulty: "beginner" }, { title: "New word" }); };
    $("#exp").onclick = function () { MX.download("maxs-code-vocabulary-" + MX.today() + ".csv", "﻿" + VCOLS.join(",") + "\n" + S.data.vocab.map(function (w) { return VCOLS.map(function (k) { return csvCell(w[k]); }).join(","); }).join("\n"), "text/csv;charset=utf-8"); };
    $("#imp").onclick = function () { MX.readFile(".csv,text/csv").then(function (f) { if (!f) return; var rows = parseCsv(f.text.replace(/^﻿/, "")); if (!rows.length) return MX.toast("The file is empty.", "err");
      var hdr = rows[0].map(function (h) { return h.trim().toLowerCase(); }), hasHdr = hdr.indexOf("en") >= 0, cols = hasHdr ? hdr : VCOLS, data = (hasHdr ? rows.slice(1) : rows).map(function (r) { var o = {}; cols.forEach(function (c, i) { if (VCOLS.indexOf(c) >= 0) o[c] = (r[i] || "").trim(); }); return o; });
      var bad = data.filter(function (o) { return !o.en; }).length; data = data.filter(function (o) { return o.en; });
      var existing = {}; S.data.vocab.forEach(function (w) { existing[w.en.toLowerCase()] = w.id; });
      data.forEach(function (o) { if (existing[o.en.toLowerCase()]) o.id = existing[o.en.toLowerCase()]; });
      var m = MX.modal("Import vocabulary", "<p>" + data.length + " words found" + (bad ? ", " + bad + " rows without an English word will be skipped" : "") + ". Words you already have (same English word) are updated; the rest are added.</p><p class=\"small faint\">Columns: " + VCOLS.join(", ") + "</p>", { ok: "Import " + data.length + " words" });
      m.ok.onclick = function () { m.ok.disabled = true; MX.api("ln.import", { mode: "merge", data: { vocab: data } }).then(function (j) { m.close(); var r = j.report.vocab; MX.toast("Added " + r.added + ", updated " + r.updated + (r.skipped ? ", skipped " + r.skipped : "") + ".", "ok"); MX.reload(); }).catch(function (e) { MX.toast(e.message, "err"); m.ok.disabled = false; }); };
    }); };
  };
  function markWord(w, ok) {
    var next = ok ? (w.status === "new" ? "learning" : w.correct + 1 >= 3 ? "known" : w.status) : "learning";
    return MX.save("vocab", { id: w.id, reviews: (w.reviews || 0) + 1, correct: ok ? (w.correct || 0) + 1 : 0, status: next, lastReviewed: MX.today() }, true);
  }
  function flashcards(el, words) {
    var deck = words.filter(function (w) { return w.status !== "known"; }); if (!deck.length) deck = words.slice();
    if (!deck.length) { el.innerHTML = empty("No words", "Add words or change the filters."); return; }
    var i = UI.fi || 0; if (i >= deck.length) i = 0; var w = deck[i];
    el.innerHTML = '<div style="max-width:560px;margin:0 auto"><div class="small muted row between" style="margin-bottom:8px"><span>Card ' + (i + 1) + " of " + deck.length + (deck.length < words.length ? " (known words hidden)" : "") + "</span>" + pill(w.status) + '</div><div class="flash" id="fc" tabindex="0" role="button" aria-label="Flip card"><div class="flash-in"><div class="flash-face"><div class="small faint">English</div><div class="w">' + esc(w.en) + '</div><div class="small faint">Click or press Space to see the Uzbek</div></div><div class="flash-face back"><div class="small faint">O‘zbekcha</div><div class="w">' + esc(UZ(w.uz)) + '</div><div class="small muted">' + esc(w.definition) + '</div>' + (w.python ? "<code>" + esc(w.python) + "</code>" : "") + "</div></div></div>" +
      '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="prev">' + ico("back") + '</button><button class="btn" id="again">Still learning</button><button class="btn primary" id="got">I knew it</button><button class="btn" id="next">' + ico("arrow") + "</button></div></div>";
    var fc = $("#fc"), flip = function () { fc.classList.toggle("flip"); };
    fc.onclick = flip; fc.onkeydown = function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } };
    var go = function (d) { UI.fi = (i + d + deck.length) % deck.length; MX.render(); };
    $("#prev").onclick = function () { go(-1); }; $("#next").onclick = function () { go(1); };
    $("#got").onclick = function () { markWord(w, true).then(function () { go(1); }); };
    $("#again").onclick = function () { markWord(w, false).then(function () { go(1); }); };
  }
  function vocabQuiz(el, words) {
    if (words.length < 4) { el.innerHTML = empty("Not enough words", "The quiz needs at least 4 words in the current filter."); return; }
    var Q = UI.vquiz;
    if (!Q || Q.done) {
      var pick = words.slice().sort(function () { return Math.random() - .5; }).slice(0, Math.min(10, words.length));
      Q = UI.vquiz = { items: pick.map(function (w) { var wrong = words.filter(function (x) { return x.id !== w.id; }).sort(function () { return Math.random() - .5; }).slice(0, 3); return { id: w.id, opts: wrong.concat([w]).sort(function () { return Math.random() - .5; }).map(function (x) { return x.uz; }) }; }), i: 0, right: 0 };
    }
    if (Q.i >= Q.items.length) { el.innerHTML = '<div class="card" style="max-width:560px;margin:0 auto;text-align:center"><h2>Quiz finished</h2><p class="v" style="font-size:34px;font-weight:700">' + Q.right + " / " + Q.items.length + '</p><p class="muted">Words you missed moved back to “Learning”.</p><button class="btn primary" id="again">New quiz</button></div>'; $("#again").onclick = function () { Q.done = true; MX.render(); }; return; }
    var it = Q.items[Q.i], w = MX.get("vocab", it.id);
    el.innerHTML = '<div class="card" style="max-width:560px;margin:0 auto"><div class="small muted">Question ' + (Q.i + 1) + " of " + Q.items.length + ' · score ' + Q.right + '</div><h2 style="margin:10px 0">What is “' + esc(w.en) + '” in Uzbek?</h2>' + it.opts.map(function (o, k) { return '<button class="opt" data-o="' + k + '">' + esc(UZ(o)) + "</button>"; }).join("") + '<div id="fb" style="margin-top:10px"></div></div>';
    on(el, "[data-o]", "click", function (e, b) {
      if (it.answered) return; it.answered = true;
      var ok = it.opts[+b.dataset.o] === w.uz; if (ok) Q.right++;
      $$("[data-o]", el).forEach(function (x) { if (it.opts[+x.dataset.o] === w.uz) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
      $("#fb").innerHTML = '<p class="small muted">' + esc(w.definition) + '</p><button class="btn primary" id="nx">Next</button>';
      markWord(w, ok); $("#nx").onclick = function () { Q.i++; MX.render(); }; $("#nx").focus();
    });
  }

  /* =====================================================================  ASSESSMENTS */
  var QTYPES = [["mc", "Multiple choice"], ["tf", "True / false"], ["output", "Predict the output"], ["error", "Find the error"], ["complete", "Complete the code"], ["function", "Write a function"], ["challenge", "Programming challenge"]];
  V.assess = function (v) {
    var as = S.data.assessments;
    v.innerHTML = head("Assessments", "Check what you understand", "Scores show what to revise next — they are not a verdict. Retake as often as you like.", '<button class="btn primary" id="add">' + ico("plus") + "New assessment</button>") +
      (as.length ? '<div class="grid g2">' + as.map(function (a) {
        var at = S.data.attempts.filter(function (x) { return x.assessmentId === a.id; }).sort(function (x, y) { return String(x.at).localeCompare(y.at); }), lastA = at[at.length - 1];
        return '<div class="card"><div class="row between"><span class="eyebrow">' + esc(courseName(a.courseId) || "Assessment") + '</span><span class="small muted">' + (a.questions || []).length + ' questions</span></div><h2 style="margin:8px 0 4px">' + esc(a.title) + '</h2><p class="small muted">' + esc(a.description || "") + "</p>" +
          (at.length ? '<div class="small row between"><span class="muted">' + at.length + " attempt" + (at.length > 1 ? "s" : "") + ' · last</span><b>' + lastA.score + " / " + lastA.max + " (" + Math.round(lastA.score / lastA.max * 100) + "%)</b></div>" + sparkScores(at) : '<p class="small faint">Not taken yet.</p>') +
          '<div class="row" style="margin-top:10px"><a class="btn primary" href="#/take/' + a.id + '">' + ico("play") + (at.length ? "Retake" : "Start") + '</a>' + (lastA ? '<a class="btn" href="#/result/' + lastA.id + '">Last result</a>' : "") + '<button class="btn ghost" data-q="' + a.id + '">Edit questions</button></div></div>';
      }).join("") + "</div>" : empty("No assessments yet", "Create one."));
    $("#add").onclick = function () { MX.form("assessments", {}, { title: "New assessment" }).then(function (a) { editQuestions(a.id); }); };
    on(v, "[data-q]", "click", function (e, b) { editQuestions(b.dataset.q); });
  };
  function sparkScores(at) {
    if (at.length < 2) return "";
    var w = 260, h = 40, pts = at.map(function (a, i) { return [i / (at.length - 1) * (w - 8) + 4, h - 4 - (a.score / a.max) * (h - 8)]; });
    return '<svg class="chart" viewBox="0 0 ' + w + " " + h + '" style="margin-top:6px" role="img" aria-label="Score history"><polyline fill="none" stroke="var(--accent)" stroke-width="2" points="' + pts.map(function (p) { return p.join(","); }).join(" ") + '"/>' + pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="var(--accent)"/>'; }).join("") + "</svg>";
  }
  function editQuestions(id) {
    var a = MX.get("assessments", id), qs = JSON.parse(JSON.stringify(a.questions || []));
    var m = MX.modal("Questions — " + a.title, '<div id="ql"></div><button class="btn" id="qadd" style="margin-top:10px">' + ico("plus") + "Add question</button>", { wide: true, ok: "Save questions" });
    function draw() {
      $("#ql", m.el).innerHTML = qs.length ? qs.map(function (q, i) { return '<div class="card pad-s flat" style="margin-bottom:10px"><div class="row between"><b>Q' + (i + 1) + '</b><button class="btn sm ghost danger" data-rm="' + i + '">Remove</button></div><div class="form" style="margin-top:8px">' +
        '<div class="field"><label>Type</label><select class="input" data-k="type" data-i="' + i + '">' + QTYPES.map(function (t) { return '<option value="' + t[0] + '"' + (q.type === t[0] ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + '</select></div><div class="field"><label>Topic (for revision tracking)</label><input class="input" data-k="topic" data-i="' + i + '" value="' + esc(q.topic || "") + '"></div>' +
        '<div class="field full"><label>Question</label><textarea class="input" rows="2" data-k="prompt" data-i="' + i + '">' + esc(q.prompt || "") + '</textarea></div><div class="field full"><label>Code (optional)</label><textarea class="input mono" rows="3" data-k="code" data-i="' + i + '">' + esc(q.code || "") + "</textarea></div>" +
        '<div class="field full"><label>Options (one per line — multiple choice, true/false, find the error)</label><textarea class="input" rows="3" data-k="options" data-i="' + i + '">' + esc((q.options || []).join("\n")) + '</textarea></div><div class="field"><label>Correct answer</label><input class="input" data-k="answer" data-i="' + i + '" value="' + esc(q.answer || "") + '"></div>' +
        '<div class="field"><label>Chapter</label><select class="input" data-k="chapterId" data-i="' + i + '"><option value="">—</option>' + S.data.chapters.slice().sort(MX.byOrder).map(function (c) { return '<option value="' + c.id + '"' + (q.chapterId === c.id ? " selected" : "") + ">Ch " + c.num + " — " + esc(c.title) + "</option>"; }).join("") + '</select></div><div class="field full"><label>Explanation (shown after answering)</label><textarea class="input" rows="2" data-k="explanation" data-i="' + i + '">' + esc(q.explanation || "") + "</textarea></div></div></div>"; }).join("") : '<p class="muted">No questions yet.</p>';
      on(m.el, "[data-rm]", "click", function (e, b) { qs.splice(+b.dataset.rm, 1); draw(); });
      on(m.el, "[data-k]", "input", function (e, el) { var q = qs[+el.dataset.i], k = el.dataset.k; q[k] = k === "options" ? el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean) : el.value; });
      on(m.el, "select[data-k]", "change", function (e, el) { qs[+el.dataset.i][el.dataset.k] = el.value; });
    }
    draw();
    $("#qadd", m.el).onclick = function () { qs.push({ id: "q" + MX.sid(), type: "mc", prompt: "", options: [], answer: "", points: 1 }); draw(); };
    m.ok.onclick = function () { m.ok.disabled = true; MX.save("assessments", { id: a.id, questions: qs }).then(function () { m.close(); MX.render(); }).catch(function () { m.ok.disabled = false; }); };
  }
  var norm = function (s) { return String(s || "").replace(/\r/g, "").trim().replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").toLowerCase(); };
  V.take = function (v, r) {
    var a = MX.get("assessments", r.id); if (!a) return V.notfound(v);
    var qs = a.questions || []; if (!qs.length) { v.innerHTML = empty("No questions yet", "Add questions first.", '<a class="btn" href="#/assess">Back</a>'); return; }
    var T = UI.take && UI.take.id === a.id ? UI.take : (UI.take = { id: a.id, answers: {}, self: {} });
    v.innerHTML = head(courseName(a.courseId), a.title, esc(a.description || ""), '<span class="small muted" id="cnt"></span>') + '<div class="stack" style="max-width:860px">' + qs.map(function (q, i) {
      var inp;
      if (["mc", "tf", "error"].indexOf(q.type) >= 0 && (q.options || []).length) inp = q.options.map(function (o, k) { return '<button class="opt" data-q="' + q.id + '" data-v="' + esc(o) + '" aria-pressed="' + (T.answers[q.id] === o) + '">' + esc(o) + "</button>"; }).join("");
      else if (q.type === "function" || q.type === "challenge") inp = '<textarea class="input mono" rows="6" data-qt="' + q.id + '" placeholder="Write your code…">' + esc(T.answers[q.id] || "") + '</textarea><p class="small faint">You mark this one yourself after comparing with the model answer.</p>';
      else inp = '<input class="input mono" data-qt="' + q.id + '" value="' + esc(T.answers[q.id] || "") + '" placeholder="' + (q.type === "output" ? "Exact output" : "Your answer") + '">';
      return '<div class="card"><div class="row between"><span class="eyebrow">Q' + (i + 1) + " · " + esc((QTYPES.find(function (t) { return t[0] === q.type; }) || [0, ""])[1]) + '</span><span class="small faint">' + esc(q.topic || "") + '</span></div><p style="margin:8px 0;font-weight:550">' + esc(q.prompt) + "</p>" + (q.code ? MX.code(q.code) : "") + inp + "</div>";
    }).join("") + '<div class="row" style="justify-content:flex-end"><button class="btn" id="clear">Clear answers</button><button class="btn primary" id="finish">' + ico("check") + "Finish and see results</button></div></div>";
    var count = function () { $("#cnt").textContent = Object.keys(T.answers).filter(function (k) { return String(T.answers[k]).trim(); }).length + " / " + qs.length + " answered"; }; count();
    on(v, "[data-q]", "click", function (e, b) { T.answers[b.dataset.q] = b.dataset.v; $$('[data-q="' + b.dataset.q + '"]', v).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); count(); });
    on(v, "[data-qt]", "input", function (e, el) { T.answers[el.dataset.qt] = el.value; count(); });
    $("#clear").onclick = function () { UI.take = null; MX.render(); };
    $("#finish").onclick = function () {
      var self = qs.filter(function (q) { return q.type === "function" || q.type === "challenge"; });
      var finish = function (selfOk) {
        var max = 0, score = 0, weak = {}, answers = qs.map(function (q) {
          var pts = q.points || 1, given = T.answers[q.id] || "", ok, isSelf = q.type === "function" || q.type === "challenge";
          ok = isSelf ? !!selfOk[q.id] : norm(given) === norm(q.answer) && !!String(given).trim();
          max += pts; if (ok) score += pts; else if (q.topic) weak[q.topic] = 1;
          return { qid: q.id, given: given, ok: ok, selfMarked: isSelf };
        });
        $("#finish").disabled = true;
        MX.save("attempts", { assessmentId: a.id, at: new Date().toISOString(), score: score, max: max, answers: answers, weak: Object.keys(weak) }, true).then(function (at) { UI.take = null; MX.go("result/" + at.id); });
      };
      if (!self.length) return finish({});
      var m = MX.modal("Mark your code answers", self.map(function (q) { return '<div class="card pad-s flat" style="margin-bottom:10px"><b>' + esc(q.prompt) + '</b><div class="grid g2" style="margin-top:8px"><div><div class="small faint">Your answer</div><div class="console" style="min-height:0">' + esc(T.answers[q.id] || "(empty)") + '</div></div><div><div class="small faint">Model answer</div><div class="console" style="min-height:0">' + esc(q.answer || "") + '</div></div></div><label class="check"><input type="checkbox" data-self="' + q.id + '"><span>My answer is correct</span></label></div>'; }).join(""), { wide: true, ok: "See results" });
      m.ok.onclick = function () { var s = {}; $$("[data-self]", m.el).forEach(function (c) { s[c.dataset.self] = c.checked; }); m.close(); finish(s); };
    };
  };
  TT.take = function (r) { var a = MX.get("assessments", r.id); return [["Assessments", "assess"], a ? a.title : "Assessment"]; };
  V.result = function (v, r) {
    var at = MX.get("attempts", r.id), a = at && MX.get("assessments", at.assessmentId); if (!at || !a) return V.notfound(v);
    var p = at.max ? at.score / at.max : 0, wrong = (at.answers || []).filter(function (x) { return !x.ok; });
    var chs = {}; wrong.forEach(function (w) { var q = (a.questions || []).find(function (x) { return x.id === w.qid; }); if (q && q.chapterId) chs[q.chapterId] = (chs[q.chapterId] || 0) + 1; });
    var all = S.data.attempts.filter(function (x) { return x.assessmentId === a.id; }).sort(function (x, y) { return String(x.at).localeCompare(y.at); });
    v.innerHTML = head("Result · " + MX.fmtDate(at.at), a.title, "", '<a class="btn" href="#/assess">All assessments</a><a class="btn primary" href="#/take/' + a.id + '">' + ico("refresh") + "Retake</a>") +
      '<div class="grid g-side"><div class="stack">' + (at.answers || []).map(function (ans, i) {
        var q = (a.questions || []).find(function (x) { return x.id === ans.qid; }); if (!q) return "";
        return '<div class="card pad-s"><div class="row between"><b>Q' + (i + 1) + ". " + esc(q.prompt) + "</b>" + (ans.ok ? '<span class="pill ok">Correct</span>' : '<span class="pill bad">Review</span>') + "</div>" + (q.code ? MX.code(q.code) : "") +
          (ans.ok ? "" : '<div class="small" style="margin-top:6px"><span class="faint">Your answer:</span> <code>' + esc(ans.given || "(empty)") + '</code><br><span class="faint">Correct answer:</span> <code>' + esc(q.answer) + "</code></div>") + (q.explanation && !ans.ok ? '<p class="small muted" style="margin-top:6px">' + esc(q.explanation) + "</p>" : "") + "</div>";
      }).join("") + '</div><div class="stack"><div class="card" style="text-align:center"><div class="ring" style="--p:' + MX.pct(p) + ';width:110px;height:110px;margin:0 auto" data-label="' + MX.pct(p) + '%"></div><h2 style="margin-top:10px">' + at.score + " / " + at.max + '</h2><p class="small muted">' + (p >= .8 ? "Strong understanding. Keep it fresh with practice." : p >= .5 ? "A solid base with clear gaps — the plan below targets them." : "This shows exactly where to focus. Revise the topics below, then retake.") + "</p>" + (all.length > 1 ? sparkScores(all) + '<div class="small faint">' + all.length + " attempts</div>" : "") + "</div>" +
      '<div class="card"><h2>Revision plan</h2>' + (Object.keys(chs).length ? '<div class="list">' + Object.keys(chs).sort(function (x, y) { return chs[y] - chs[x]; }).map(function (id) { return '<a class="item" href="#/chapter/' + id + '"><span class="num">' + chs[id] + '</span><div class="grow"><div class="t">' + esc(chapterName(id)) + '</div><div class="d">Re-read the study notes, redo the examples, then the exercises</div></div></a>'; }).join("") + "</div>" : '<p class="muted small">Nothing to revise from this attempt.</p>') +
      ((at.weak || []).length ? '<div class="small faint" style="margin-top:10px">Weak topics</div><div class="chips" style="margin-top:4px">' + at.weak.map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("") + "</div>" : "") + "</div></div></div>";
  };
  TT.result = function (r) { return [["Assessments", "assess"], "Result"]; };

  /* =====================================================================  ANALYTICS */
  V.analytics = function (v) {
    var D = S.data, weeks = [], today = new Date();
    for (var w = 7; w >= 0; w--) { var s = new Date(today); s.setDate(s.getDate() - ((s.getDay() + 6) % 7) - w * 7); var e = new Date(s); e.setDate(e.getDate() + 6); var sk = MX.dayKey(s), ek = MX.dayKey(e);
      weeks.push({ label: s.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), min: D.sessions.filter(function (x) { return x.date >= sk && x.date <= ek; }).reduce(function (a, x) { return a + x.minutes; }, 0), lessons: D.lessons.filter(function (l) { return l.completedAt >= sk && l.completedAt <= ek; }).length }); }
    var maxMin = Math.max.apply(null, weeks.map(function (x) { return x.min; }).concat([60]));
    var W = 640, H = 170, bw = (W - 40) / weeks.length;
    var chart = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Study minutes per week"><line x1="30" y1="140" x2="' + W + '" y2="140" stroke="var(--line2)"/>' + weeks.map(function (x, i) { var hgt = x.min / maxMin * 120, xx = 36 + i * bw; return '<rect x="' + xx + '" y="' + (140 - hgt) + '" width="' + (bw - 14) + '" height="' + Math.max(hgt, x.min ? 2 : 0) + '" rx="5" fill="url(#g)"><title>' + x.label + ": " + MX.mins(x.min) + "</title></rect>" + (x.min ? '<text x="' + (xx + (bw - 14) / 2) + '" y="' + (134 - hgt) + '" text-anchor="middle">' + Math.round(x.min / 6) / 10 + "h</text>" : "") + '<text x="' + (xx + (bw - 14) / 2) + '" y="158" text-anchor="middle">' + x.label + "</text>"; }).join("") +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a58bff"/><stop offset="1" stop-color="#7c95ff"/></linearGradient></defs></svg>';
    var courses = D.courses.slice().sort(MX.byOrder), weak = M.weak(), lastAttempt = {};
    D.attempts.forEach(function (a) { if (!lastAttempt[a.assessmentId] || a.at > lastAttempt[a.assessmentId].at) lastAttempt[a.assessmentId] = a; });
    v.innerHTML = head("Progress Analytics", "How your learning is going", "Every number here comes from what you saved. DataCamp progress, MAX'S CODE progress and project progress are kept separate.", '<button class="btn" id="log">' + ico("clock") + 'Log study time</button><button class="btn" id="exp">' + ico("download") + "Export progress</button>") +
      '<div class="grid g4 keep2">' + stat("Overall roadmap", MX.pct(M.overall()) + "%", bar(M.overall(), "thin"), "roadmap") + stat("Study time", MX.mins(M.minutes()), D.sessions.length + " sessions", "clock") +
      stat("Lessons completed", D.lessons.filter(function (l) { return l.status === "completed"; }).length + " / " + D.lessons.length, D.lessons.filter(function (l) { return l.status === "needs_revision"; }).length + " need revision", "videos") + stat("Exercises solved", M.solved().length + " / " + D.exercises.length, D.submissions.length + " submissions", "lab") + "</div>" +
      '<div class="grid g-side" style="margin-top:14px"><div class="card"><div class="card-head"><h2>Weekly study time</h2><span class="small muted">last 8 weeks</span></div>' + (D.sessions.length ? chart : empty("No study sessions yet", "Use the Study timer at the top, or log time manually.")) + "</div>" +
      '<div class="card"><h2>Topics needing revision</h2>' + (weak.length ? '<div class="list">' + weak.slice(0, 8).map(function (w) { return '<a class="item" href="' + (w.lessonId ? "#/lesson/" + w.lessonId : w.chapterId ? "#/chapter/" + w.chapterId : "#/assess") + '"><span class="num">' + w.count + '</span><div class="grow"><div class="t">' + esc(w.topic) + '</div><div class="d">' + esc(w.source) + "</div></div></a>"; }).join("") + "</div>" : '<p class="muted small">Take an assessment or mark a lesson “needs revision” to see topics here.</p>') + "</div></div>" +
      '<div class="grid g3" style="margin-top:14px"><div class="card"><h2>MAX\'S CODE progress</h2>' + courses.map(function (c) { var p = M.courseProgress(c); return '<div style="margin-bottom:12px"><div class="row between small"><a href="#/course/' + c.id + '">' + esc(c.title) + "</a><b>" + MX.pct(p) + "%</b></div>" + bar(p) + '<div class="small faint" style="margin-top:3px">' + M.chaptersOf(c.id).map(function (ch) { return "Ch" + ch.num + " " + MX.pct(M.chapterProgress(ch)) + "%"; }).join(" · ") + "</div></div>"; }).join("") + "</div>" +
      '<div class="card"><h2>Course platform (recorded)</h2>' + courses.map(function (c) { var e = c.external || {}; return '<div style="margin-bottom:12px"><div class="row between small"><span>' + esc(c.title) + "</span><b>" + (e.progress != null ? e.progress + "%" : "—") + "</b></div>" + bar((e.progress || 0) / 100, "ok") + (e.scoreMax ? '<div class="small faint" style="margin-top:3px">Assessment ' + e.score + " / " + e.scoreMax + "</div>" : "") + "</div>"; }).join("") + '<p class="small faint">Typed in on each course page. Completing lessons here never changes these numbers.</p></div>' +
      '<div class="card"><h2>Projects</h2>' + D.projects.slice().sort(MX.byOrder).map(function (p) { var t = p.tasks || [], d = t.filter(function (x) { return x.done; }).length; return '<div style="margin-bottom:12px"><div class="row between small"><a href="#/project/' + p.id + '">' + esc(p.name) + "</a>" + pill(p.status) + "</div>" + bar(t.length ? d / t.length : 0, "thin") + '<div class="small faint" style="margin-top:3px">' + d + "/" + t.length + " tasks</div></div>"; }).join("") + "</div></div>" +
      '<div class="card" style="margin-top:14px"><h2>Assessment scores</h2>' + (Object.keys(lastAttempt).length ? '<table class="table"><thead><tr><th>Assessment</th><th>Attempts</th><th>Best</th><th>Latest</th></tr></thead><tbody>' + Object.keys(lastAttempt).map(function (id) { var a = MX.get("assessments", id), all = D.attempts.filter(function (x) { return x.assessmentId === id; }); return "<tr><td>" + esc(a ? a.title : id) + "</td><td>" + all.length + "</td><td>" + Math.max.apply(null, all.map(function (x) { return Math.round(x.score / x.max * 100); })) + "%</td><td>" + lastAttempt[id].score + " / " + lastAttempt[id].max + "</td></tr>"; }).join("") + "</tbody></table>" : '<p class="muted small">No attempts yet.</p>') +
      (D.courses.some(function (c) { return c.external && c.external.scoreMax; }) ? '<p class="small faint" style="margin-top:8px">Recorded course-platform scores: ' + D.courses.filter(function (c) { return c.external && c.external.scoreMax; }).map(function (c) { return esc(c.title) + " " + c.external.score + "/" + c.external.scoreMax; }).join(" · ") + "</p>" : "") + "</div>" +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h2>Study sessions</h2></div>' + (D.sessions.length ? '<table class="table"><thead><tr><th>Date</th><th>Type</th><th>Time</th><th>Note</th><th></th></tr></thead><tbody>' + D.sessions.slice().sort(function (a, b) { return String(b.date).localeCompare(a.date); }).slice(0, 20).map(function (s) { return "<tr><td>" + MX.fmtDate(s.date) + "</td><td>" + esc(s.kind) + "</td><td>" + MX.mins(s.minutes) + "</td><td>" + esc(s.note || (s.lessonId && MX.get("lessons", s.lessonId) ? MX.get("lessons", s.lessonId).title : "")) + '</td><td><button class="btn sm ghost icon" data-ds="' + s.id + '" aria-label="Delete session">' + ico("trash") + "</button></td></tr>"; }).join("") + "</tbody></table>" : '<p class="muted small">No sessions yet.</p>') + "</div>";
    $("#log").onclick = function () { MX.form("sessions", { date: MX.today(), minutes: 30, kind: "lesson" }, { title: "Log study time", wide: false }); };
    on(v, "[data-ds]", "click", function (e, b) { MX.confirm("Delete this study session?").then(function (ok) { if (ok) MX.remove("sessions", b.dataset.ds).then(MX.render); }); });
    $("#exp").onclick = function () {
      var rows = [["course", "chapter", "lessons", "completed", "maxs_code_progress_pct", "platform_progress_pct", "platform_score"]];
      courses.forEach(function (c) { M.chaptersOf(c.id).forEach(function (ch) { var ls = M.lessonsOf(ch.id); rows.push([c.title, "Ch " + ch.num + " " + ch.title, ls.length, ls.filter(function (l) { return l.status === "completed"; }).length, MX.pct(M.chapterProgress(ch)), c.external && c.external.progress != null ? c.external.progress : "", c.external && c.external.scoreMax ? c.external.score + "/" + c.external.scoreMax : ""]); }); });
      MX.download("maxs-code-progress-" + MX.today() + ".csv", "﻿" + rows.map(function (r) { return r.map(csvCell).join(","); }).join("\n"), "text/csv;charset=utf-8");
    };
  };

  /* =====================================================================  RESOURCES */
  V.resources = function (v) {
    var rs = S.data.resources.slice().sort(function (a, b) { return a.title.localeCompare(b.title); });
    v.innerHTML = head("Resources", "Learning resources", "Documentation, articles and tools you trust. Add only links you have checked.", '<button class="btn primary" id="add">' + ico("plus") + "Add resource</button>") +
      (rs.length ? '<div class="card"><div class="list">' + rs.map(function (r) { return '<div class="item"><span class="num">' + ico("link") + '</span><div class="grow"><div class="t"><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title) + '</a></div><div class="d">' + esc(r.kind) + (r.courseId ? " · " + esc(courseName(r.courseId)) : "") + (r.notes ? " · " + esc(r.notes) : "") + '</div></div><button class="btn sm ghost icon" data-edit="' + r.id + '" aria-label="Edit">' + ico("edit") + '</button><button class="btn sm ghost icon" data-del="' + r.id + '" aria-label="Delete">' + ico("trash") + "</button></div>"; }).join("") + "</div></div>" : empty("No resources yet", "Add documentation or articles you use."));
    $("#add").onclick = function () { MX.form("resources", { kind: "documentation" }, { title: "New resource", wide: false }); };
    on(v, "[data-edit]", "click", function (e, b) { MX.form("resources", MX.get("resources", b.dataset.edit), { title: "Edit resource", wide: false }); });
    on(v, "[data-del]", "click", function (e, b) { MX.confirm("Delete this resource?").then(function (ok) { if (ok) MX.remove("resources", b.dataset.del).then(MX.render); }); });
  };

  /* =====================================================================  SETTINGS */
  V.settings = function (v) {
    var st = S.settings, sch = st.schedule || {}, days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    v.innerHTML = head("Settings", "Plan and preferences", "Your weekly study plan drives Today's mission on the Overview. Understanding matters more than speed.") +
      '<div class="grid g-side"><div class="card"><h2>Weekly learning schedule</h2><p class="small muted">One activity per line. Untick a day to make it a rest day.</p><div class="stack" style="gap:10px">' + days.map(function (d) {
        return '<div class="row" style="align-items:flex-start"><label class="check" style="width:140px"><input type="checkbox" data-day="' + d + '"' + ((st.studyDays || []).indexOf(d) >= 0 ? " checked" : "") + "><span>" + DAY_NAMES[d] + '</span></label><textarea class="input" rows="2" data-plan="' + d + '" style="flex:1">' + esc((sch[d] || []).join("\n")) + "</textarea></div>";
      }).join("") + '</div></div><div class="stack"><div class="card"><h2>Targets</h2><div class="stack" style="gap:10px"><div class="field"><label for="dm">Daily study time (minutes)</label><input class="input" id="dm" type="number" min="10" value="' + (st.dailyMinutes || 60) + '"></div>' +
      '<div class="field"><label for="vpd">Videos per study day</label><input class="input" id="vpd" type="number" min="1" max="10" value="' + (st.videosPerDay || 2) + '"><span class="hint">Recommended: 1–3, depending on difficulty.</span></div><div class="field"><label for="wt">Weekly target (minutes)</label><input class="input" id="wt" type="number" min="0" value="' + (st.weeklyTarget || 0) + '"></div>' +
      '<div class="field"><label for="cc">Current course</label><select class="input" id="cc">' + S.data.courses.slice().sort(MX.byOrder).map(function (c) { return '<option value="' + c.id + '"' + (st.currentCourseId === c.id ? " selected" : "") + ">" + esc(c.title) + "</option>"; }).join("") + "</select></div></div></div>" +
      '<div class="card"><h2>Reminders</h2><label class="check"><input type="checkbox" id="rem"' + (st.reminders ? " checked" : "") + '><span>Remind me to study while this page is open</span></label><div class="field" style="margin-top:6px"><label for="rt">Time</label><input class="input" id="rt" type="time" value="' + esc(st.reminderTime || "18:00") + '"></div><p class="small faint">Uses browser notifications; they only work while MAX\'S CODE is open in a tab.</p></div>' +
      '<button class="btn primary" id="save">Save plan and preferences</button></div></div>' +
      '<div class="grid g2" style="margin-top:14px"><div class="card"><h2>Backup and restore</h2><p class="small muted">A JSON backup contains every course, lesson, journal entry, snippet, word, project, assessment and session.</p><div class="row"><button class="btn" id="bk">' + ico("download") + 'Download JSON backup</button><button class="btn" id="rs">' + ico("upload") + "Restore / import JSON</button></div></div>" +
      '<div class="card"><h2>Curriculum</h2><p class="small muted">Adds any starting records you deleted (by id). Your edits and progress are never overwritten.</p><button class="btn" id="seed">' + ico("refresh") + "Restore missing starter content</button></div></div>";
    $("#save").onclick = function () {
      var schedule = {}, studyDays = [];
      days.forEach(function (d) { schedule[d] = $('[data-plan="' + d + '"]').value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean); if ($('[data-day="' + d + '"]').checked) studyDays.push(d); });
      var rem = $("#rem").checked;
      MX.saveSettings({ schedule: schedule, studyDays: studyDays, dailyMinutes: +$("#dm").value, videosPerDay: +$("#vpd").value, weeklyTarget: +$("#wt").value, currentCourseId: $("#cc").value, reminders: rem, reminderTime: $("#rt").value }).then(function () { if (rem && window.Notification && Notification.permission === "default") Notification.requestPermission(); });
    };
    $("#bk").onclick = function () { MX.api("ln.export").then(function (j) { MX.download("maxs-code-backup-" + MX.today() + ".json", JSON.stringify(j.backup, null, 2), "application/json"); }).catch(function (e) { MX.toast(e.message, "err"); }); };
    $("#rs").onclick = function () { MX.readFile(".json,application/json").then(function (f) { if (!f) return; var data; try { data = JSON.parse(f.text); } catch (e) { return MX.toast("That is not a valid JSON file.", "err"); }
      var counts = MX.TYPES.filter(function (t) { return Array.isArray(data[t]); }).map(function (t) { return data[t].length + " " + t; });
      if (!counts.length) return MX.toast("No MAX'S CODE data found in that file.", "err");
      var m = MX.modal("Import backup", "<p>Found: " + esc(counts.join(", ")) + '.</p><label class="check"><input type="radio" name="mode" value="merge" checked><span><b>Merge</b> — add new records and update ones with the same id</span></label><label class="check"><input type="radio" name="mode" value="replace"><span><b>Replace</b> — every type in the file replaces what you have now</span></label><p class="small faint">Every record is validated; invalid rows are skipped and reported.</p>', { ok: "Import" });
      m.ok.onclick = function () { var mode = $('input[name="mode"]:checked', m.el).value; m.ok.disabled = true; MX.api("ln.import", { mode: mode, data: data }).then(function (j) { m.close(); var rep = Object.keys(j.report).filter(function (k) { return typeof j.report[k] === "object"; }).map(function (k) { var r = j.report[k]; return k + ": +" + r.added + " ~" + r.updated + (r.skipped ? " ✕" + r.skipped : ""); }); MX.toast("Imported — " + rep.join(" · "), "ok"); MX.reload(); }).catch(function (e) { MX.toast(e.message, "err"); m.ok.disabled = false; }); };
    }); };
    $("#seed").onclick = function (e) { e.target.disabled = true; MX.api("ln.seed").then(function (j) { var n = Object.keys(j.added).reduce(function (a, k) { return a + j.added[k]; }, 0); MX.toast(n ? "Restored " + n + " starter records." : "Nothing was missing.", "ok"); return MX.reload(); }).catch(function (err) { MX.toast(err.message, "err"); e.target.disabled = false; }); };
  };

  /* ---------- My profile: what the student shows about themselves, with a live preview ---------- */
  TT.profile = function () { return [MX.L("My profile")]; };
  V.profile = function (v) {
    var p = MX.profile(), me = S.me || {}, LEVELS = [["beginner", "Beginner"], ["intermediate", "Intermediate"], ["advanced", "Advanced"]];
    var COLORS = Object.keys(MX.AVATAR);
    var provider = me.provider ? me.provider.charAt(0).toUpperCase() + me.provider.slice(1) : (S.role === "student" ? "Student" : "Admin password");
    var field = function (id, label, value, attrs, hint) { return '<div class="field"><label for="' + id + '">' + label + '</label><input class="input" id="' + id + '" value="' + esc(value || "") + '"' + (attrs || "") + ">" + (hint ? '<span class="hint">' + hint + "</span>" : "") + "</div>"; };
    v.innerHTML = head("Profile", MX.L("My profile"), "How you appear in Max’s Code. Only you can see your learning space." + (S.demo ? " <b>Demo:</b> changes stay in this tab." : "")) +
      '<div class="grid g-side"><div class="card"><h2>Edit profile</h2><div class="form">' +
        field("pfName", "Display name", p.name || me.name || "", ' maxlength="60" autocomplete="name"', "Used in the sidebar and greetings.") +
        field("pfHead", "Headline", p.headline, ' maxlength="100" placeholder="e.g. Learning Python to build AI tools"') +
        '<div class="field"><label for="pfLevel">Level</label><select class="input" id="pfLevel">' + LEVELS.map(function (l) { return '<option value="' + l[0] + '"' + ((p.level || "beginner") === l[0] ? " selected" : "") + ">" + l[1] + "</option>"; }).join("") + "</select></div>" +
        field("pfCity", "City", p.city, ' maxlength="60" placeholder="e.g. Tashkent"') +
        '<div class="field" style="grid-column:1/-1"><label for="pfGoal">Learning goal</label><input class="input" id="pfGoal" maxlength="200" value="' + esc(p.goal || "") + '" placeholder="e.g. Finish the Python track and ship my first project"></div>' +
        '<div class="field" style="grid-column:1/-1"><label for="pfBio">About me</label><textarea class="input" id="pfBio" rows="4" maxlength="600" placeholder="A few words about you and why you are learning.">' + esc(p.bio || "") + "</textarea></div>" +
        field("pfGh", "GitHub", p.github, ' maxlength="40" placeholder="username" autocapitalize="none" spellcheck="false"') +
        field("pfTg", "Telegram", p.telegram, ' maxlength="40" placeholder="username" autocapitalize="none" spellcheck="false"') +
        '<div class="field" style="grid-column:1/-1"><label for="pfWeb">Website</label><input class="input" id="pfWeb" type="url" maxlength="300" value="' + esc(p.website || "") + '" placeholder="https://"></div>' +
        '<div class="field" style="grid-column:1/-1"><label>Avatar colour</label><div class="pf-colors" role="radiogroup" aria-label="Avatar colour">' + COLORS.map(function (c) {
          return '<button type="button" class="pf-color" role="radio" data-color="' + c + '" aria-checked="' + ((p.color || "accent") === c) + '" aria-label="' + c + '" style="background:' + MX.AVATAR[c] + '"></button>'; }).join("") + "</div></div>" +
      '</div><div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn primary" id="pfSave">' + ico("check") + "Save profile</button></div></div>" +
      '<div class="stack"><div class="card pf-card" id="pfPreview"></div>' +
        '<div class="card"><h2>Account</h2><dl class="pf-dl"><dt>Signed in with</dt><dd>' + esc(provider) + "</dd>" + (me.email ? "<dt>Email / handle</dt><dd>" + esc(me.email) + "</dd>" : "") + "<dt>Role</dt><dd>" + esc(S.role === "student" ? "Student" : "Admin") + "</dd></dl>" +
        '<p class="small faint" style="margin:10px 0 0">Your sign-in account is managed by ' + esc(provider === "Demo" ? "the public demo" : provider) + ". This page only changes how you appear here.</p></div></div></div>";
    var color = p.color || "accent";
    function val(id) { return $("#" + id).value.trim(); }
    function preview() {
      var name = val("pfName") || "Student", lvl = $("#pfLevel").value, links = [];
      var gh = val("pfGh").replace(/^@+/, ""), tg = val("pfTg").replace(/^@+/, ""), web = val("pfWeb");
      if (gh) links.push('<a href="https://github.com/' + encodeURIComponent(gh) + '" target="_blank" rel="noopener">GitHub · ' + esc(gh) + "</a>");
      if (tg) links.push('<a href="https://t.me/' + encodeURIComponent(tg) + '" target="_blank" rel="noopener">Telegram · @' + esc(tg) + "</a>");
      if (/^https?:\/\//i.test(web)) links.push('<a href="' + esc(web) + '" target="_blank" rel="noopener">' + esc(web.replace(/^https?:\/\//i, "").replace(/\/$/, "")) + "</a>");
      $("#pfPreview").innerHTML = '<div class="pf-top"><span class="pf-av" style="background:' + MX.AVATAR[color] + '">' + esc(name.charAt(0).toUpperCase()) + '</span><div class="pf-id"><b>' + esc(name) + "</b>" +
        (val("pfHead") ? "<span>" + esc(val("pfHead")) + "</span>" : '<span class="faint">Add a headline</span>') + "</div></div>" +
        '<div class="chips" style="margin:12px 0 0"><span class="pill info">' + esc(LEVELS.filter(function (l) { return l[0] === lvl; })[0][1]) + "</span>" + (val("pfCity") ? '<span class="chip">' + esc(val("pfCity")) + "</span>" : "") + "</div>" +
        (val("pfGoal") ? '<p class="pf-goal"><b>Goal</b> ' + esc(val("pfGoal")) + "</p>" : "") +
        (val("pfBio") ? '<p class="pf-bio">' + esc(val("pfBio")) + "</p>" : "") +
        (links.length ? '<div class="pf-links">' + links.join("") + "</div>" : "");
    }
    v.addEventListener("input", function (e) { if (e.target.closest(".form")) preview(); });
    $("#pfLevel").onchange = preview;
    $$(".pf-color", v).forEach(function (b) { b.onclick = function () { color = b.dataset.color; $$(".pf-color", v).forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); }); preview(); }; });
    preview();
    $("#pfSave").onclick = function () {
      var web = val("pfWeb");
      if (web && !/^https?:\/\/[^\s"'<>]+$/i.test(web)) return MX.toast("The website must start with https://", "err");
      var b = $("#pfSave"); b.disabled = true;
      MX.saveSettings({ profile: { name: val("pfName"), headline: val("pfHead"), level: $("#pfLevel").value, city: val("pfCity"), goal: val("pfGoal"), bio: $("#pfBio").value.trim(),
        github: val("pfGh"), telegram: val("pfTg"), website: web, color: color } }, !!S.demo).then(function () {
        if (!S.demo) MX.toast("Profile saved.", "ok");
        b.disabled = false; MX.render();
      }).catch(function () { b.disabled = false; });
    };
  };

  V.notfound = function (v) { v.innerHTML = empty("Not found", "This page or record does not exist (it may have been deleted).", '<a class="btn" href="#/overview">Go to Overview</a>'); };

  // study reminder (only while the tab is open; Notification permission asked from Settings)
  setInterval(function () {
    var st = S.settings; if (!st || !st.reminders || !st.reminderTime || !window.Notification || Notification.permission !== "granted") return;
    var now = new Date(), hm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0"), key = "mxc_rem_" + MX.today();
    if (hm === st.reminderTime && !localStorage.getItem(key) && !(st.timer && st.timer.startedAt)) { localStorage.setItem(key, "1"); new Notification("MAX'S CODE", { body: "Time to study. One concept at a time." }); }
  }, 30000);
})();
