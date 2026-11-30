/* UzLeeder document language — every contract and certificate in three versions:
   ?lang=en   English only (default)
   ?lang=uz   O'zbekcha only
   ?lang=both English with the Uzbek text under it
   Markup:  [data-l="en"] / [data-l="uz"]   text shown only in that language
            .tx  inline Uzbek after English in "both" (gets a "· " separator)
            .tb  Uzbek block under English in "both"
            [data-en][data-uz]   text that follows the language; in "both" it reads "English · Uzbek"
                                 (data-both="en": English only). Editable fields keep what someone typed.
            [data-ph][data-ph-uz]  placeholder per language
            [data-sync="key"]  fields that repeat in the English and Uzbek text keep one value
            [data-date="today" | "YYYY-MM-DD"]  a date written in the document's language
            <html data-title-uz="…">  Uzbek page title (data-title-en overrides the English one)
   Fields are view-only for visitors; only a confirmed admin session unlocks them (see lock / checkAdmin).
   The switch sits in the toolbar (.bar), which is never printed. Nothing is stored or sent. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var LANGS = ["en", "uz", "both"];
  var q = new URLSearchParams(location.search);
  var editMode = q.get("edit") === "1";
  var lang = (q.get("lang") || "en").toLowerCase();
  if (LANGS.indexOf(lang) < 0) lang = "en";
  root.setAttribute("data-doc-lang", lang);

  var css = d.createElement("style");
  css.textContent =
    "html[data-doc-lang=en] [data-l=uz],html[data-doc-lang=uz] [data-l=en]{display:none!important}" +
    "html[data-doc-lang=both] .bar [data-l=uz]{display:none!important}" +
    "html[data-doc-lang=both] .tx{margin-left:.3em;font-style:italic;font-weight:inherit;color:var(--muted,#5e6b7d);text-transform:none;letter-spacing:.01em}" +
    "html[data-doc-lang=both] .tx::before{content:'· ';font-style:normal}" +
    "html[data-doc-lang=both] .tb{display:block;font-style:italic;font-weight:400;color:var(--muted,#5e6b7d);font-size:.92em;margin-top:.22em;text-transform:none;letter-spacing:normal}" +
    ".dl-switch{display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16)}" +
    ".dl-switch button{border:0;background:none;color:#dfe5f0;font:600 12.5px/1 system-ui,-apple-system,'Segoe UI',sans-serif;padding:8px 12px;border-radius:999px;cursor:pointer;white-space:nowrap}" +
    ".dl-switch button[aria-pressed=true]{background:#fff;color:#141a26}" +
    ".dl-switch button:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
    ".bar{flex-wrap:wrap}" +
    ".dl-right{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap}" +
    ".dl-edit-field{outline:1px dashed currentColor;outline-offset:2px;cursor:text}" +
    ".dl-edit-field:focus{outline:2px solid #2461ab;outline-offset:2px}" +
    "@media print{.dl-switch{display:none!important}.dl-edit-field{outline:0!important}}" +
    // view-only until the UzLeeder admin is confirmed: fields read as plain text, empty ones as blank lines
    "html.dl-locked .fill,html.dl-locked [data-dl-ce]{cursor:default!important}" +
    "html.dl-locked .fill:empty::before{content:''!important}" +
    "html.dl-locked .fill:focus{background:none!important}";
  (d.head || root).appendChild(css);

  var MONTHS = {
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"]
  };
  function dateIn(l, dt) {
    if (!(dt instanceof Date) || isNaN(dt)) return "";
    return l === "uz" ? dt.getFullYear() + "-yil " + dt.getDate() + "-" + MONTHS.uz[dt.getMonth()]
      : MONTHS.en[dt.getMonth()] + " " + dt.getDate() + ", " + dt.getFullYear();
  }
  function date(dt, l) {
    l = l || lang;
    return l === "both" ? dateIn("en", dt) + " · " + dateIn("uz", dt) : dateIn(l, dt);
  }
  function pick(en, uz, l) {
    l = l || lang;
    if (l === "uz") return uz || en;
    if (l === "both") return uz && uz !== en ? en + " · " + uz : en;
    return en;
  }

  var titleEn = "";
  function apply() {
    root.setAttribute("data-doc-lang", lang);
    root.setAttribute("lang", lang === "uz" ? "uz" : "en");
    if (!titleEn) titleEn = d.title;
    var tUz = root.getAttribute("data-title-uz"), tEn = root.getAttribute("data-title-en") || titleEn;
    d.title = lang === "uz" && tUz ? tUz : tEn;
    d.querySelectorAll("[data-en]").forEach(function (el) {
      if (el.dataset.edited) return;
      el.textContent = pick(el.dataset.en, el.dataset.uz, lang === "both" && el.dataset.both === "en" ? "en" : lang);
    });
    d.querySelectorAll("[data-ph-uz]").forEach(function (el) {
      if (!el.dataset.phEn) el.dataset.phEn = el.getAttribute("data-ph") || "";
      el.setAttribute("data-ph", lang === "uz" ? el.dataset.phUz : el.dataset.phEn);   // "both": the English hint is enough
    });
    d.querySelectorAll("[data-date]").forEach(function (el) {
      if (el.dataset.edited) return;
      var v = el.dataset.date, dt = v === "today" ? new Date() : new Date(v + "T12:00:00");
      el.textContent = date(dt);
    });
    d.querySelectorAll(".dl-switch button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    try { d.dispatchEvent(new CustomEvent("doclang", { detail: { lang: lang } })); } catch (e) {}
  }
  function set(l) {
    if (LANGS.indexOf(l) < 0) return;
    lang = l;
    var u = new URL(location.href);
    if (l === "en") u.searchParams.delete("lang"); else u.searchParams.set("lang", l);
    try { history.replaceState(null, "", u.pathname + u.search + u.hash); } catch (e) {}
    apply();
  }

  function mountSwitch() {
    var bar = d.querySelector(".bar");
    if (!bar || bar.querySelector(".dl-switch")) return;
    var sw = d.createElement("div");
    sw.className = "dl-switch"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Document language");
    [["en", "English"], ["uz", "O‘zbekcha"], ["both", "EN + UZ"]].forEach(function (o) {
      var b = d.createElement("button"); b.type = "button"; b.dataset.lang = o[0]; b.textContent = o[1];
      b.addEventListener("click", function () { set(o[0]); });
      sw.appendChild(b);
    });
    var right = bar.querySelector(".bar-r");
    if (right) right.insertBefore(sw, right.firstChild);
    else {
      // keep the switch and the print button together on the right
      var btn = bar.querySelector("button, .btn"), box = d.createElement("div");
      box.className = "dl-right";
      bar.insertBefore(box, btn || null);
      box.appendChild(sw);
      if (btn) box.appendChild(btn);
    }
  }

  function mountEditor() {
    if (!editMode) return;
    var fields = d.querySelectorAll(".doc [contenteditable], .doc [data-doc-edit]");
    fields.forEach(function (field) {
      field.contentEditable = "plaintext-only";
      field.classList.add("dl-edit-field");
    });
    var hint = d.querySelector(".bar p");
    if (hint) {
      hint.replaceChildren();
      [
        ["en", "Edit the outlined fields, then print or save this copy as a PDF."],
        ["uz", "Belgilangan maydonlarni tahrirlang, so‘ng nusxani chop eting yoki PDF qilib saqlang."]
      ].forEach(function (translation) {
        var message = d.createElement("span");
        message.dataset.l = translation[0];
        message.textContent = translation[1];
        hint.appendChild(message);
      });
    }
    var firstField = Array.from(fields).find(function (field) { return field.getClientRects().length; });
    if (firstField) firstField.focus({ preventScroll: true });
  }

  // Only the UzLeeder admin types in documents. Every field starts locked (and the founder's-signature
  // switch hidden); they open only after /api/content?draft=1 accepts the admin's session token
  // (signed in at /admin in this browser tab; the Control Center's Edit button passes it on).
  var HINT = {
    locked: [["en", "View only — the UzLeeder admin edits this document. You can print or save it as a PDF."],
             ["uz", "Faqat ko‘rish uchun — hujjatni UzLeeder administratori tahrirlaydi. Uni chop etish yoki PDF qilib saqlash mumkin."]]
  };
  var hintNodes = null;
  function setHint(lines) {
    var hint = d.querySelector(".bar p");
    if (!hint) return;
    if (!hintNodes) hintNodes = Array.from(hint.childNodes);
    hint.replaceChildren();
    if (!lines) { hintNodes.forEach(function (n) { hint.appendChild(n); }); return; }
    lines.forEach(function (tr) {
      var s = d.createElement("span"); s.dataset.l = tr[0]; s.textContent = tr[1]; hint.appendChild(s);
    });
  }
  function signSwitch() { var box = d.getElementById("signToggle"); return box && (box.closest("label") || box); }
  function lock() {
    root.classList.add("dl-locked");
    d.querySelectorAll("[contenteditable]").forEach(function (el) {
      if (!el.hasAttribute("data-dl-ce")) el.setAttribute("data-dl-ce", el.getAttribute("contenteditable"));
      el.setAttribute("contenteditable", "false");
      el.removeAttribute("tabindex");
    });
    var sw = signSwitch(); if (sw) sw.hidden = true;
    var box = d.getElementById("signToggle"); if (box && box.checked) { box.checked = false; d.body.classList.remove("signed"); }
    setHint(HINT.locked);
  }
  function unlock() {
    root.classList.remove("dl-locked");
    d.querySelectorAll("[data-dl-ce]").forEach(function (el) {
      el.setAttribute("contenteditable", el.getAttribute("data-dl-ce")); el.removeAttribute("data-dl-ce");
    });
    var sw = signSwitch(); if (sw) sw.hidden = false;
    setHint(null);
    mountEditor();
  }
  function checkAdmin() {
    var token = "";
    try { token = sessionStorage.getItem("uz_admin_token") || ""; } catch (e) {}
    if (!token || !window.fetch) return;
    fetch("/api/content?draft=1", { cache: "no-store", headers: { Authorization: "Bearer " + token } })
      .then(function (r) { if (r.ok) unlock(); })
      .catch(function () {});
  }

  function init() {
    lock();
    // someone typed into a field: keep their text in every language
    d.addEventListener("input", function (e) {
      if (!e.target.closest) return;
      var el = e.target.closest("[data-en], [data-date]"); if (el) el.dataset.edited = "1";
      // the same field written in the English and the Uzbek text (data-sync) keeps one value
      var f = e.target.closest("[data-sync]");
      if (f) d.querySelectorAll('[data-sync="' + f.dataset.sync + '"]').forEach(function (o) { if (o !== f) o.textContent = f.textContent; });
    });
    mountSwitch();
    apply();
    checkAdmin();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();

  window.DocLang = { get lang() { return lang; }, set: set, refresh: apply, date: date, pick: pick };
})();
