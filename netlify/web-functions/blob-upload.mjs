// Direct browser→storage uploads: Supabase signed upload URLs when Supabase is configured, otherwise 501
// (the Control Center and Workspace then fall back to the in-function upload, files up to about 3 MB).
import adapt from '../shared/web-adapter.mjs';
import handler from '../../api/blob-upload.js';
const supabase = !!(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
const viaSupabase = supabase ? adapt(handler) : null;
export default async (request, context) => viaSupabase ? viaSupabase(request, context)
  : Response.json({ok:false,error:'Direct uploads are not available on this host. Files up to 3 MB upload normally.'},{status:501});
