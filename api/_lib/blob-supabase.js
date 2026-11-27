// Supabase Storage behind the small @vercel/blob surface that store.js / ws.js / certs.js / partners.js use
// (put · list · get · del · head · signed links), so the same server code runs on Supabase.
// Used whenever SUPABASE_URL and SUPABASE_SECRET_KEY are set (see store.js).
//   · everything lives in ONE private bucket (SUPABASE_BUCKET, default "uzleeder"), created on first write
//   · create-only writes (allowOverwrite:false) use x-upsert:false → "This blob already exists", like Vercel
//   · list() walks folders (Supabase lists one folder at a time) and returns newest-first-sortable uploadedAt
//   · private files get short-lived signed links; Range requests pass through (video seeking)
//   · browsers upload big files straight to the bucket with a one-time signed upload URL (createUploadUrl)
// Only the server ever sees SUPABASE_SECRET_KEY. No SDK needed: plain fetch (Node 18+).
const BASE = () => String(process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const KEY = () => process.env.SUPABASE_SECRET_KEY || "";
const BUCKET = () => process.env.SUPABASE_BUCKET || "uzleeder";
const S = p => BASE() + "/storage/v1" + p;
const enc = p => String(p).split("/").map(encodeURIComponent).join("/");
const auth = (extra = {}) => Object.assign({ apikey: KEY(), authorization: "Bearer " + KEY() }, extra);

const notFound = name => { const e = new Error("The requested blob does not exist"); e.name = "BlobNotFoundError"; e.pathname = name; return e; };
async function fail(res, what) {
  const t = await res.text().catch(() => "");
  let j = {}; try { j = JSON.parse(t); } catch (e) {}
  const e = new Error("Supabase " + what + ": " + (j.message || j.error || t || res.status));
  e.status = res.status; e.code = String(j.statusCode || j.error || "");
  return e;
}
const isMissing = (res, e) => res.status === 404 || /not.?found|404/i.test((e && (e.code + " " + e.message)) || "");

/* ---------- bucket (created once, private) ---------- */
let bucketReady = null;
function ensureBucket() {
  if (!bucketReady) bucketReady = (async () => {
    const res = await fetch(S("/bucket"), { method: "POST", headers: auth({ "content-type": "application/json" }), body: JSON.stringify({ id: BUCKET(), name: BUCKET(), public: false }) });
    if (res.ok) return true;
    const e = await fail(res, "create bucket");
    if (/exist|duplicate|409/i.test(e.code + " " + e.message)) return true;
    bucketReady = null; throw e;
  })();
  return bucketReady;
}

/* ---------- put ---------- */
async function put(pathname, data, o = {}, retried) {
  const body = typeof data === "string" || Buffer.isBuffer(data) || data instanceof Uint8Array || data instanceof ArrayBuffer ? data : String(data);
  const res = await fetch(S("/object/" + BUCKET() + "/" + enc(pathname)), {
    method: "POST",
    headers: auth({
      "content-type": o.contentType || "application/octet-stream",
      "cache-control": "max-age=" + (o.cacheControlMaxAge || 60),
      "x-upsert": o.allowOverwrite ? "true" : "false"
    }),
    body
  });
  if (res.ok) return { pathname, url: null, contentType: o.contentType };
  const e = await fail(res, "put " + pathname);
  if (/duplicate|already exists|409/i.test(e.code + " " + e.message)) throw new Error("This blob already exists");
  if (!retried && /bucket not found/i.test(e.message)) { await ensureBucket(); return put(pathname, data, o, true); }
  throw e;
}

/* ---------- list (folder walk) ---------- */
async function listFolder(dir, search, offset) {
  const res = await fetch(S("/object/list/" + BUCKET()), {
    method: "POST", headers: auth({ "content-type": "application/json" }),
    body: JSON.stringify({ prefix: dir, search: search || "", limit: 1000, offset, sortBy: { column: "name", order: "asc" } })
  });
  if (res.ok) return res.json();
  const e = await fail(res, "list " + dir);
  if (/bucket not found/i.test(e.message)) return [];
  throw e;
}
const info = (pathname, it) => {
  const md = it.metadata || {};
  return { pathname, url: null, size: +md.size || 0, uploadedAt: it.updated_at || it.created_at || new Date(0).toISOString(), contentType: md.mimetype };
};
// every file whose path starts with `prefix`, up to `cap`; sub-folders are listed in parallel batches
async function walk(prefix, cap) {
  const cut = prefix.lastIndexOf("/");
  let level = [[prefix.slice(0, cut + 1), prefix.slice(cut + 1)]];   // [folder with trailing "/", name prefix]
  const out = [];
  while (level.length && out.length < cap) {
    const next = [];
    for (let i = 0; i < level.length && out.length < cap; i += 10) {
      await Promise.all(level.slice(i, i + 10).map(async ([dir, part]) => {
        for (let offset = 0; ; offset += 1000) {
          const items = await listFolder(dir.replace(/\/$/, ""), part, offset);
          for (const it of items) {
            if (part && !it.name.startsWith(part)) continue;        // search is case-insensitive; keep exact matches
            const full = dir + it.name;
            if (it.id === null || it.id === undefined) next.push([full + "/", ""]);
            else if (it.name !== ".emptyFolderPlaceholder") out.push(info(full, it));
          }
          if (items.length < 1000 || out.length >= cap) break;
        }
      }));
    }
    level = next;
  }
  return out;
}
async function list({ prefix = "", limit = 1000, cursor } = {}) {
  if (limit < 100 && !cursor) return { blobs: (await walk(prefix, limit)).slice(0, limit), hasMore: false };   // health checks
  const all = (await walk(prefix, 50000)).sort((a, b) => (a.pathname < b.pathname ? -1 : 1));
  const start = cursor ? +cursor || 0 : 0;
  const hasMore = start + limit < all.length;
  return { blobs: all.slice(start, start + limit), hasMore, cursor: hasMore ? String(start + limit) : undefined };
}

/* ---------- get / head ---------- */
async function get(pathname, o = {}) {
  const h = auth();
  const range = o.headers && (o.headers.range || o.headers.Range);
  if (range) h.range = range;
  const res = await fetch(S("/object/authenticated/" + BUCKET() + "/" + enc(pathname)), { headers: h, cache: "no-store" });
  if (!res.ok) {
    const e = await fail(res, "get " + pathname);
    if (isMissing(res, e) || /bucket not found/i.test(e.message)) return null;
    throw e;
  }
  const cr = res.headers.get("content-range");
  const size = cr ? +(cr.split("/")[1] || 0) : +(res.headers.get("content-length") || 0);
  return { statusCode: res.status === 206 ? 206 : 200, stream: res.body, headers: res.headers, blob: { contentType: res.headers.get("content-type"), size } };
}
async function head(pathname) {
  const res = await fetch(S("/object/authenticated/" + BUCKET() + "/" + enc(pathname)), { method: "HEAD", headers: auth() });
  if (!res.ok) throw notFound(pathname);
  return { pathname, url: null, size: +(res.headers.get("content-length") || 0), uploadedAt: res.headers.get("last-modified") ? new Date(res.headers.get("last-modified")).toISOString() : undefined, contentType: res.headers.get("content-type") };
}

/* ---------- delete ---------- */
async function del(paths) {
  const all = (Array.isArray(paths) ? paths : [paths]).filter(Boolean);
  for (let i = 0; i < all.length; i += 1000) {
    const res = await fetch(S("/object/" + BUCKET()), { method: "DELETE", headers: auth({ "content-type": "application/json" }), body: JSON.stringify({ prefixes: all.slice(i, i + 1000) }) });
    if (!res.ok) { const e = await fail(res, "delete"); if (!/bucket not found/i.test(e.message)) throw e; }
  }
}

/* ---------- signed links (same two-step shape as @vercel/blob) ---------- */
async function issueSignedToken({ pathname, validUntil }) {
  return { pathname, expiresIn: Math.max(60, Math.round(((validUntil || Date.now() + 3600e3) - Date.now()) / 1000)) };
}
async function presignUrl(tok) {
  const res = await fetch(S("/object/sign/" + BUCKET() + "/" + enc(tok.pathname)), { method: "POST", headers: auth({ "content-type": "application/json" }), body: JSON.stringify({ expiresIn: tok.expiresIn }) });
  if (!res.ok) throw await fail(res, "sign " + tok.pathname);
  const j = await res.json();
  return { presignedUrl: BASE() + "/storage/v1" + (j.signedURL || j.signedUrl) };
}
// one-time URL a browser can PUT a file to (create-only, valid ~2 hours) — used by /api/blob-upload
async function createUploadUrl(pathname, retried) {
  const res = await fetch(S("/object/upload/sign/" + BUCKET() + "/" + enc(pathname)), { method: "POST", headers: auth({ "x-upsert": "false" }) });
  if (res.ok) { const j = await res.json(); return BASE() + "/storage/v1" + j.url; }
  const e = await fail(res, "upload link " + pathname);
  if (!retried && /bucket not found/i.test(e.message)) { await ensureBucket(); return createUploadUrl(pathname, true); }
  throw e;
}

module.exports = { put, list, get, del, head, issueSignedToken, presignUrl, createUploadUrl, ensureBucket, driver: "supabase" };
