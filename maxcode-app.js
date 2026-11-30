/* MAX'S CODE — app core: state, API, router, shell, forms, code editor, Python runner, metrics.
   Views live in maxcode-app-views.js (MX.views). Data: /api/workspace ln.* (owner session), stored in Supabase.
   Rules: statistics come only from saved records; nothing is marked done unless Max does it. */
(function () {
  "use strict";
  var MX = window.MX = { views: {}, titles: {} };
  var $ = MX.$ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = MX.$$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = MX.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  MX.md = function (s) { return window.MCMD ? MCMD.render(String(s || "")).html : "<p>" + esc(s) + "</p>"; };
  MX.code = function (s, lang) { return window.MCMD ? MCMD.codeBlock(String(s || ""), lang || "python") : "<pre>" + esc(s) + "</pre>"; };
  MX.hl = function (s) { return window.MCMD ? MCMD.highlight(String(s || ""), "python") : esc(s); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var dayKey = MX.dayKey = function (d) { d = d ? new Date(d) : new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  MX.today = function () { return dayKey(); };
  MX.fmtDate = function (s) { if (!s) return ""; var d = new Date(s.length === 10 ? s + "T12:00:00" : s); return isNaN(d) ? s : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
  MX.ago = function (s) { if (!s) return ""; var m = (Date.now() - new Date(s)) / 60000; if (m < 1) return "just now"; if (m < 60) return Math.round(m) + " min ago"; if (m < 1440) return Math.round(m / 60) + " h ago"; var d = Math.round(m / 1440); return d < 30 ? d + " d ago" : MX.fmtDate(s); };
  MX.mins = function (m) { m = Math.round(m || 0); return m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : ""); };
  MX.pct = function (x) { return Math.round((x || 0) * 100); };
  MX.sid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };

  /* ---------- icons (stroke, 24 grid) ---------- */
  var P = {
    overview: "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10", roadmap: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14", courses: "M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM4 19a2 2 0 012-2h13",
    videos: "M3 6h13v12H3zM16 10l5-3v10l-5-3", lab: "M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12", projects: "M3 7h6l2 2h10v10H3zM3 7V5h6l2 2",
    journals: "M5 3h11l3 3v15H5zM9 8h6M9 12h6M9 16h4", snippets: "M7 8L3 12l4 4M17 8l4 4-4 4M14 4l-4 16", vocab: "M4 5h7a3 3 0 013 3v12a2 2 0 00-2-2H4zM20 5h-5a3 3 0 00-3 3",
    assess: "M9 11l2 2 4-4M5 4h14v16H5z", analytics: "M4 20V10M10 20V4M16 20v-7M22 20H2", resources: "M10 14a4 4 0 005.66 0l3-3a4 4 0 00-5.66-5.66l-1 1M14 10a4 4 0 00-5.66 0l-3 3a4 4 0 005.66 5.66l1-1",
    settings: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
    plus: "M12 5v14M5 12h14", edit: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4", trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", play: "M7 4l13 8-13 8z", stop: "M6 6h12v12H6z",
    check: "M5 12l5 5 9-10", x: "M6 6l12 12M18 6L6 18", search: "M11 18a7 7 0 110-14 7 7 0 010 14zM21 21l-5-5", copy: "M9 9h11v11H9zM5 15H4V4h11v1", star: "M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.3l1-6.2L3 9.7l6.2-.9z",
    download: "M12 4v11M7 10l5 5 5-5M5 20h14", upload: "M12 20V9M7 14l5-5 5 5M5 4h14", clock: "M12 21a9 9 0 110-18 9 9 0 010 18zM12 7v5l3 2", flame: "M12 3c2 4 6 5 6 10a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 1-8z",
    menu: "M4 6h16M4 12h16M4 18h16", collapse: "M15 6l-6 6 6 6", sun: "M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
    moon: "M21 13A9 9 0 1111 3a7 7 0 0010 10z", profile: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0", logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11", arrow: "M5 12h14M13 6l6 6-6 6", back: "M19 12H5M11 6l-6 6 6 6", target: "M12 21a9 9 0 110-18 9 9 0 010 18zM12 16a4 4 0 110-8 4 4 0 010 8zM12 13a1 1 0 110-2 1 1 0 010 2z",
    book: "M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6a3 3 0 00-3 3v13a2 2 0 012-2h7z", refresh: "M20 11a8 8 0 10-2.3 5.7M20 4v7h-7", printer: "M6 9V3h12v6M6 18H4v-7h16v7h-2M6 14h12v7H6z", link: "M10 14l4-4M8 10l-2 2a3 3 0 004 4l2-2M16 14l2-2a3 3 0 00-4-4l-2 2", github: "M9 19c-4 1.5-4-2-6-2m12 4v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 00-1.3-3.2 4.2 4.2 0 00-.1-3.2s-1-.3-3.4 1.3a11.5 11.5 0 00-6 0C6.8 2.8 5.8 3.1 5.8 3.1a4.2 4.2 0 00-.1 3.2A4.6 4.6 0 004.4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"
  };
  var ico = MX.ico = function (n, cls) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : "") + '><path d="' + (P[n] || P.plus) + '"/></svg>'; };

  /* ---------- state + API ---------- */
  var S = MX.S = { token: sessionStorage.getItem("mxc_token") || "", data: null, revs: {}, settings: {}, route: { name: "overview", id: "" } };
  MX.TYPES = ["courses", "chapters", "lessons", "exercises", "submissions", "journal", "snippets", "vocab", "projects", "assessments", "attempts", "sessions", "resources", "stages"];
  function api(action, params) {
    if (S.demo && !/^ln\.(me|load|export)$/.test(action)) return Promise.reject(new Error(L("The demo doesn't save changes. Sign in with Telegram or email to keep your work.")));
    return fetch("/api/workspace", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + S.token }, body: JSON.stringify(Object.assign({ action: action }, params || {})) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401) { logout(true); throw new Error("Your session ended — sign in again."); }
        if (!r.ok || j.ok === false) { var e = new Error(j.error || "Request failed (" + r.status + ")"); e.status = r.status; throw e; }
        return j;
      }); });
  }
  MX.api = api;

  /* ---------- language (EN / UZ) for the app frame: menu, top bar, sign-in, loading and demo messages ----------
     Uzbek is written in the old spelling here; uz-latin.js shows it in the 2026 alphabet (lang="uz"). */
  var UZ = {
    "Overview": "Umumiy ko‘rinish", "Learning Roadmap": "O‘quv yo‘l xaritasi", "Courses": "Kurslar", "Video Lessons": "Video darslar",
    "Coding Lab": "Kod laboratoriyasi", "Projects": "Loyihalar", "My Journals": "Kundaliklarim", "Code Snippets": "Kod parchalari",
    "Vocabulary": "Lug‘at", "Assessments": "Baholashlar", "Progress Analytics": "Rivojlanish tahlili", "Resources": "Manbalar", "Settings": "Sozlamalar", "My profile": "Mening profilim",
    "Collapse sidebar": "Yon panelni yig‘ish", "Switch theme": "Mavzuni almashtirish", "Sign out": "Chiqish", "Open menu": "Menyuni ochish",
    "Student": "Talaba", "Demo": "Demo", "by UzLeeder": "UzLeeder loyihasi", "Language": "Til",
    "Learning Today.": "Bugun o‘rganaman.", "Engineering Tomorrow.": "Ertaga quraman.",
    "Courses, lessons, a real Python lab, journals, vocabulary and projects — your learning, organised and private.": "Kurslar, darslar, haqiqiy Python laboratoriyasi, kundaliklar, lug‘at va loyihalar — o‘qishingiz tartibli va shaxsiy.",
    "Sign in to MAX'S CODE": "MAX'S CODE'ga kirish", "You’re using the beta/demo version.": "Siz beta/demo versiyadan foydalanyapsiz.",
    "The full version is coming soon.": "To‘liq versiya tez orada chiqadi.", "Try the demo": "Demoni sinab ko‘ring", "Login": "Login", "Password": "Parol",
    "Demo login": "Demo login", "Demo password": "Demo parol", "Open demo": "Demoni ochish", "or sign in": "yoki kiring",
    "Students: log in with Telegram, or get a sign-in code by email. New here? Your account is created the first time — no password needed.": "Talabalar: Telegram orqali kiring yoki emailga kirish kodini oling. Yangimisiz? Hisobingiz birinchi kirishda yaratiladi — parol kerak emas.",
    "or with email": "yoki email orqali", "Admin": "Admin", "Admin password": "Admin paroli", "Open admin panel": "Admin panelni ochish",
    "Email": "Email", "Send me a code": "Menga kod yuboring", "Please enter a valid email address.": "To‘g‘ri email manzilini kiriting.",
    "Starting Max’s Code…": "Max’s Code ishga tushmoqda…", "Connecting…": "Ulanmoqda…", "Loading your courses…": "Kurslaringiz yuklanmoqda…",
    "Preparing the Python lab…": "Python laboratoriyasi tayyorlanmoqda…", "Almost ready…": "Deyarli tayyor…",
    "Demo: changes stay in this tab and aren't saved.": "Demo: o‘zgarishlar faqat shu oynada qoladi va saqlanmaydi.",
    "The demo doesn't save changes. Sign in with Telegram or email to keep your work.": "Demo o‘zgarishlarni saqlamaydi. Ishingizni saqlash uchun Telegram yoki email orqali kiring."
  };
  MX.lang = (function () { try { var l = localStorage.getItem("mxc_lang") || localStorage.getItem("uzleeder_lang"); return l === "uz" ? "uz" : "en"; } catch (e) { return "en"; } })();
  function L(s) { return MX.lang === "uz" && UZ[s] ? UZ[s] : s; }
  MX.L = L;
  document.documentElement.setAttribute("lang", MX.lang);
  function langSwitch() {
    return '<div class="lang-sw" role="group" aria-label="' + L("Language") + '">' + ["en", "uz"].map(function (l) {
      return '<button type="button" data-mxlang="' + l + '" aria-pressed="' + (MX.lang === l) + '">' + l.toUpperCase() + "</button>"; }).join("") + "</div>";
  }
  // light / dark, next to the language switch (top bar and sign-in page). It is the site's own theme setting,
  // so changing it here changes uzleeder.uz too (and the other way round).
  function isLight() { return document.documentElement.getAttribute("data-theme") === "light"; }
  function themeBtn() {
    return '<button type="button" class="btn ghost icon theme-sw" data-mxtheme title="' + L("Switch theme") + '" aria-label="' + L("Switch theme") + '">' + ico(isLight() ? "moon" : "sun") + "</button>";
  }
  document.addEventListener("click", function (e) {
    if (!(e.target.closest && e.target.closest("[data-mxtheme]"))) return;
    var n = isLight() ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", n);
    try { localStorage.setItem("uzleeder_theme", n); } catch (err) {}
    $$("[data-mxtheme]").forEach(function (b) { b.innerHTML = ico(n === "light" ? "moon" : "sun"); });
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-mxlang]"); if (!b || b.dataset.mxlang === MX.lang) return;
    MX.lang = b.dataset.mxlang; try { localStorage.setItem("mxc_lang", MX.lang); } catch (err) {}
    document.documentElement.setAttribute("lang", MX.lang);
    if (S.data) render(); else if ($(".gate")) gate();
  });
  MX.loader = function (text) {
    return "<div class=\"mx-load\" role=\"status\" aria-live=\"polite\"><div class=\"mx-load-orb\" aria-hidden=\"true\"><svg viewBox=\"0 0 48 44\"><path class=\"g\" d=\"M4 41 24 5l20 36\"/><path class=\"g gb\" d=\"M14 41 24 23l10 18\"/><path class=\"a\" d=\"M4 41 24 5l20 36\"/><path class=\"b\" d=\"M14 41 24 23l10 18\"/></svg></div><div class=\"mx-load-word\"><span class=\"term\">&gt;_</span> Max’s Code<i class=\"mx-caret\" aria-hidden=\"true\"></i><span class=\"beta\">Beta/Demo</span></div><div class=\"mx-load-bar\" aria-hidden=\"true\"><i></i></div><p class=\"mx-load-t\">" + esc(L(text)) + "</p></div>";
  };
  MX.loaderSteps = function (steps) {
    var i = 0, t = setInterval(function () {
      var el = $(".mx-load-t"); if (!el) return clearInterval(t);
      i = Math.min(i + 1, steps.length - 1); el.textContent = L(steps[i]); if (i === steps.length - 1) clearInterval(t);
    }, 1250);
  };
  // writes go one at a time, so revisions never race each other
  var queue = Promise.resolve();
  function serial(fn) { var p = queue.then(fn, fn); queue = p.catch(function () {}); return p; }
  // the public demo account: everything works, but changes live only in this tab (the server stores nothing for it)
  var LOADER_MS = 5000;              // the loading screen shows for 5 seconds
  S.loaderUntil = Date.now() + LOADER_MS;
  var DEMO_NOTE = "Demo: changes stay in this tab and aren't saved.";
  var demoToastShown = false;
  function demoNote(quiet) { if (!quiet || !demoToastShown) MX.toast(L(DEMO_NOTE), "ok"); demoToastShown = true; }
  MX.save = function (type, item, quiet) {
    if (S.demo) {
      var now = new Date().toISOString(), list = S.data[type];
      var saved = Object.assign({}, item, { id: item.id || "demo-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), updatedAt: now, createdAt: item.createdAt || now });
      var k = list.findIndex(function (x) { return x.id === saved.id; });
      if (k >= 0) list[k] = saved; else list.push(saved);
      demoNote(quiet);
      return Promise.resolve(saved);
    }
    return serial(function () {
      return api("ln.save", { type: type, item: item, rev: S.revs[type] }).then(function (j) {
        S.revs[type] = j.rev;
        var list = S.data[type], i = list.findIndex(function (x) { return x.id === j.item.id; });
        if (i >= 0) list[i] = j.item; else list.push(j.item);
        if (!quiet) MX.toast("Saved.", "ok");
        return j.item;
      });
    }).catch(function (e) { if (e.status === 409) MX.toast("This list changed in another tab — reloading.", "err"), MX.reload(); else MX.toast(e.message, "err"); throw e; });
  };
  MX.remove = function (type, id) {
    if (S.demo) { S.data[type] = S.data[type].filter(function (x) { return x.id !== id; }); demoNote(); return Promise.resolve(); }
    return serial(function () {
      return api("ln.delete", { type: type, id: id, rev: S.revs[type] }).then(function (j) {
        S.revs[type] = j.rev; S.data[type] = S.data[type].filter(function (x) { return x.id !== id; });
        MX.toast("Deleted.", "ok");
      });
    }).catch(function (e) { MX.toast(e.message, "err"); throw e; });
  };
  MX.saveSettings = function (patch, quiet) {
    if (S.demo) { S.settings = Object.assign({}, S.settings, patch); demoNote(quiet); return Promise.resolve(S.settings); }
    return serial(function () { return api("ln.settings", { settings: patch }); }).then(function (j) { S.settings = j.settings; if (!quiet) MX.toast("Settings saved.", "ok"); return j.settings; })
      .catch(function (e) { MX.toast(e.message, "err"); throw e; });
  };
  MX.reload = function () {
    return api("ln.load").then(function (j) {
      var d = j.data; S.revs = d.revs || {}; S.settings = d.settings || {};
      S.data = {}; MX.TYPES.forEach(function (t) { S.data[t] = d[t] || []; });
      render();
    }).catch(function (e) { if (S.token) $("#root").innerHTML = '<div class="gate"><div class="card"><h1>Could not load</h1><p class="muted">' + esc(e.message) + '</p><button class="btn primary" onclick="location.reload()">Try again</button></div></div>'; });
  };
  MX.get = function (type, id) { return (S.data[type] || []).find(function (x) { return x.id === id; }) || null; };
  MX.byOrder = function (a, b) { return (a.num || a.order || 0) - (b.num || b.order || 0) || String(a.title || a.name || "").localeCompare(b.title || b.name || ""); };

  /* ---------- toast / modal / confirm ---------- */
  MX.toast = function (msg, kind) {
    var t = document.createElement("div"); t.className = "toast " + (kind || ""); t.textContent = msg; $("#toasts").appendChild(t);
    setTimeout(function () { t.remove(); }, kind === "err" ? 6000 : 2600);
  };
  MX.modal = function (title, bodyHtml, opts) {
    opts = opts || {};
    var back = document.createElement("div"); back.className = "modal-back";
    back.innerHTML = '<div class="modal' + (opts.wide ? " wide" : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><header><h2>' + esc(title) + '</h2><button class="btn ghost icon" data-x aria-label="Close">' + ico("x") + '</button></header><div class="body">' + bodyHtml + "</div>" +
      (opts.footer === false ? "" : '<footer>' + (opts.footer || '<button class="btn" data-x>Cancel</button><button class="btn primary" data-ok>' + esc(opts.ok || "Save") + "</button>") + "</footer>") + "</div>";
    var prev = document.activeElement;
    function close() { back.remove(); document.removeEventListener("keydown", key); if (prev && prev.focus) prev.focus(); }
    function key(e) { if (e.key === "Escape") close(); }
    back.addEventListener("mousedown", function (e) { if (e.target === back) close(); });
    $$("[data-x]", back).forEach(function (b) { b.onclick = close; });
    document.addEventListener("keydown", key);
    document.body.appendChild(back);
    var first = $("input,textarea,select", back); if (first) first.focus();
    return { el: back, close: close, ok: $("[data-ok]", back) };
  };
  MX.confirm = function (text, okLabel) {
    return new Promise(function (resolve) {
      var m = MX.modal("Please confirm", '<p>' + esc(text) + "</p>", { ok: okLabel || "Delete" });
      m.ok.classList.remove("primary"); m.ok.classList.add("danger");
      m.ok.onclick = function () { m.close(); resolve(true); };
      $$("[data-x]", m.el).forEach(function (b) { b.addEventListener("click", function () { resolve(false); }); });
    });
  };

  /* ---------- code editor (textarea over highlighted code) ---------- */
  MX.editor = function (host, value, opts) {
    opts = opts || {};
    host.innerHTML = '<div class="ed"><div class="ed-gutter">1</div><div class="ed-wrap"><pre class="ed-hl" aria-hidden="true"></pre><textarea class="ed-ta" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="' + esc(opts.label || "Python code") + '"></textarea></div></div>';
    var ta = $(".ed-ta", host), hlEl = $(".ed-hl", host), gut = $(".ed-gutter", host), wrap = $(".ed-wrap", host);
    if (opts.minHeight) $(".ed", host).style.minHeight = opts.minHeight + "px";
    function sync() {
      var v = ta.value; hlEl.innerHTML = MX.hl(v) + "\n";
      var n = v.split("\n").length, g = ""; for (var i = 1; i <= n; i++) g += i + "\n"; gut.textContent = g;
      ta.style.height = "auto"; ta.style.height = Math.max(ta.scrollHeight, (opts.minHeight || 220) - 24) + "px";
      ta.style.width = "auto"; ta.style.width = Math.max(ta.scrollWidth, wrap.clientWidth) + "px";
      if (opts.onChange) opts.onChange(v);
    }
    wrap.addEventListener("scroll", function () { gut.scrollTop = wrap.scrollTop; });
    ta.addEventListener("input", sync);
    ta.addEventListener("keydown", function (e) {
      var s = ta.selectionStart, en = ta.selectionEnd, v = ta.value;
      if (e.key === "Tab") {
        e.preventDefault();
        var ls = v.lastIndexOf("\n", s - 1) + 1;
        if (e.shiftKey) { if (v.slice(ls, ls + 4) === "    ") { ta.value = v.slice(0, ls) + v.slice(ls + 4); ta.selectionStart = ta.selectionEnd = Math.max(ls, s - 4); } }
        else { ta.value = v.slice(0, s) + "    " + v.slice(en); ta.selectionStart = ta.selectionEnd = s + 4; }
        sync();
      } else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
        var lineStart = v.lastIndexOf("\n", s - 1) + 1, line = v.slice(lineStart, s), ind = (/^\s*/.exec(line) || [""])[0];
        if (/:\s*$/.test(line)) ind += "    ";
        e.preventDefault(); ta.value = v.slice(0, s) + "\n" + ind + v.slice(en); ta.selectionStart = ta.selectionEnd = s + 1 + ind.length; sync();
      } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && opts.onRun) { e.preventDefault(); opts.onRun(); }
    });
    ta.value = value || ""; sync();
    return { get: function () { return ta.value; }, set: function (v) { ta.value = v || ""; sync(); }, focus: function () { ta.focus(); }, el: ta };
  };

  /* ---------- Python runner (Pyodide in a Web Worker — runs in this browser only, never on the server) ---------- */
  var worker = null, ready = false, pending = null, readyWaiters = [];
  function startWorker() {
    worker = new Worker("/maxcode-py-worker.js?v=1"); ready = false;
    worker.onmessage = function (e) {
      var m = e.data;
      if (m.type === "ready") { ready = true; readyWaiters.splice(0).forEach(function (f) { f(); }); }
      else if (m.type === "loadError") { readyWaiters.splice(0).forEach(function (f) { f(new Error(m.error)); }); worker = null; }
      else if (m.type === "result" && pending && pending.id === m.id) { clearTimeout(pending.timer); var p = pending; pending = null; p.resolve(m); }
    };
    worker.onerror = function () { if (pending) { clearTimeout(pending.timer); pending.resolve({ error: "Python stopped unexpectedly.", stdout: "" }); pending = null; } };
  }
  MX.py = {
    isReady: function () { return ready; },
    load: function () {
      if (!worker) startWorker();
      if (ready) return Promise.resolve();
      return new Promise(function (res, rej) { readyWaiters.push(function (err) { if (err) rej(err); else res(); }); });
    },
    // run code; stdin = lines for input(); tests = [{name, code}] run after the code in the same namespace
    run: function (code, stdin, tests, timeoutMs) {
      return MX.py.load().then(function () {
        return new Promise(function (resolve) {
          var id = MX.sid();
          pending = { id: id, resolve: resolve, timer: setTimeout(function () {
            if (!pending || pending.id !== id) return;
            worker.terminate(); worker = null; ready = false; pending = null;
            resolve({ stdout: "", error: "Stopped after " + Math.round((timeoutMs || 8000) / 1000) + " seconds — is there an endless loop?", timeout: true });
          }, timeoutMs || 8000) };
          worker.postMessage({ id: id, code: code, stdin: stdin || "", tests: tests || [] });
        });
      });
    },
    stop: function () { if (worker) { worker.terminate(); worker = null; ready = false; } if (pending) { clearTimeout(pending.timer); pending.resolve({ stdout: "", error: "Stopped.", stopped: true }); pending = null; } }
  };
  MX.sameOutput = function (a, b) { var n = function (s) { return String(s || "").replace(/\r/g, "").split("\n").map(function (l) { return l.replace(/\s+$/, ""); }).join("\n").replace(/\n+$/, ""); }; return n(a) === n(b); };

  /* ---------- metrics (only from saved records) ---------- */
  var M = MX.metrics = {};
  M.lessonsOf = function (chId) { return S.data.lessons.filter(function (l) { return l.chapterId === chId; }).sort(MX.byOrder); };
  M.chaptersOf = function (cId) { return S.data.chapters.filter(function (c) { return c.courseId === cId; }).sort(MX.byOrder); };
  M.chapterProgress = function (ch) {
    var ls = M.lessonsOf(ch.id);
    if (ls.length) return ls.filter(function (l) { return l.status === "completed"; }).length / ls.length;
    return ch.status === "completed" ? 1 : 0;
  };
  M.courseProgress = function (c) { var chs = M.chaptersOf(c.id); if (!chs.length) return c.status === "completed" ? 1 : 0; return chs.reduce(function (s, ch) { return s + M.chapterProgress(ch); }, 0) / chs.length; };
  M.stageProgress = function (st) {
    var cs = (st.courseIds || []).map(function (id) { return MX.get("courses", id); }).filter(Boolean);
    if (cs.length) return cs.reduce(function (s, c) { return s + M.courseProgress(c); }, 0) / cs.length;
    return st.status === "completed" ? 1 : 0;
  };
  M.overall = function () { var st = S.data.stages; return st.length ? st.reduce(function (s, x) { return s + M.stageProgress(x); }, 0) / st.length : 0; };
  M.solved = function () { var set = {}; S.data.submissions.forEach(function (s) { if (s.passed) set[s.exerciseId] = 1; }); return Object.keys(set); };
  M.minutes = function (from) { return S.data.sessions.filter(function (s) { return !from || s.date >= from; }).reduce(function (a, s) { return a + (s.minutes || 0); }, 0); };
  M.activeDays = function () {
    var d = {};
    S.data.sessions.forEach(function (s) { if (s.date) d[s.date] = 1; });
    S.data.lessons.forEach(function (l) { if (l.completedAt) d[l.completedAt] = 1; });
    S.data.journal.forEach(function (j) { if (j.date) d[j.date] = 1; });
    S.data.submissions.forEach(function (s) { if (s.at) d[dayKey(s.at)] = 1; });
    S.data.attempts.forEach(function (a) { if (a.at) d[dayKey(a.at)] = 1; });
    return d;
  };
  M.streak = function () {
    var d = M.activeDays(), n = 0, t = new Date();
    if (!d[dayKey(t)]) t.setDate(t.getDate() - 1);           // today not done yet: the streak still counts until midnight
    while (d[dayKey(t)]) { n++; t.setDate(t.getDate() - 1); }
    return n;
  };
  M.currentLesson = function () {
    var cur = S.settings.currentLessonId && MX.get("lessons", S.settings.currentLessonId);
    if (cur && cur.status !== "completed") return cur;
    var courses = S.data.courses.slice().sort(MX.byOrder);
    for (var i = 0; i < courses.length; i++) {
      var chs = M.chaptersOf(courses[i].id);
      for (var j = 0; j < chs.length; j++) { var l = M.lessonsOf(chs[j].id).find(function (x) { return x.status !== "completed"; }); if (l) return l; }
    }
    return null;
  };
  M.currentChapter = function () {
    var l = M.currentLesson(); if (l) return MX.get("chapters", l.chapterId);
    var c = MX.get("courses", S.settings.currentCourseId) || S.data.courses.slice().sort(MX.byOrder).find(function (x) { return x.status === "in_progress"; });
    if (!c) return null;
    return M.chaptersOf(c.id).find(function (ch) { return M.chapterProgress(ch) < 1; }) || null;
  };
  M.currentCourse = function () { var ch = M.currentChapter(); return ch ? MX.get("courses", ch.courseId) : MX.get("courses", S.settings.currentCourseId); };
  // weak topics: wrong answers in the latest attempt of each assessment + lessons marked "needs revision"
  M.weak = function () {
    var latest = {};
    S.data.attempts.forEach(function (a) { if (!latest[a.assessmentId] || a.at > latest[a.assessmentId].at) latest[a.assessmentId] = a; });
    var out = {};
    Object.keys(latest).forEach(function (k) {
      var a = latest[k], as = MX.get("assessments", a.assessmentId); if (!as) return;
      (a.answers || []).forEach(function (ans) { if (ans.ok) return; var q = (as.questions || []).find(function (x) { return x.id === ans.qid; }); if (!q) return;
        var key = q.topic || "General"; out[key] = out[key] || { topic: key, chapterId: q.chapterId, count: 0, source: as.title }; out[key].count++; });
    });
    S.data.lessons.forEach(function (l) { if (l.status === "needs_revision") { var k = l.title; out[k] = { topic: l.title, chapterId: l.chapterId, lessonId: l.id, count: 1, source: "Marked: needs revision" }; } });
    return Object.keys(out).map(function (k) { return out[k]; }).sort(function (a, b) { return b.count - a.count; });
  };

  /* ---------- forms ---------- */
  var DIFF = [["beginner", "Beginner"], ["intermediate", "Intermediate"], ["advanced", "Advanced"]];
  MX.LESSON_STATUS = [["not_started", "Not started"], ["in_progress", "In progress"], ["completed", "Completed"], ["needs_revision", "Needs revision"]];
  MX.JOURNALS = [["concepts", "Concepts Journal"], ["syntax", "Python Syntax Journal"], ["snippets", "Code Snippets Journal"], ["vocabulary", "Vocabulary Journal"], ["errors", "Errors and Debugging Journal"], ["exercise", "Exercise Journal"], ["project", "Project Journal"], ["weekly", "Weekly Review Journal"]];
  MX.SNIPPET_CATS = ["Variables", "Data Types", "Strings", "Lists", "Tuples", "Dictionaries", "Sets", "Conditions", "Loops", "Functions", "Lambda", "Error Handling", "Iterators", "Comprehensions", "Generators", "Modules", "Advanced Python"];
  var refOpts = function (type, label) { return function () { return [["", "—"]].concat(S.data[type].slice().sort(MX.byOrder).map(function (x) { return [x.id, label(x)]; })); }; };
  var courseRef = refOpts("courses", function (c) { return c.title; });
  var chapterRef = refOpts("chapters", function (c) { return "Ch " + c.num + " — " + c.title; });
  var lessonRef = refOpts("lessons", function (l) { var ch = MX.get("chapters", l.chapterId); return (ch ? "Ch " + ch.num + " · " : "") + l.title; });
  // field: [key, label, kind, extra]   kinds: str text md code date url num bool select list steps tests vocab qa
  MX.FORMS = {
    courses: [["title", "Course title", "str", { full: 1 }], ["provider", "Provider", "str"], ["order", "Order", "num"], ["status", "Status", "select", [["not_started", "Not started"], ["in_progress", "In progress"], ["completed", "Completed"]]],
      ["description", "Description", "text", { full: 1 }], ["external.progress", "Progress on the course platform (%)", "num", { hint: "Typed in by you — never calculated from MAX'S CODE." }], ["external.score", "Assessment score", "num"], ["external.scoreMax", "Score out of", "num"], ["external.updated", "Recorded on", "date"]],
    chapters: [["title", "Chapter title", "str", { full: 1 }], ["courseId", "Course", "select", courseRef], ["num", "Chapter number", "num"], ["status", "Status", "select", MX.LESSON_STATUS, { hint: "Used only when the chapter has no lessons yet." }], ["summary", "Summary", "text", { full: 1 }], ["topics", "Topics (one per line)", "list", { full: 1 }]],
    lessons: [["title", "Lesson title", "str", { full: 1, hint: "Use the exact title from your course." }], ["chapterId", "Chapter", "select", chapterRef], ["order", "Order in chapter", "num"],
      ["videoUrl", "Video URL", "url", { full: 1, hint: "Paste the lesson link (YouTube, DataCamp…). Leave empty if you have none." }], ["status", "Status", "select", MX.LESSON_STATUS], ["minutes", "Study minutes (optional)", "num"],
      ["summary", "Lesson summary", "text", { full: 1 }], ["objectives", "Learning objectives (one per line)", "list", { full: 1 }], ["concepts", "Key concepts (one per line)", "list", { full: 1 }], ["transcript", "Transcript", "text", { full: 1, rows: 8, hint: "Paste it, or import a .txt file on the lesson page." }]],
    study: [["study.uz", "A · O‘zbekcha tushuntirish", "md", { full: 1, rows: 6 }], ["study.en", "B · English explanation", "md", { full: 1, rows: 6 }], ["study.code", "C · Code example", "code", { full: 1 }],
      ["study.lines", "D · Line-by-line explanation", "text", { full: 1 }], ["study.vocab", "E · Vocabulary — one per line: English | O‘zbekcha | example", "vocab", { full: 1 }], ["study.notes", "F · Essential notes (for your notebook)", "text", { full: 1 }], ["study.questions", "G · Knowledge check — one per line: question :: answer", "qa", { full: 1 }]],
    exercises: [["title", "Title", "str", { full: 1 }], ["chapterId", "Chapter", "select", chapterRef], ["difficulty", "Difficulty", "select", DIFF], ["topic", "Topic", "str"], ["instructions", "Instructions", "md", { full: 1 }],
      ["starter", "Starter code", "code", { full: 1 }], ["stdin", "Example input (one line per input() call)", "text", { full: 1, rows: 2 }], ["expected", "Expected output (exact)", "text", { full: 1, rows: 3 }],
      ["tests", "Test cases — start each with ### name, then Python asserts", "tests", { full: 1 }], ["hints", "Hints (one per line)", "list", { full: 1 }]],
    journal: [["title", "Title", "str", { full: 1 }], ["category", "Journal", "select", MX.JOURNALS], ["date", "Date", "date"], ["courseId", "Course", "select", courseRef], ["chapterId", "Chapter", "select", chapterRef], ["lessonId", "Lesson", "select", lessonRef], ["concept", "Main concept", "str"],
      ["uz", "O‘zbekcha tushuntirish", "md", { full: 1 }], ["en", "English explanation", "md", { full: 1 }], ["notes", "Essential notes", "md", { full: 1 }], ["code", "Code snippet", "code", { full: 1 }], ["vocab", "Vocabulary", "text", { full: 1, rows: 3 }],
      ["mistakes", "Mistakes I made", "md", { full: 1 }], ["reflection", "Personal reflection", "md", { full: 1 }], ["next", "Next learning objective", "str", { full: 1 }], ["tags", "Tags (comma separated)", "tags", { full: 1 }], ["favorite", "Favorite", "bool"]],
    snippets: [["title", "Title", "str", { full: 1 }], ["category", "Category", "select", function () { return MX.SNIPPET_CATS.map(function (c) { return [c, c]; }); }], ["difficulty", "Difficulty", "select", DIFF], ["description", "Description", "str", { full: 1 }],
      ["code", "Python code", "code", { full: 1 }], ["output", "Expected output", "text", { full: 1, rows: 2 }], ["uz", "O‘zbekcha tushuntirish", "text", { full: 1, rows: 2 }], ["en", "English explanation", "text", { full: 1, rows: 2 }], ["chapterId", "Related chapter", "select", chapterRef], ["tags", "Tags (comma separated)", "tags"]],
    vocab: [["en", "English word", "str"], ["uz", "O‘zbekcha", "str"], ["definition", "Simple definition", "str", { full: 1 }], ["example", "Example sentence", "str", { full: 1 }], ["python", "Python example", "code", { full: 1, small: 1 }], ["category", "Category", "str"], ["difficulty", "Difficulty", "select", DIFF],
      ["status", "Learning status", "select", [["new", "New"], ["learning", "Learning"], ["known", "Known"]]]],
    projects: [["name", "Project name", "str", { full: 1 }], ["num", "Number", "num"], ["courseId", "Related course", "select", courseRef], ["difficulty", "Difficulty", "select", DIFF], ["status", "Status", "select", [["not_started", "Not started"], ["in_progress", "In progress"], ["completed", "Completed"]]],
      ["repo", "GitHub repository URL", "url"], ["description", "Description", "text", { full: 1 }], ["objectives", "Learning objectives (one per line)", "list", { full: 1 }], ["concepts", "Required concepts (one per line)", "list", { full: 1 }], ["folder", "Suggested folder structure", "text", { full: 1, mono: 1 }],
      ["tasks", "Tasks (one per line)", "steps", { full: 1 }], ["milestones", "Milestones (one per line)", "steps", { full: 1 }], ["testing", "Testing requirements (one per line)", "steps", { full: 1 }], ["checklist", "Final evaluation checklist (one per line)", "steps", { full: 1 }]],
    assessments: [["title", "Title", "str", { full: 1 }], ["courseId", "Course", "select", courseRef], ["chapterId", "Chapter (optional)", "select", chapterRef], ["description", "Description", "text", { full: 1 }]],
    sessions: [["date", "Date", "date"], ["minutes", "Minutes", "num"], ["kind", "Type", "select", [["lesson", "Lesson"], ["video", "Video"], ["exercise", "Exercises"], ["project", "Project"], ["review", "Review"], ["reading", "Reading"], ["other", "Other"]]], ["courseId", "Course", "select", courseRef], ["lessonId", "Lesson", "select", lessonRef], ["note", "Note", "str", { full: 1 }]],
    resources: [["title", "Title", "str", { full: 1 }], ["url", "URL", "url", { full: 1 }], ["kind", "Type", "select", [["documentation", "Documentation"], ["article", "Article"], ["video", "Video"], ["book", "Book"], ["course", "Course"], ["tool", "Tool"], ["other", "Other"]]], ["courseId", "Course", "select", courseRef], ["notes", "Notes", "text", { full: 1 }], ["tags", "Tags (comma separated)", "tags", { full: 1 }]],
    stages: [["title", "Stage title", "str", { full: 1 }], ["num", "Number", "num"], ["status", "Status", "select", [["planned", "Planned"], ["in_progress", "In progress"], ["completed", "Completed"]]], ["objectives", "Learning objectives (one per line)", "list", { full: 1 }], ["topics", "Topics (one per line)", "list", { full: 1 }], ["prerequisites", "Prerequisites (one per line)", "list", { full: 1 }], ["criteria", "Completion criteria (one per line)", "list", { full: 1 }], ["assessment", "Assessment", "str", { full: 1 }]]
  };
  var getPath = function (o, k) { return k.split(".").reduce(function (a, p) { return a == null ? undefined : a[p]; }, o); };
  var setPath = function (o, k, v) { var ps = k.split("."), last = ps.pop(); ps.reduce(function (a, p) { return a[p] = a[p] && typeof a[p] === "object" ? a[p] : {}; }, o)[last] = v; };
  function fieldHtml(f, item, idx) {
    var k = f[0], label = f[1], kind = f[2], x = Array.isArray(f[3]) || typeof f[3] === "function" ? f[4] || {} : f[3] || {}, opts = Array.isArray(f[3]) ? f[3] : typeof f[3] === "function" ? f[3]() : null;
    var v = getPath(item, k), id = "f" + idx, cls = "field" + (x.full ? " full" : ""), inp;
    if (kind === "select") inp = '<select class="input" id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(v == null ? "" : v) === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>";
    else if (kind === "bool") return '<label class="check ' + (x.full ? "full" : "") + '"><input type="checkbox" id="' + id + '"' + (v ? " checked" : "") + "><span>" + esc(label) + "</span></label>";
    else if (kind === "code") inp = '<div id="' + id + '" data-code></div>';
    else if (["text", "md", "list", "steps", "tests", "vocab", "qa"].indexOf(kind) >= 0) {
      var t = v;
      if (kind === "list") t = (v || []).join("\n");
      if (kind === "steps") t = (v || []).map(function (s) { return s.text; }).join("\n");
      if (kind === "tests") t = (v || []).map(function (s) { return "### " + s.name + "\n" + s.code; }).join("\n\n");
      if (kind === "vocab") t = (v || []).map(function (s) { return [s.en, s.uz, s.example].join(" | "); }).join("\n");
      if (kind === "qa") t = (v || []).map(function (s) { return s.q + " :: " + s.a; }).join("\n");
      inp = '<textarea class="input' + (x.mono || kind === "tests" ? " mono" : "") + '" id="' + id + '" rows="' + (x.rows || 4) + '">' + esc(t || "") + "</textarea>";
    } else {
      var type = kind === "date" ? "date" : kind === "num" ? "number" : kind === "url" ? "url" : "text";
      if (kind === "tags") v = (v || []).join(", ");
      inp = '<input class="input" id="' + id + '" type="' + type + '"' + (kind === "num" ? ' step="any"' : "") + ' value="' + esc(v == null ? "" : v) + '">';
    }
    return '<div class="' + cls + '"><label for="' + id + '">' + esc(label) + "</label>" + inp + (x.hint ? '<span class="hint">' + esc(x.hint) + "</span>" : "") + "</div>";
  }
  function readField(f, idx, item, editors) {
    var k = f[0], kind = f[2], el = document.getElementById("f" + idx), v;
    if (kind === "code") v = editors[idx].get();
    else if (kind === "bool") v = el.checked;
    else v = el.value;
    if (kind === "num") v = v === "" ? null : Number(v);
    if (kind === "list") v = v.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    if (kind === "tags") v = v.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    if (kind === "steps") { var old = getPath(item, k) || []; v = v.split("\n").map(function (s) { return s.trim(); }).filter(Boolean).map(function (text) { var o = old.find(function (x) { return x.text === text; }); return { id: o ? o.id : MX.sid(), text: text, done: !!(o && o.done) }; }); }
    if (kind === "tests") v = v.split(/^###\s*/m).map(function (b) { return b.trim(); }).filter(Boolean).map(function (b) { var nl = b.indexOf("\n"); return { name: (nl < 0 ? b : b.slice(0, nl)).trim(), code: nl < 0 ? "" : b.slice(nl + 1) }; }).filter(function (t) { return t.code.trim(); });
    if (kind === "vocab") v = v.split("\n").map(function (l) { var p = l.split("|").map(function (s) { return s.trim(); }); return { en: p[0] || "", uz: p[1] || "", example: p.slice(2).join(" | ") }; }).filter(function (x) { return x.en || x.uz; });
    if (kind === "qa") v = v.split("\n").map(function (l) { var i = l.indexOf("::"); return i < 0 ? { q: l.trim(), a: "" } : { q: l.slice(0, i).trim(), a: l.slice(i + 2).trim() }; }).filter(function (x) { return x.q; });
    setPath(item, k, v);
  }
  MX._fieldHtml = fieldHtml; MX._readField = readField;
  // open a create/edit form; returns a promise with the saved record
  MX.form = function (type, item, opts) {
    opts = opts || {};
    var fields = opts.fields || MX.FORMS[type], draft = JSON.parse(JSON.stringify(item || {}));
    var m = MX.modal(opts.title || (item && item.id ? "Edit" : "New"), '<div class="form">' + fields.map(function (f, i) { return fieldHtml(f, draft, i); }).join("") + "</div>", { wide: opts.wide !== false, ok: opts.ok || "Save" });
    var editors = {};
    fields.forEach(function (f, i) { if (f[2] === "code") editors[i] = MX.editor(document.getElementById("f" + i), getPath(draft, f[0]) || "", { minHeight: f[3] && f[3].small ? 90 : 160 }); });
    return new Promise(function (resolve) {
      m.ok.onclick = function () {
        fields.forEach(function (f, i) { readField(f, i, draft, editors); });
        m.ok.disabled = true;
        MX.save(opts.saveAs || type, draft).then(function (rec) { m.close(); resolve(rec); render(); }).catch(function () { m.ok.disabled = false; });
      };
    });
  };
  MX.download = function (name, text, mime) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: mime || "text/plain;charset=utf-8" })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  MX.readFile = function (accept) {
    return new Promise(function (resolve) { var i = document.createElement("input"); i.type = "file"; i.accept = accept || ""; i.onchange = function () { var f = i.files[0]; if (!f) return resolve(null); if (f.size > 4e6) { MX.toast("That file is larger than 4 MB.", "err"); return resolve(null); } var r = new FileReader(); r.onload = function () { resolve({ name: f.name, text: String(r.result) }); }; r.readAsText(f); }; i.click(); });
  };
  MX.copy = function (text) { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { MX.toast("Copied.", "ok"); }, function () { MX.toast("Copy failed — select the text instead.", "err"); }); };

  /* ---------- study timer (stored server-side, survives reloads) ---------- */
  var tick = null;
  function timerHtml() {
    var t = S.settings.timer || {};
    if (!t.startedAt) return '<div class="timer"><span class="t faint">00:00</span><button class="btn sm primary" data-timer="start" title="Start a study session">' + ico("play") + "Study</button></div>";
    return '<div class="timer on"><span class="t" id="timerT">00:00</span><button class="btn sm" data-timer="stop" title="Stop and save the session">' + ico("stop") + "Stop</button></div>";
  }
  function paintTimer() {
    var el = $("#timerT"), t = S.settings.timer; if (!el || !t || !t.startedAt) return;
    var s = Math.max(0, Math.floor((Date.now() - new Date(t.startedAt)) / 1000)), h = Math.floor(s / 3600);
    el.textContent = (h ? h + ":" : "") + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
  }
  MX.startTimer = function (lessonId) { return MX.saveSettings({ timer: { startedAt: new Date().toISOString(), kind: lessonId ? "lesson" : "other", lessonId: lessonId || "" } }, true).then(function () { MX.toast("Study session started.", "ok"); renderShell(); }); };
  MX.stopTimer = function () {
    var t = S.settings.timer || {}; if (!t.startedAt) return Promise.resolve();
    var minutes = Math.round((Date.now() - new Date(t.startedAt)) / 60000);
    var m = MX.modal("Save study session", '<div class="form"><div class="field"><label for="sm">Minutes</label><input class="input" id="sm" type="number" min="1" value="' + Math.max(1, minutes) + '"></div><div class="field"><label for="sk">Type</label><select class="input" id="sk">' +
      MX.FORMS.sessions[2][3].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (t.kind || "lesson") ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + '</select></div><div class="field full"><label for="sn">What did you study?</label><input class="input" id="sn"></div></div>',
      { ok: "Save session", footer: '<button class="btn danger" data-discard>Discard</button><button class="btn" data-x>Keep running</button><button class="btn primary" data-ok>Save session</button>' });
    $("[data-discard]", m.el).onclick = function () { MX.saveSettings({ timer: {} }, true).then(function () { m.close(); renderShell(); }); };
    m.ok.onclick = function () {
      var l = t.lessonId && MX.get("lessons", t.lessonId);
      MX.save("sessions", { date: dayKey(t.startedAt), minutes: Math.max(1, +$("#sm").value || 1), kind: $("#sk").value, lessonId: t.lessonId || "", chapterId: l ? l.chapterId : "", note: $("#sn").value }, true)
        .then(function () { return MX.saveSettings({ timer: {} }, true); }).then(function () { m.close(); MX.toast("Session saved.", "ok"); render(); });
    };
  };

  /* ---------- shell + router ---------- */
  MX.NAV = [["overview", "Overview"], ["roadmap", "Learning Roadmap"], ["courses", "Courses"], ["videos", "Video Lessons"], ["lab", "Coding Lab"], ["projects", "Projects"], ["journals", "My Journals"],
    ["snippets", "Code Snippets"], ["vocab", "Vocabulary"], ["assess", "Assessments"], ["analytics", "Progress Analytics"], ["resources", "Resources"], ["settings", "Settings"], ["profile", "My profile"]];
  var SECTION_OF = { course: "courses", chapter: "courses", lesson: "videos", exercise: "lab", project: "projects", journal: "journals", take: "assess", result: "assess" };
  function parseRoute() { var h = location.hash.replace(/^#\/?/, "").split("/"); return { name: h[0] || "overview", id: decodeURIComponent(h[1] || ""), sub: decodeURIComponent(h[2] || "") }; }
  MX.go = function (path) { location.hash = "#/" + path; };
  // the name used in greetings: the student's first name, or Max for the owner
  MX.profile = function () { return (S.settings && S.settings.profile) || {}; };
  MX.displayName = function () { var me = S.me || {}; return MX.profile().name || me.name || (S.role === "student" ? String(me.email || "").split("@")[0] : "Max") || "Student"; };
  MX.AVATAR = { accent: "var(--accent)", blue: "#3b82f6", green: "#22a35a", violet: "#8b5cf6", amber: "#e0952a", pink: "#e0457b" };
  MX.avatarColor = function () { return MX.AVATAR[MX.profile().color] || MX.AVATAR.accent; };
  MX.firstName = function () { if (MX.profile().name) return String(MX.profile().name).trim().split(/\s+/)[0];
     var me = S.me || {}; if (S.role !== "student") return "Max"; return String(me.name || "").trim().split(/\s+/)[0] || String(me.email || "").split("@")[0] || ""; };
  /* ---------- sign-in: students with Google / Apple (Supabase Auth), the admin with the password → admin panel ---------- */
  var SB = MX.SB = { client: null, cfg: null, providers: {} };
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { rej(new Error("Could not load " + src)); }; document.head.appendChild(s); }); }
  // Supabase client (publishable key from /api/content?mc=authcfg); null when Supabase Auth is not configured
  function supa() {
    if (SB.ready) return SB.ready;
    SB.ready = fetch("/api/content?mc=authcfg").then(function (r) { return r.json(); }).then(function (cfg) {
      if (!cfg.enabled) return null;
      SB.cfg = cfg;
      return Promise.all([
        loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"),
        fetch(cfg.url + "/auth/v1/settings", { headers: { apikey: cfg.key } }).then(function (r) { return r.json(); }).then(function (s) { SB.providers = s.external || {}; }).catch(function () {})
      ]).then(function () {
        SB.client = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce", storageKey: "mxc-auth" } });
        // keep the API token fresh; a sign-out anywhere ends the student session here too
        SB.client.auth.onAuthStateChange(function (ev, session) {
          if (S.role !== "student") return;
          if (session && session.access_token) S.token = session.access_token;
          else if (ev === "SIGNED_OUT") { S.token = ""; S.data = null; gate(); }
        });
        return SB.client;
      });
    }).catch(function (e) { console.error(e); return null; });
    return SB.ready;
  }
  function logout(expired) {
    MX.py.stop();
    var wasStudent = S.role === "student";
    S.token = ""; S.role = ""; S.me = null; S.data = null; S.demo = false; sessionStorage.removeItem("mxc_token"); localStorage.removeItem("mxc_st_token");
    var done = function () { gate(expired ? "Your session ended. Sign in again." : ""); };
    if (wasStudent && SB.client) SB.client.auth.signOut().then(done, done); else done();
  }
  MX.logout = logout;
  /* students: email + one-time code (Supabase Auth). Step 1 sends the code, step 2 checks it.
     The link in the same email also works: it comes back to /maxcode/app and signs in there. */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function emailStep(sentTo) {
    var box = $("#emailStep"), err = function (t) { $("#oerr").textContent = t || ""; };
    if (!box) return;
    if (!sentTo) {
      box.innerHTML = '<form id="sendCode"><div class="field"><label for="em">' + L("Email") + '</label><input class="input" id="em" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" required></div>' +
        '<button class="btn primary" style="width:100%;justify-content:center;margin-top:10px" type="submit">' + ico("arrow") + L("Send me a code") + "</button></form>";
      $("#sendCode").onsubmit = function (e) {
        e.preventDefault(); err(""); var email = $("#em").value.trim().toLowerCase(), b = $("button", e.target);
        if (!EMAIL_RE.test(email)) return err(L("Please enter a valid email address."));
        b.disabled = true;
        supa().then(function (c) {
          if (!c) throw new Error("Sign-in is not configured on this server.");
          return c.auth.signInWithOtp({ email: email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + "/maxcode/app" } });
        }).then(function (r) {
          if (r.error) throw r.error;
          sessionStorage.setItem("mxc_otp_email", email); sessionStorage.setItem("mxc_otp_at", String(Date.now()));
          emailStep(email);
        }).catch(function (e2) { err(friendly(e2)); b.disabled = false; });
      };
      return;
    }
    box.innerHTML = '<p class="small" style="margin:0 0 10px">We sent a code to <b>' + esc(sentTo) + '</b>. Check your inbox (and spam).</p>' +
      '<form id="checkCode"><div class="field"><label for="otp">Sign-in code</label><input class="input otp" id="otp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" placeholder="123456" required></div>' +
      '<button class="btn primary" style="width:100%;justify-content:center;margin-top:10px" type="submit">' + ico("check") + 'Sign in</button></form>' +
      '<div class="row between small" style="margin-top:10px"><button class="btn ghost sm" id="otherEmail" type="button">' + ico("back") + 'Other email</button><button class="btn ghost sm" id="resend" type="button">Send again</button></div>';
    $("#otp").focus();
    $("#otherEmail").onclick = function () { sessionStorage.removeItem("mxc_otp_email"); err(""); emailStep(""); };
    var rs = $("#resend"), wait = function () { var left = 60 - Math.floor((Date.now() - (+sessionStorage.getItem("mxc_otp_at") || 0)) / 1000); rs.disabled = left > 0; rs.textContent = left > 0 ? "Send again in " + left + "s" : "Send again"; if (left > 0 && document.body.contains(rs)) setTimeout(wait, 1000); };
    wait();
    rs.onclick = function () { rs.disabled = true; err(""); supa().then(function (c) { return c.auth.signInWithOtp({ email: sentTo, options: { shouldCreateUser: true, emailRedirectTo: location.origin + "/maxcode/app" } }); })
      .then(function (r) { if (r.error) throw r.error; sessionStorage.setItem("mxc_otp_at", String(Date.now())); MX.toast("A new code is on its way.", "ok"); wait(); }).catch(function (e2) { err(friendly(e2)); rs.disabled = false; }); };
    $("#checkCode").onsubmit = function (e) {
      e.preventDefault(); err(""); var code = $("#otp").value.replace(/\D/g, ""), b = $("button", e.target);
      if (code.length < 6) return err("The code has at least 6 digits.");
      b.disabled = true;
      supa().then(function (c) { return c.auth.verifyOtp({ email: sentTo, token: code, type: "email" }); }).then(function (r) {
        if (r.error) throw r.error;
        sessionStorage.removeItem("mxc_otp_email"); sessionStorage.removeItem("mxc_otp_at");
        boot();
      }).catch(function (e2) { err(friendly(e2)); b.disabled = false; $("#otp").select(); });
    };
  }
  /* students: "Log in with Telegram" (official Login Widget). Shown only when the server has a login bot configured.
     Telegram signs the data; /api/login checks the signature and returns a 30-day student session. */
  var ST_KEY = "mxc_st_token";
  function telegramWidget() {
    fetch("/api/content?mc=authcfg").then(function (r) { return r.json(); }).then(function (cfg) {
      var box = $("#tgLogin"); if (!box || !cfg.telegramBot) return;
      box.hidden = false; $("#tgOr").hidden = false;
      window.MXTelegramAuth = function (user) {
        $("#oerr").textContent = "";
        fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ provider: "telegram", auth: user }) })
          .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.token) throw new Error(j.error || "Telegram login failed."); return j; }); })
          .then(function (j) { localStorage.setItem(ST_KEY, j.token); boot(); })
          .catch(function (e) { $("#oerr").textContent = e.message; });
      };
      var s = document.createElement("script");
      s.async = true; s.src = "https://telegram.org/js/telegram-widget.js?22";
      s.setAttribute("data-telegram-login", cfg.telegramBot); s.setAttribute("data-size", "large"); s.setAttribute("data-radius", "10");
      s.setAttribute("data-userpic", "false"); s.setAttribute("data-onauth", "MXTelegramAuth(user)"); s.setAttribute("data-lang", "en");
      box.appendChild(s);
    }).catch(function () {});
  }
  function friendly(e) {
    var m = String((e && e.message) || e || "");
    if (/rate limit|too many|security purposes/i.test(m)) return "Please wait a minute before asking for another code.";
    if (/expired|invalid/i.test(m) && /otp|token|code/i.test(m)) return "That code is wrong or has expired. Check it, or send a new one.";
    if (/not authorized|authorized/i.test(m)) return "Email sign-in is not open yet for this address. Please try again later.";
    if (/signups not allowed/i.test(m)) return "New sign-ups are closed right now.";
    return m || "Something went wrong. Please try again.";
  }
  function gate(msg) {
    if (S.loaderUntil && Date.now() < S.loaderUntil) { clearTimeout(S.loaderWait); S.loaderWait = setTimeout(function () { gate(msg); }, S.loaderUntil - Date.now()); return; }
    S.loaderUntil = 0;
    S.data = null;
    $("#root").innerHTML = '<div class="gate"><div class="gate-top top-tools">' + langSwitch() + themeBtn() + '</div><div class="gate-in"><div class="gate-hero">' + brand() +
      '<h1 class="gate-h">' + L("Learning Today.") + '<br><span>' + L("Engineering Tomorrow.") + '</span></h1><p class="muted">' + L("Courses, lessons, a real Python lab, journals, vocabulary and projects — your learning, organised and private.") + '</p></div>' +
      '<div class="card gate-card"><h2>' + L("Sign in to MAX'S CODE") + ' <span class="beta">Beta/Demo</span></h2>' +
      '<p class="gate-soon"><b>' + L("You’re using the beta/demo version.") + '</b> ' + L("The full version is coming soon.") + '</p>' +
      // the public demo account: its login and password are meant to be shown
      '<div class="demo-box"><div class="demo-h"><b>' + L("Try the demo") + '</b><span class="small muted">' + L("Login") + ' <code>demo</code> · ' + L("Password") + ' <code>demo2026</code></span></div>' +
      '<form id="demoForm" class="demo-form" autocomplete="off"><label class="sr" for="dLogin">' + L("Demo login") + '</label><input class="input" id="dLogin" placeholder="' + L("Login") + '" autocomplete="off" autocapitalize="none" spellcheck="false" required>' +
      '<label class="sr" for="dPw">' + L("Demo password") + '</label><input class="input" id="dPw" type="password" placeholder="' + L("Password") + '" autocomplete="off" required>' +
      '<button class="btn primary" type="submit">' + L("Open demo") + '</button></form><p class="small faint" id="derr" role="alert"></p></div>' +
      '<div class="or"><span>' + L("or sign in") + '</span></div>' +
      '<p class="muted small" style="margin:4px 0 16px">' + L("Students: log in with Telegram, or get a sign-in code by email. New here? Your account is created the first time — no password needed.") + '</p>' +
      (msg ? '<p class="small" style="color:var(--warn)">' + esc(msg) + "</p>" : "") +
      '<div id="tgLogin" class="tg-login" hidden></div><div class="or" id="tgOr" hidden><span>' + L("or with email") + '</span></div>' +
      '<div id="emailStep"></div><p class="small faint" id="oerr" role="alert" style="min-height:1.2em;margin:8px 0 0"></p>' +
      '<div class="or"><span>' + L("Admin") + '</span></div><form id="login"><div class="field"><label for="pw">' + L("Admin password") + '</label><input class="input" id="pw" type="password" autocomplete="current-password" required></div>' +
      '<button class="btn" style="width:100%;justify-content:center;margin-top:10px" type="submit">' + ico("settings") + L("Open admin panel") + '</button><p class="small faint" id="lerr" role="alert"></p></form></div></div></div>';
    // demo login → a read-only demo session (kept like a Telegram session, for a day)
    $("#demoForm").onsubmit = function (e) {
      e.preventDefault(); var b = $("button", e.target); b.disabled = true; $("#derr").textContent = "";
      fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ provider: "demo", login: $("#dLogin").value, password: $("#dPw").value }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.token) throw new Error(j.error || "Demo login failed."); return j; }); })
        .then(function (j) { localStorage.setItem(ST_KEY, j.token); boot(); })
        .catch(function (err) { $("#derr").textContent = err.message; b.disabled = false; });
    };
    emailStep(sessionStorage.getItem("mxc_otp_email") || "");
    telegramWidget();
    // admin: the password opens the Control Center (admin panel) on the Max's Code page
    $("#login").onsubmit = function (e) {
      e.preventDefault(); var b = $("button", e.target); b.disabled = true;
      fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: $("#pw").value }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.token) throw new Error(j.error || "Wrong password."); return j; }); })
        .then(function (j) { sessionStorage.setItem("uz_admin_token", j.token); sessionStorage.setItem("uz_admin_exp", String(j.exp || Date.now() + 12 * 3600e3)); location.href = "/admin#/maxcode"; })
        .catch(function (err) { $("#lerr").textContent = err.message; b.disabled = false; });
    };
  }
  // UzLeeder mark (accent + inner stroke from the site palette) with the Max's Code terminal wordmark
  function brand() { return BRAND.replace("@@BY", L("by UzLeeder")); }
  var BRAND = '<a class="brand" href="/maxcode" title="Max’s Code — From Learning to Engineering" style="color:inherit;text-decoration:none"><span class="brand-mark"><svg class="logo-mark" viewBox="0 0 48 44" aria-hidden="true"><path d="M4 41 24 5l20 36" style="fill:none;stroke:var(--accent);stroke-width:7;stroke-miterlimit:10"/><path d="M14 41 24 23l10 18" style="fill:none;stroke:var(--mark-inner);stroke-width:5.5;stroke-miterlimit:10"/></svg></span>' +
    '<div class="brand-t"><b><span class="term">&gt;_</span> Max’s Code</b><span class="brand-sub"><span class="beta">Beta/Demo</span><small>@@BY</small></span></div></a>';
  function renderShell() {
    var sec = SECTION_OF[S.route.name] || S.route.name, collapsed = localStorage.getItem("mxc_nav") === "1";
    var app = $(".app");
    if (!app) {
      $("#root").innerHTML = '<div class="app"><aside class="side" aria-label="Main navigation"></aside><div class="main"><header class="top"></header><main class="view" id="view" tabindex="-1"></main></div></div>';
      app = $(".app");
      app.addEventListener("click", function (e) {
        var t = e.target.closest("[data-timer]"); if (t) { if (t.dataset.timer === "start") MX.startTimer(S.route.name === "lesson" ? S.route.id : ""); else MX.stopTimer(); }
        if (e.target.closest(".nav a") && innerWidth <= 820) app.classList.remove("nav-open");
      });
    }
    app.classList.toggle("collapsed", collapsed);
    var theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    $(".side", app).innerHTML = brand() + '<nav class="nav">' +
      MX.NAV.map(function (n, i) { return (i === 12 ? '<div class="sep"></div>' : "") + '<a href="#/' + n[0] + '"' + (sec === n[0] ? ' aria-current="page"' : "") + ' title="' + esc(L(n[1])) + '">' + ico(n[0]) + "<span>" + esc(L(n[1])) + "</span></a>"; }).join("") +
      '</nav>' + (S.me ? '<a class="me" href="#/profile" title="' + esc(L("My profile")) + '">' + (S.me.avatar && !MX.profile().name ? '<img src="' + esc(S.me.avatar) + '" alt="" referrerpolicy="no-referrer">' : '<span class="me-i" style="background:' + MX.avatarColor() + '">' + esc((MX.displayName() || "?").charAt(0).toUpperCase()) + "</span>") +
        '<div class="me-t"><b>' + esc(MX.displayName()) + "</b><small>" + esc(S.role === "student" ? L("Student") + (S.me.provider ? " · " + S.me.provider.charAt(0).toUpperCase() + S.me.provider.slice(1) : "") : "Admin") + "</small></div></a>" : "") +
      '<div class="side-foot"><button class="btn ghost icon" id="collapse" title="' + L("Collapse sidebar") + '" aria-label="' + L("Collapse sidebar") + '">' + ico("collapse") + '</button><button class="btn ghost icon" id="signout" title="' + L("Sign out") + '" aria-label="' + L("Sign out") + '">' + ico("logout") + "</button></div>";
    var crumbs = (MX.titles[S.route.name] || function () { return [MX.NAV.find(function (n) { return n[0] === sec; }) ? MX.NAV.find(function (n) { return n[0] === sec; })[1] : ""]; })(S.route);
    $(".top", app).innerHTML = '<button class="btn ghost icon menu-btn" id="menu" aria-label="' + L("Open menu") + '">' + ico("menu") + '</button><div class="crumbs">' + crumbs.map(function (c, i) { return i < crumbs.length - 1 && Array.isArray(c) ? '<a href="#/' + c[1] + '">' + esc(L(c[0])) + "</a><span>/</span>" : "<span>" + esc(L(Array.isArray(c) ? c[0] : c)) + "</span>"; }).join("") + '</div><div class="grow"></div>' + timerHtml() + '<div class="top-tools">' + langSwitch() + themeBtn() + "</div>";
    $("#menu").onclick = function () { app.classList.toggle("nav-open"); };
    $("#collapse").onclick = function () { localStorage.setItem("mxc_nav", collapsed ? "0" : "1"); renderShell(); };
    $("#signout").onclick = function () { logout(false); };
    clearInterval(tick); if (S.settings.timer && S.settings.timer.startedAt) { paintTimer(); tick = setInterval(paintTimer, 1000); }
  }
  function render() {
    if (!S.data) return;
    // the loading screen stays up for its full time (LOADER_MS), then the app appears
    if (S.loaderUntil && Date.now() < S.loaderUntil) { clearTimeout(S.loaderWait); S.loaderWait = setTimeout(render, S.loaderUntil - Date.now()); return; }
    S.loaderUntil = 0;
    S.route = parseRoute();
    renderShell();
    var v = $("#view"), fn = MX.views[S.route.name] || MX.views.notfound;
    try { v.innerHTML = ""; fn(v, S.route); }
    catch (e) { console.error(e); v.innerHTML = '<div class="empty"><b>Something went wrong on this page</b>' + esc(e.message) + "</div>"; }
  }
  MX.render = render;
  var lastRoute = "";
  window.addEventListener("hashchange", function () { var r = location.hash; if (r === lastRoute) return; lastRoute = r; render(); var v = $("#view"); if (v) { window.scrollTo(0, 0); v.focus({ preventScroll: true }); } });
  window.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]")) return;
    if (e.key === "/" && $("[data-search]")) { e.preventDefault(); $("[data-search]").focus(); }
  });
  // who is signed in: an admin session from this tab (Max's own learning space) or a student via Supabase
  function boot() {
    $("#root").innerHTML = MX.loader("Connecting…");
    S.loaderUntil = Date.now() + LOADER_MS;
    MX.loaderSteps(["Connecting…", "Loading your courses…", "Preparing the Python lab…", "Almost ready…"]);
    var start = function () {
      return api("ln.me").then(function (j) { S.me = j.me; S.role = j.me.role; S.demo = !!j.me.demo; return MX.reload(); });
    };
    if (S.token) { S.role = "admin"; return start().catch(function () {}); }
    var st = localStorage.getItem("mxc_st_token");                 // Telegram student session (30 days)
    if (st) { S.token = st; S.role = "student"; return start().catch(function () {}); }
    supa().then(function (c) { return c ? c.auth.getSession() : null; }).then(function (r) {
      var s = r && r.data && r.data.session;
      if (!s) return gate(/error_description=/.test(location.search + location.hash) ? decodeURIComponent((/error_description=([^&]+)/.exec(location.search + location.hash) || [])[1] || "").replace(/\+/g, " ") : "");
      if (/[?&](code|error)=/.test(location.search)) history.replaceState(null, "", location.pathname + location.hash);
      S.token = s.access_token; S.role = "student";
      return start().catch(function () {});
    });
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
