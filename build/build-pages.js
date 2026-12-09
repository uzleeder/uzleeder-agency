// Builds the stand-alone Work and Team pages (work.html → /work, team.html → /team) from the homepage shell:
// index.html's <head>, header, footer, dialogs and scripts, with <main> holding just that page's section
// (build/pages/<id>.section.html) plus the contact section, so every "Discuss your project" / "Inquire" still works.
// script.js runs as on the homepage (language, theme, Control Center content, case studies, contact form).
// Run after editing index.html or a section partial:  node build/build-pages.js
const fs = require("fs"), path = require("path");
const PROJECT = path.join(__dirname, "..");
const DOMAIN = "https://uzleeder.uz";
const PAGES = [
  { id: "work", file: "work.html", title: "Work — UzLeeder", desc: "Real products, real engineering: the platforms Mehriddin Abdualim (Max) and UzLeeder have built and shipped — education, travel SaaS, workspaces." },
  { id: "team", file: "team.html", title: "UzLeeder Team", desc: "Meet the UzLeeder team: one founder and 12 AI teammates." }
];
const read = f => fs.readFileSync(path.join(PROJECT, f), "utf8");
const attr = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const must = (html, re, value) => { if (!re.test(html)) throw new Error("not found: " + re); return html.replace(re, value); };

// the element that starts at `start`, up to its matching close tag
function elementEnd(html, start, tag) {
  const re = new RegExp("<(/?)" + tag + "\\b[^>]*>", "g");
  re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    depth += m[1] ? -1 : 1;
    if (!depth) return m.index + m[0].length;
  }
  throw new Error("unclosed <" + tag + ">");
}
function cutSection(html, id) {
  const m = new RegExp('<section [^>]*id="' + id + '"').exec(html);
  if (!m) throw new Error("section #" + id + " not in index.html");
  return html.slice(m.index, elementEnd(html, m.index, "section"));
}

const shell = read("index.html");
const contact = cutSection(shell, "contact");

PAGES.forEach(p => {
  let html = shell;
  const url = DOMAIN + "/" + p.id;
  html = must(html, /<title>[^<]*<\/title>/, `<title>${attr(p.title)}</title>`);
  html = must(html, /<meta name="description" content="[^"]*"\/>/, `<meta name="description" content="${attr(p.desc)}"/>`);
  html = must(html, /<link rel="canonical" href="[^"]*"\/>/, `<link rel="canonical" href="${url}"/>`);
  html = must(html, /<meta property="og:url" content="[^"]*"\/>/, `<meta property="og:url" content="${url}"/>`);
  html = must(html, /<meta property="og:title" content="[^"]*"\/>/, `<meta property="og:title" content="${attr(p.title)}"/>`);
  html = must(html, /<meta property="og:description" content="[^"]*"\/>/, `<meta property="og:description" content="${attr(p.desc)}"/>`);
  html = html.replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*"\/>\n?/g, "");   // the homepage's language versions
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, "");    // the homepage's structured data
  if (p.id === "team") {
    html = html.replaceAll(DOMAIN + "/og-image.png", DOMAIN + "/og-team.png?v=2");
    html = must(html, /<meta name="twitter:title" content="[^"]*"\/>/,
      `<meta name="twitter:title" content="${attr(p.title)}"/>`);
    html = must(html, /<meta name="twitter:description" content="[^"]*"\/>/,
      `<meta name="twitter:description" content="${attr(p.desc)}"/>`);
    html = must(html, /<meta property="og:image:alt" content="[^"]*"\/>/,
      '<meta property="og:image:alt" content="UzLeeder Team with five robot teammates"/>');
  }
  // no intro animation on inner pages
  const i = html.indexOf('<div class="intro" id="intro"');
  if (i >= 0) html = html.slice(0, i) + html.slice(elementEnd(html, i, "div")).replace(/^\n/, "");
  // <main>: this page's section + contact
  const a = html.indexOf('<main id="main">'), b = html.indexOf("</main>");
  if (a < 0 || b < 0) throw new Error("<main> not found");
  const section = read("build/pages/" + p.id + ".section.html").trim();
  html = html.slice(0, a) + '<main id="main" class="page-main page-' + p.id + '">\n\n' + section + "\n\n" + contact + "\n\n" + html.slice(b);
  html = html.replace('<body', '<body data-page="' + p.id + '"');
  // homepage anchors that are not on this page go back to the homepage
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  html = html.replace(/href="#([A-Za-z][\w-]*)"/g, (all, id) => ids.has(id) ? all : `href="/#${id}"`);
  html = html.replace(/href="\/#home"/g, 'href="/"');
  // mark this page in the menus
  html = html.replace(new RegExp('<a href="/' + p.id + '"', "g"), '<a href="/' + p.id + '" aria-current="page"');
  fs.writeFileSync(path.join(PROJECT, p.file), html);
  console.log("wrote", p.file, (html.length / 1024).toFixed(0) + " KB");
});
