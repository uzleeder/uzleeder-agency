/* Uzbek Latin — the 2026 alphabet (Law No. O‘RQ-1184 of 21 Oct 2026, in force 22 Apr 2027):
     Oʻ oʻ → Ö ö · Gʻ gʻ → Ğ ğ · Sh sh → Ş ş · Ch ch → Ç ç · "ng" is no longer a separate letter (spelling unchanged)
     · the apostrophe (tutuq ’) stays.
   The site keeps its texts in the old spelling; this converts what a visitor SEES whenever the page is in Uzbek
   (<html lang="uz">), including text that appears later (CMS content, Max's Code records, startups, documents).
   Never touched: code/pre/kbd, form fields, scripts, the logo, anything marked translate="no" or data-uzl-keep,
   links/emails, and words that are not Uzbek (letters c/w outside "ch", digits, camelCase, or the KEEP list).
   Works in the browser (window.UZL) and in Node (require) for builds and tests. */
(function (root) {
  "use strict";
  // apostrophe forms used for oʻ / gʻ in existing texts: ʻ ‘ ’ ' `
  var AP = "ʻ‘’'`";
  var OG = new RegExp("([OoGg])[" + AP + "]", "g");
  // non-Uzbek words that only contain Uzbek letters (reviewed list; compared case-insensitively)
  var KEEP = ("chat chatgpt chatbot chatbots chrome chromebook machine machines search research coach coaching " +
    "tech fintech edtech dashboard dashboards shop shopify push fresh flash cash hash bash shell branch launch " +
    "match patch sketch pitch touch rich much such which each teach peach beach approach marketing showcase " +
    "show shows english microsoft workshop workshops shopping fish ship membership leadership partnership " +
    "scholarship sponsorship ownership internship championship shadow sharp share shared sharing shift shot " +
    "shots short shortcut shortcuts sheet sheets chart charts check checks checklist checkout cheat cheatsheet " +
    "chain channel channels change changes changed changelog chapter chapters chip choice choose chosen school " +
    "schools scheme schema schemas mechanic technical technique technology technologies archive architecture " +
    "architect character characters chemistry chess chief child children church chunk chunks catch batch fetch " +
    "stretch switch twitch watch wash crash dash splash smash trash finish publish published english polish " +
    "spanish swedish dutch irish turkish punch lunch bunch crunch french inch " +
    // found in the site's Uzbek texts (review of 27 Nov 2026): English words, names, fonts, code
    "archived attached branches challenges challenge finished launched matches orchestration refresh shape shorter " +
    "tashkent michroma shokirov hashchange unshift ch").split(" ");
  var KEEPSET = {}; KEEP.forEach(function (w) { KEEPSET[w] = 1; });
  // English stems that take Uzbek endings in the texts ("dashboardlar", "Pitchni"): the stem keeps its spelling
  var STEMS = KEEP.filter(function (w) { return w.length >= 5; });
  var SKIP_TAGS = { CODE: 1, PRE: 1, KBD: 1, SAMP: 1, SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, NOSCRIPT: 1, SVG: 1, MATH: 1 };

  // one word → new alphabet (or unchanged when it is not Uzbek)
  function word(w) {
    if (!/sh|ch|[og][ʻ‘’'`]/i.test(w)) return w;
    var bare = w.replace(new RegExp("[" + AP + "]", "g"), "").toLowerCase();
    if (KEEPSET[bare]) return w;
    for (var i = 0; i < STEMS.length; i++) if (bare.indexOf(STEMS[i]) === 0) return w;
    if (/(tion|sion)s?$|[a-z]ed$|(ch|sh)es$/.test(bare)) return w;       // English endings (-tion, -ed, -ches)
    if (/\d/.test(w)) return w;
    if (/w/i.test(w)) return w;                                           // w never occurs in Uzbek words
    if (/c/i.test(w.replace(/ch/gi, ""))) return w;                       // a lone c is not Uzbek
    if (/[a-z][A-Z]/.test(w)) return w;                                   // camelCase brands: ChatGPT, YouTube, UzLeeder
    if (/(th|ph|gh|ck|oo|ee|ea|ou)/i.test(bare)) return w;                // typical English letter groups
    var caps = w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w);
    return w
      .replace(OG, function (m, l) { return l === "O" ? "Ö" : l === "o" ? "ö" : l === "G" ? "Ğ" : "ğ"; })
      .replace(/sh/g, "ş").replace(/ch/g, "ç")
      .replace(caps ? /SH/g : /Sh/g, "Ş").replace(caps ? /CH/g : /Ch/g, "Ç")
      .replace(/SH/g, "Ş").replace(/CH/g, "Ç");
  }
  // plain text: every word, except tokens that are links, emails, handles or paths
  var WORD = new RegExp("[A-Za-z" + AP + "]+(?:[A-Za-z" + AP + "]+)*", "g");
  function text(s) {
    if (!s || !/sh|ch|[og][ʻ‘’'`]/i.test(s)) return s;
    return String(s).split(/(\s+)/).map(function (chunk) {
      if (/^\s*$/.test(chunk) || /https?:\/\/|www\.|@|^#|^\/|\\|\.(uz|com|org|net|io|dev|html|js|py)\b/i.test(chunk)) return chunk;
      return chunk.replace(WORD, word);
    }).join("");
  }
  // HTML string: only the text between tags, never inside <code>, <pre>, <kbd>, <script>, <style>
  function html(s) {
    var depth = 0;
    return String(s == null ? "" : s).split(/(<[^>]*>|&[#\w]+;)/).map(function (p, i) {
      if (i % 2) {
        if (/^<(code|pre|kbd|samp|script|style)\b/i.test(p)) depth++;
        else if (/^<\/(code|pre|kbd|samp|script|style)>/i.test(p)) depth = Math.max(0, depth - 1);
        return p;
      }
      return depth ? p : text(p);
    }).join("");
  }

  /* ---------- browser: convert the page while it is in Uzbek ---------- */
  function skip(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentNode) {
      if (SKIP_TAGS[n.nodeName.toUpperCase()]) return true;
      if (n.isContentEditable || n.getAttribute("translate") === "no" || n.hasAttribute("data-uzl-keep") || (n.classList && (n.classList.contains("logo") || n.classList.contains("mc-code") || n.classList.contains("notranslate")))) return true;
    }
    return false;
  }
  var ATTRS = ["placeholder", "title", "alt", "aria-label"];
  function convertNode(n) {
    if (n.nodeType === 3) { if (n.parentNode && !skip(n.parentNode)) { var v = text(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } return; }
    if (n.nodeType !== 1 || skip(n)) return;
    ATTRS.forEach(function (a) { var v = n.getAttribute(a); if (v) { var nv = text(v); if (nv !== v) n.setAttribute(a, nv); } });
    var w = document.createTreeWalker(n, 5 /* elements + text */, null), c;
    while ((c = w.nextNode())) {
      if (c.nodeType === 3) { if (!skip(c.parentNode)) { var t2 = text(c.nodeValue); if (t2 !== c.nodeValue) c.nodeValue = t2; } }
      else if (!skip(c)) ATTRS.forEach(function (a) { var v2 = c.getAttribute(a); if (v2) { var n2 = text(v2); if (n2 !== v2) c.setAttribute(a, n2); } });
    }
  }
  var isUz = function () { return (document.documentElement.getAttribute("lang") || "").toLowerCase().slice(0, 2) === "uz"; };
  function start() {
    if (typeof document === "undefined" || !window.MutationObserver) return;
    var de = document.documentElement;
    if (isUz() && document.body) convertNode(document.body);
    var mo = new MutationObserver(function (list) {
      if (!isUz()) return;
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === "attributes" && m.target === de) { if (document.body) convertNode(document.body); continue; }
        if (m.type === "characterData") convertNode(m.target);
        else if (m.type === "attributes") convertNode(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) convertNode(m.addedNodes[j]);
      }
    });
    mo.observe(de, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["lang"].concat(ATTRS) });
  }
  var API = { word: word, text: text, html: html, convertNode: convertNode, KEEP: KEEP };
  if (typeof module === "object" && module.exports) module.exports = API;
  else {
    root.UZL = API;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  }
})(typeof window !== "undefined" ? window : this);
