// npm run supabase:check — connects to the Supabase project from .env, creates the private bucket if it is missing,
// and runs a full round trip through the real storage layer (write · read · list · signed link · browser upload · delete).
// Only touches files under _check/ and removes them afterwards.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
try {
  fs.readFileSync(path.join(ROOT, ".env"), "utf8").split(/\r?\n/).forEach(l => {
    const m = /^\s*(SUPABASE_[A-Z_]+)=(.*)$/.exec(l); if (m && m[2].trim() && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
  });
} catch (e) {}
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
  console.error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env first (Project Settings → API Keys → Secret key)."); process.exit(1);
}
const store = require(path.join(ROOT, "api/_lib/store.js"));
const blob = store._raw.blob();
const step = async (name, fn) => { const t = Date.now(); try { const r = await fn(); console.log("ok   " + name + " (" + (Date.now() - t) + " ms)" + (typeof r === "string" && r ? " — " + r : "")); } catch (e) { console.log("FAIL " + name + " — " + e.message); process.exitCode = 1; throw e; } };

(async () => {
  console.log("Storage driver: " + store.driver() + " · bucket: " + (process.env.SUPABASE_BUCKET || "uzleeder") + "\n");
  const id = Date.now().toString(36), a = "_check/" + id + "/a.json", b = "_check/" + id + "/sub/b.txt";
  try {
    await step("bucket exists (private)", () => blob.ensureBucket());
    await step("write JSON", () => store._raw.putJSON(a, { hello: "supabase", at: new Date().toISOString() }));
    await step("create-only write refuses a second copy", async () => { try { await store._raw.putJSON(a, {}, false); } catch (e) { if (/already exists/.test(e.message)) return; throw e; } throw new Error("second write was accepted"); });
    await step("overwrite", () => store._raw.putJSON(a, { hello: "again" }));
    await step("read back", async () => { const j = await store._raw.getJSON(a); if (!j || j.hello !== "again") throw new Error("got " + JSON.stringify(j)); });
    await step("write in a sub-folder", () => blob.put(b, "plain text", { contentType: "text/plain", allowOverwrite: false }));
    await step("list by prefix (walks folders)", async () => { const l = await store._raw.listAll("_check/" + id + "/"); if (l.length !== 2) throw new Error(l.length + " files"); return l.map(x => x.pathname).join(", "); });
    await step("missing file reads as empty", async () => { if ((await store._raw.getJSON("_check/" + id + "/none.json")) !== null) throw new Error("not null"); });
    await step("signed link works", async () => {
      const tok = await blob.issueSignedToken({ pathname: b, validUntil: Date.now() + 600e3 });
      const { presignedUrl } = await blob.presignUrl(tok);
      const t = await (await fetch(presignedUrl)).text(); if (t !== "plain text") throw new Error("got " + t.slice(0, 80));
    });
    await step("range request (video seeking)", async () => { const r = await blob.get(b, { headers: { range: "bytes=0-4" } }); const t = await new Response(r.stream).text(); if (t !== "plain") throw new Error("got " + t); return "status " + r.statusCode; });
    await step("browser upload via signed URL", async () => {
      const url = await blob.createUploadUrl("_check/" + id + "/up.txt");
      const r = await fetch(url, { method: "PUT", headers: { "content-type": "text/plain", "x-upsert": "false" }, body: "from the browser" });
      if (!r.ok) throw new Error(r.status + " " + (await r.text()).slice(0, 120));
      const got = await blob.get("_check/" + id + "/up.txt"); const t = await new Response(got.stream).text(); if (t !== "from the browser") throw new Error("got " + t);
    });
    await step("health check", async () => { const p = await store.ping(); if (!p.ok) throw new Error(p.reason); return p.ms + " ms"; });
  } catch (e) { /* reported above */ }
  finally {
    await step("clean up", async () => { await blob.del((await store._raw.listAll("_check/" + id + "/")).map(x => x.pathname)); }).catch(() => {});
  }
  console.log(process.exitCode ? "\nSupabase is NOT ready — see FAIL above." : "\nSupabase storage is connected and working.");
})();
