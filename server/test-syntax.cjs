// Syntax guard: every inline <script> in the site's HTML pages and every browser script at the root must parse.
// (A single unescaped apostrophe in admin.html once left the Control Center blank — this catches that class of bug.)
// Run: node server/test-syntax.cjs
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const results = [];
const check = (name, ok, got) => results.push((ok ? "PASS " : "FAIL ") + name + (ok ? "" : "  → " + got));

const html = fs.readdirSync(ROOT).filter(f => f.endsWith(".html"));
for (const f of html) {
  const src = fs.readFileSync(path.join(ROOT, f), "utf8"), re = /<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g;
  let m, n = 0, err = "";
  while ((m = re.exec(src))) {
    n++;
    try { new vm.Script(m[1], { filename: f + "#" + n }); }
    catch (e) { const line = src.slice(0, m.index).split("\n").length + ((e.stack.match(new RegExp(f.replace(/\./g, "\\.") + "#" + n + ":(\\d+)")) || [])[1] - 1 || 0); err = "script " + n + ", line ~" + line + ": " + e.message; break; }
  }
  check(f + " inline scripts parse (" + n + ")", !err, err);
}
const js = fs.readdirSync(ROOT).filter(f => f.endsWith(".js"));
for (const f of js) {
  let err = "";
  try { new vm.Script(fs.readFileSync(path.join(ROOT, f), "utf8"), { filename: f }); } catch (e) { err = e.message; }
  check(f + " parses", !err, err);
}
const fails = results.filter(r => r.startsWith("FAIL"));
fails.forEach(r => console.log(r));
console.log("\n" + (fails.length ? fails.length + " FAILED" : "ALL " + results.length + " SYNTAX CHECKS PASSED") + " (" + html.length + " pages, " + js.length + " scripts)");
process.exit(fails.length ? 1 : 0);
