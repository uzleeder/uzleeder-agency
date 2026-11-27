// One-time copy: Vercel Blob → Supabase Storage (same paths, same content types). Vercel Blob is only READ.
//   node server/migrate-blob-to-supabase.cjs            dry run: counts what would be copied
//   node server/migrate-blob-to-supabase.cjs --copy     copies; files already in Supabase are skipped,
//                                                       so running it again later copies only what is new
// Keys: SUPABASE_URL + SUPABASE_SECRET_KEY from .env, BLOB_READ_WRITE_TOKEN from .env or .env.local (vercel env pull).
// Supabase stamps files with the time they arrive, and the site picks "newest" by that stamp, so files are copied
// oldest → newest, and the published-content versions one at a time, last, to keep their order.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const env = {};
for (const f of [".env.local", ".env"]) {
  try {
    fs.readFileSync(path.join(ROOT, f), "utf8").split(/\r?\n/).forEach(l => {
      const m = /^\s*([A-Z_]+)=(.*)$/.exec(l); if (m && m[2].trim()) env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
    });
  } catch (e) {}
}
const TOKEN = process.env.BLOB_READ_WRITE_TOKEN || env.BLOB_READ_WRITE_TOKEN;
["SUPABASE_URL", "SUPABASE_SECRET_KEY", "SUPABASE_BUCKET"].forEach(k => { if (!process.env[k] && env[k]) process.env[k] = env[k]; });
if (!TOKEN) { console.error("No BLOB_READ_WRITE_TOKEN in .env / .env.local (run: vercel env pull .env.local)."); process.exit(1); }
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) { console.error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env."); process.exit(1); }

const vercel = require("@vercel/blob");
const supa = require(path.join(ROOT, "api/_lib/blob-supabase.js"));
const COPY = process.argv.includes("--copy");
const ACCESS = env.BLOB_ACCESS === "public" ? "public" : "private";
const mb = n => (n / 1048576).toFixed(n < 1048576 ? 2 : 1) + " MB";

async function listVercel() {
  const out = []; let cursor;
  do { const p = await vercel.list({ limit: 1000, cursor, token: TOKEN }); out.push(...p.blobs); cursor = p.hasMore ? p.cursor : undefined; } while (cursor);
  return out;
}
async function copyOne(b) {
  const r = await vercel.get(b.pathname, { access: ACCESS, token: TOKEN, useCache: false });
  if (!r || !r.stream) throw new Error("could not read from Vercel Blob");
  const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
  const type = (r.blob && r.blob.contentType) || b.contentType || "application/octet-stream";
  try { await supa.put(b.pathname, buf, { contentType: type, allowOverwrite: false }); return "copied"; }
  catch (e) { if (/already exists/.test(e.message)) return "skipped"; throw e; }
}

(async () => {
  const all = (await listVercel()).sort((a, b) => new Date(a.uploadedAt) - new Date(b.uploadedAt));
  const groups = {};
  all.forEach(b => { const g = b.pathname.split("/")[0]; groups[g] = groups[g] || { n: 0, size: 0 }; groups[g].n++; groups[g].size += b.size; });
  console.log("Vercel Blob: " + all.length + " files, " + mb(all.reduce((s, b) => s + b.size, 0)));
  Object.entries(groups).sort().forEach(([g, v]) => console.log("  " + (g + "/").padEnd(14) + String(v.n).padStart(6) + "  " + mb(v.size)));
  const big = all.filter(b => b.size > 50 * 1048576);
  if (big.length) console.log("\nOver 50 MB (Supabase free-plan file limit — may fail): " + big.map(b => b.pathname + " " + mb(b.size)).join(", "));
  if (!COPY) { console.log("\nDry run. Add --copy to copy."); return; }

  await supa.ensureBucket();
  const published = all.filter(b => b.pathname.startsWith("cms/published/"));
  const rest = all.filter(b => !b.pathname.startsWith("cms/published/"));
  const stat = { copied: 0, skipped: 0, failed: [] };
  const run = async b => {
    try { stat[await copyOne(b)]++; }
    catch (e) { stat.failed.push(b.pathname + " — " + e.message); }
    const done = stat.copied + stat.skipped + stat.failed.length;
    if (done % 25 === 0 || done === all.length) process.stdout.write("\r  " + done + " / " + all.length);
  };
  console.log("\nCopying…");
  for (let i = 0; i < rest.length; i += 8) await Promise.all(rest.slice(i, i + 8).map(run));   // oldest first, 8 at a time
  for (const b of published) await run(b);                                                     // strictly in order
  console.log("\n\nCopied " + stat.copied + ", already there " + stat.skipped + ", failed " + stat.failed.length);
  stat.failed.forEach(f => console.log("  FAIL " + f));
  if (stat.failed.length) process.exitCode = 1;
})().catch(e => { console.error("\n" + e.message); process.exit(1); });
