// /partners — public Partner Program landing page: header, notices and the availability line.
// The application itself is its own page: /partners/apply (partner-apply.js).
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var GENERAL_EMAIL = "uzleeder@gmail.com";        // UzLeeder's main inbox, listed under the privacy contact too
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  /* ---------- header: menu + theme (same storage key as the homepage) ---------- */
  var navMenu = $("#navMenu"), menuBtn = $("#menuBtn");
  function setMenu(open) { navMenu.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open ? "true" : "false"); menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
  menuBtn.addEventListener("click", function () { setMenu(!navMenu.classList.contains("open")); });
  $$("#navMenu a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && navMenu.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
  $("#themeToggle").addEventListener("click", function () {
    var t = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", t); try { localStorage.setItem("uzleeder_theme", t); } catch (e) {}
  });
  var nav = $("#navbar"), onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // English + Uzbek: strings go through PL.t (partner-lang.js); without it, English
  var PL = window.PL || { t: function (k, en, vars) { if (vars) for (var v in vars) en = en.split("{" + v + "}").join(vars[v]); return en; }, notice: function (a, b) { return [a, b]; } };
  function noticesHTML(info) {
    var n = info.notices, c = info.config;
    var block = function (id, title, items) {
      return '<article class="pp-notice" id="' + id + '"><h3>' + title + '</h3><ol class="pp-notice-list">' + items.map(function (x, i) {
        var tr = PL.notice(x[0], x[1]);
        return "<li><h4>" + String.fromCharCode(65 + i) + " — " + esc(tr[0]) + "</h4><p>" + esc(tr[1]) + "</p></li>";
      }).join("") + "</ol></article>";
    };
    return '<p class="pp-version">' + PL.t("n_version", "Version <b>{v}</b>. Plain-language summary; the final wording must be reviewed for the applicable jurisdiction and the actual legal relationship. " +
      "Acknowledging these notices is not a universal electronic signature and not a comprehensive confidentiality agreement.", { v: esc(n.version) }) + "</p>" +
      '<p class="pp-version">' + PL.t("n_full", 'The full rules are in the <a href="/partners/policy">UzLeeder Partner Program Policy</a> (version {v}). The conditions below summarise it.', { v: esc(n.version) }) + "</p>" +
      block("conditions", PL.t("n_conditions", "Partnership conditions"), n.conditions) + block("privacy", PL.t("n_privacy", "Privacy notice"), n.privacy) +
      '<dl class="pp-facts"><div><dt>' + PL.t("n_org", "Responsible organization") + "</dt><dd>" + esc(c.organization || PL.t("n_org_none", "Not configured yet — applications stay closed until it is")) + "</dd></div>" +
      // the program's privacy address plus UzLeeder's main inbox (shown once if they are the same)
      "<div><dt>" + PL.t("n_contact", "Privacy contact") + "</dt><dd>" + (c.contact ? [c.contact, GENERAL_EMAIL].filter(function (m, i, a) { return a.indexOf(m) === i; }).map(function (m) { return '<a href="mailto:' + esc(m) + '">' + esc(m) + "</a>"; }).join("<br>") : PL.t("n_contact_none", "Not configured yet")) + "</dd></div>" +
      "<div><dt>" + PL.t("n_keep", "Closed applications are kept for") + "</dt><dd>" + PL.t("n_keep_days", "{d} days, then deleted (unless a documented legal hold applies)", { d: esc(c.retentionDays) }) + "</dd></div></dl>";
  }

  var last = null, failed = false;
  function paint() {
    if (failed) { $("#noticesBody").innerHTML = '<p class="pp-muted">' + PL.t("n_fail", "The notices could not load. Please refresh the page.") + "</p>"; return; }
    if (!last) return;
    $("#noticesBody").innerHTML = noticesHTML(last);
    $("#application").innerHTML = last.config.enabled
      ? '<span class="pp-dot ok" aria-hidden="true"></span>' + PL.t("n_open", "Applications are open — five short steps, about 10 minutes.")
      : '<span class="pp-dot" aria-hidden="true"></span>' + PL.t("n_closed", "Applications are not open yet. You can preview the application form; submitting opens once the program details are finalized.");
  }
  // the language switch replaces the page content: paint the notices and the availability line again
  document.addEventListener("pl:lang", paint);
  function start() {
    window.PartnerUI.request({ action: "info" }).then(function (info) {
      last = info; paint();
      if (location.hash === "#conditions" || location.hash === "#privacy") { var t = $(location.hash); if (t) t.scrollIntoView(); }
    }).catch(function () { failed = true; paint(); });
  }
  if (window.PartnerUI) start(); else window.addEventListener("load", start);
})();
