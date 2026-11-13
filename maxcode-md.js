/* Max’s Code — safe Markdown + small syntax highlighter (no dependencies). Used by /maxcode and the Control Center
   preview. Everything is HTML-escaped first; only the tags built here are emitted. Links: https, mailto or same-site
   paths only; images: https or /api/media. Works in the browser (window.MCMD) and in Node (tests).
   Supported Markdown: # ## ### headings, paragraphs, **bold**, *italic*, `code`, [links](…), ![images](…), - and 1. lists,
   > quotes, --- rules, ``` fenced code with a language. Code languages: python, javascript, typescript, html, css, sql,
   json, bash (+ “text”). Add one by extending LANG below. */
(function (root) {
  "use strict";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var safeHref = function (u) { u = String(u || "").trim(); return /^(https:\/\/|mailto:)[^\s"'<>]+$/i.test(u) || /^\/(?!\/)[\w./#?=&%-]*$/.test(u) ? u : ""; };
  var safeImg = function (u) { u = String(u || "").trim(); return /^https:\/\/[^\s"'<>]+$/i.test(u) || /^\/api\/media\/[\w.-]+$/.test(u) || /^\/[\w./-]+\.(png|jpe?g|webp|gif|avif|svg)$/i.test(u) ? u : ""; };

  /* ---------- highlighter: one pass, longest-first tokens; output is escaped text in spans ---------- */
  var KW = {
    python: "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case self print len range",
    javascript: "async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield console",
    typescript: "abstract any as async await boolean break case catch class const continue declare default delete do else enum export extends false finally for from function if implements import in instanceof interface keyof let never new null number of private protected public readonly return static string super switch this throw true try type typeof undefined unknown var void while yield",
    sql: "select from where and or not insert into values update set delete create table drop alter add primary key foreign references join left right inner outer on as group by order having limit offset distinct count sum avg min max null is like in between union all case when then else end index view",
    bash: "if then else fi for in do done while case esac function return export echo cd ls cat grep sudo npm node python pip git curl mkdir rm cp mv",
    css: "", html: "", json: "true false null"
  };
  var LANG = {
    python: { line: "#", str: /("""[\s\S]*?"""|'''[\s\S]*?'''|f?"(?:\\.|[^"\\\n])*"|f?'(?:\\.|[^'\\\n])*')/y },
    javascript: { line: "//", block: true, str: /(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/y },
    typescript: { line: "//", block: true, str: /(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/y },
    sql: { line: "--", block: true, str: /('(?:''|[^'])*')/y, ci: true },
    bash: { line: "#", str: /("(?:\\.|[^"\\])*"|'[^']*')/y },
    json: { str: /("(?:\\.|[^"\\\n])*")/y },
    css: { block: true, str: /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/y },
    html: {}
  };
  var ALIAS = { py: "python", js: "javascript", ts: "typescript", sh: "bash", shell: "bash", zsh: "bash", htm: "html", xml: "html", jsonc: "json" };
  function langOf(l) { l = String(l || "").toLowerCase(); l = ALIAS[l] || l; return LANG[l] ? l : "text"; }
  function span(cls, t) { return '<span class="tk-' + cls + '">' + esc(t) + "</span>"; }
  function highlight(code, lang) {
    lang = langOf(lang);
    code = String(code == null ? "" : code);
    if (lang === "text") return esc(code);
    if (lang === "html") return esc(code).replace(/(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?)([\w-]+)|([\w-:]+)(=)(&quot;[^&]*?&quot;)/g, function (m, com, open, tag, attr, eq, val) {
      if (com) return '<span class="tk-com">' + com + "</span>";
      if (open) return open + '<span class="tk-kw">' + tag + "</span>";
      return '<span class="tk-fn">' + attr + "</span>" + eq + '<span class="tk-str">' + val + "</span>";
    });
    var L = LANG[lang], kws = {}, out = "", i = 0;
    (KW[lang] || "").split(" ").filter(Boolean).forEach(function (k) { kws[L.ci ? k.toLowerCase() : k] = 1; });
    var NUM = /\b(0x[\da-f]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b/iy, WORD = /[A-Za-z_$][\w$]*/y, PROP = /[\w-]+(?=\s*:)/y;
    while (i < code.length) {
      var ch = code[i], rest2 = code.substr(i, 2), m;
      if (L.line && code.startsWith(L.line, i)) { var e = code.indexOf("\n", i); e = e < 0 ? code.length : e; out += span("com", code.slice(i, e)); i = e; continue; }
      if (L.block && rest2 === "/*") { var b = code.indexOf("*/", i + 2); b = b < 0 ? code.length : b + 2; out += span("com", code.slice(i, b)); i = b; continue; }
      if (L.str) { L.str.lastIndex = i; m = L.str.exec(code); if (m && m.index === i) { var isKey = lang === "json" && /^\s*:/.test(code.slice(i + m[0].length)); out += span(isKey ? "fn" : "str", m[0]); i += m[0].length; continue; } }
      if (lang === "css") { PROP.lastIndex = i; m = PROP.exec(code); if (m && m.index === i && m[0]) { out += span("fn", m[0]); i += m[0].length; continue; } }
      NUM.lastIndex = i; m = NUM.exec(code); if (m && m.index === i && !/[\w$]/.test(code[i - 1] || "")) { out += span("num", m[0]); i += m[0].length; continue; }
      WORD.lastIndex = i; m = WORD.exec(code);
      if (m && m.index === i) {
        var w = m[0], key = L.ci ? w.toLowerCase() : w;
        out += kws[key] ? span("kw", w) : /^\s*\(/.test(code.slice(i + w.length)) ? span("fn", w) : esc(w);
        i += w.length; continue;
      }
      out += esc(ch); i++;
    }
    return out;
  }

  /* ---------- code block with label + copy button (the copy handler is wired by the page) ---------- */
  var LABEL = { python: "Python", javascript: "JavaScript", typescript: "TypeScript", html: "HTML", css: "CSS", sql: "SQL", json: "JSON", bash: "Bash", text: "Text" };
  function codeBlock(code, lang) {
    var l = langOf(lang);
    return '<figure class="mc-code" data-lang="' + l + '"><figcaption><span class="mc-code-lang">' + LABEL[l] + '</span>' +
      '<button type="button" class="mc-copy" data-copy aria-label="Copy ' + LABEL[l] + ' code">Copy</button></figcaption>' +
      '<pre tabindex="0"><code class="lang-' + l + '">' + highlight(String(code).replace(/\n$/, ""), l) + "</code></pre></figure>";
  }

  /* ---------- inline Markdown (input already escaped) ---------- */
  function inline(s) {
    var codes = [];
    s = s.replace(/`([^`\n]+)`/g, function (m, c) { codes.push("<code>" + c + "</code>"); return "\u0000" + (codes.length - 1) + "\u0000"; });
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (m, alt, u) { var src = safeImg(u.replace(/&amp;/g, "&")); return src ? '<img src="' + esc(src) + '" alt="' + alt + '" loading="lazy" decoding="async"/>' : alt; });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) { var h = safeHref(u.replace(/&amp;/g, "&")); if (!h) return t; var ext = /^https:/i.test(h); return '<a href="' + esc(h) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + t + "</a>"; });
    s = s.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, "$1<em>$2</em>");
    return s.replace(/\u0000(\d+)\u0000/g, function (m, n) { return codes[+n]; });
  }
  var slug = function (t) { return String(t).toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "").replace(/[^a-z0-9\u0400-\u04ff]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60); };

  /* ---------- block Markdown ---------- */
  function render(md, opts) {
    opts = opts || {};
    var lines = String(md == null ? "" : md).replace(/\r\n?/g, "\n").split("\n"), out = [], i = 0, toc = [];
    var para = [];
    var flush = function () { if (para.length) { out.push("<p>" + inline(esc(para.join(" "))) + "</p>"); para = []; } };
    while (i < lines.length) {
      var ln = lines[i], m;
      if ((m = /^```\s*([\w+-]*)\s*$/.exec(ln))) {
        flush(); var buf = []; i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
        i++; out.push(codeBlock(buf.join("\n"), m[1])); continue;
      }
      if ((m = /^(#{1,4})\s+(.+)$/.exec(ln))) {
        flush(); var lvl = Math.max(2, Math.min(4, m[1].length + (opts.shift == null ? 1 : opts.shift))), txt = inline(esc(m[2].trim())), id = slug(m[2]);
        toc.push({ level: lvl, id: id, text: m[2].trim() });
        out.push("<h" + lvl + ' id="' + id + '">' + txt + "</h" + lvl + ">"); i++; continue;
      }
      if (/^(-{3,}|\*{3,})\s*$/.test(ln)) { flush(); out.push("<hr/>"); i++; continue; }
      if (/^>\s?/.test(ln)) { flush(); var q = []; while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, "")); out.push("<blockquote>" + render(q.join("\n"), { shift: opts.shift }).html + "</blockquote>"); continue; }
      if (/^\s*([-*])\s+/.test(ln) || /^\s*\d+[.)]\s+/.test(ln)) {
        flush(); var ordered = /^\s*\d+[.)]\s+/.test(ln), items = [];
        while (i < lines.length && (ordered ? /^\s*\d+[.)]\s+/ : /^\s*[-*]\s+/).test(lines[i])) items.push(lines[i++].replace(/^\s*(?:[-*]|\d+[.)])\s+/, ""));
        out.push((ordered ? "<ol>" : "<ul>") + items.map(function (t) { return "<li>" + inline(esc(t)) + "</li>"; }).join("") + (ordered ? "</ol>" : "</ul>")); continue;
      }
      if (!ln.trim()) { flush(); i++; continue; }
      para.push(ln.trim()); i++;
    }
    flush();
    return { html: out.join("\n"), toc: toc };
  }
  var words = function (md) { return String(md || "").replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length; };

  var API = { esc: esc, render: render, highlight: highlight, codeBlock: codeBlock, langOf: langOf, LABEL: LABEL, safeHref: safeHref, safeImg: safeImg, words: words };
  if (typeof module === "object" && module.exports) module.exports = API; else root.MCMD = API;
})(typeof window !== "undefined" ? window : this);
