// Direct browser→storage uploads. With Supabase (SUPABASE_URL + SUPABASE_SECRET_KEY set) the shared handler
// issues one-time signed upload URLs. On plain Netlify Blobs there is no such feature: 501, and the Control Center
// and Workspace fall back to the in-function upload (files up to about 3 MB).
const NO = async () => ({ statusCode: 501, headers: { "content-type": "application/json" }, body: JSON.stringify({ ok: false, error: "Direct uploads are not available on this host. Files up to 3 MB upload normally." }) });
exports.handler = process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY
  ? require("../shared/vercel-adapter")(require("../../api/blob-upload.js"))
  : NO;
