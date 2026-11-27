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
    "@media print{.dl-switch{display:none!important}.dl-edit-field{outline:0!important}}";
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

  function init() {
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
    mountEditor();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();

  window.DocLang = { get lang() { return lang; }, set: set, refresh: apply, date: date, pick: pick };
})();
