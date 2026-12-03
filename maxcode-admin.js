/* Control Center → Max’s Code (owner only). Mounted by admin.html: MaxCodeAdmin.mount(viewEl, { token }).
   Talks to /api/workspace (mc.* actions — every one re-checks the session and role on the server) and /api/upload.
   Tabs: Overview · Journal · Videos · Projects · Roadmap · Snippets · Media · Settings. Uses the Control Center's own classes
   (card, btn, pill, row, inp, lbl, alert, seg) and its toast/confirmBox helpers when present. */
(function () {
  "use strict";
  var M = window.MCMD, esc = M.esc;
  var S = { el: null, token: "", tab: "overview", meta: null, lists: {}, edit: null, dirty: false, lang: "en" };
  var KINDS = { journal: { label: "Journal", one: "entry", sec: "journal" }, project: { label: "Projects", one: "project", sec: "projects" }, milestone: { label: "Roadmap", one: "milestone", sec: "roadmap" }, snippet: { label: "Snippets", one: "snippet", sec: "snippets" }, video: { label: "Videos", one: "video", sec: "videos" } };
  var TAB_KIND = { journal: "journal", videos: "video", projects: "project", roadmap: "milestone", snippets: "snippet" };
  // the Control Center's helpers are top-level declarations in admin.html (not all on window) — use them when present
  /* global toast, ico, confirmBox */
  var note = function (msg, type) { if (typeof toast === "function") toast(msg, type); else alert(msg); };
  var icon = function (n) { try { return typeof ico === "function" ? ico(n) : ""; } catch (e) { return ""; } };
  var ask = function (title, text, okLabel, danger) { return typeof confirmBox === "function" ? confirmBox(title, text, okLabel, danger) : Promise.resolve(confirm(title + "\n\n" + text)); };
  var fmt = function (iso) { if (!iso) return "—"; try { return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return iso; } };
  var tx = function (o) { return (o && (o.en || o.uz)) || ""; };

  async function call(action, body) {
    var r, j = {};
    try { r = await fetch("/api/workspace", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + S.token }, body: JSON.stringify(Object.assign({ action: action }, body || {})) }); }
    catch (e) { throw new Error("Network error — check your connection."); }
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) { var err = new Error(j.error || ("Request failed (" + r.status + ")")); err.status = r.status; throw err; }
    return j;
  }
  async function upload(file) {
    if (file.size > 3 * 1024 * 1024) throw new Error("Images up to 3 MB. Larger files and videos: use the Media library, then paste the link.");
    var dataUrl = await new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = rej; fr.readAsDataURL(file); });
    var r = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + S.token }, body: JSON.stringify({ dataUrl: dataUrl, name: file.name }) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || !j.url) throw new Error(j.error || "Upload failed");
    return j.url;
  }

  /* ---------- styles scoped to this module ---------- */
  function css() {
    if (document.getElementById("mcaCss")) return;
    var s = document.createElement("style"); s.id = "mcaCss";
    s.textContent = ".mca-tabs{display:flex;gap:4px;flex-wrap:wrap;margin:0 0 18px}.mca-tabs button{min-height:36px}.mca-tabs button[aria-selected=true]{background:rgba(var(--gold-rgb),.14);border-color:var(--gold)}" +
      ".mca-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px}.mca-num{font:800 2rem var(--display)}.mca-sub{font-size:.8rem;color:var(--muted)}" +
      ".mca-form{display:grid;gap:14px}.mca-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.mca-3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}" +
      ".mca-form textarea.inp{min-height:110px;font-family:var(--mono);font-size:.85rem;line-height:1.55;resize:vertical}.mca-form textarea.mca-big{min-height:340px}" +
      ".mca-lang{font:700 .68rem var(--mono);color:var(--muted);margin-left:6px}.mca-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:0 0 14px}" +
      ".mca-split{display:grid;grid-template-columns:1fr 1fr;gap:14px}.mca-pv{border:1px solid var(--line);border-radius:12px;padding:14px 16px;max-height:520px;overflow:auto;background:var(--panel-2)}" +
      ".mca-pv .mc-code{margin:12px 0}.mca-pv pre{white-space:pre;overflow-x:auto}.mca-pv h2,.mca-pv h3{margin:16px 0 6px}" +
      ".mca-pick{display:flex;flex-wrap:wrap;gap:6px}.mca-pick label{display:inline-flex;gap:6px;align-items:center;padding:5px 10px;border:1px solid var(--line-2);border-radius:999px;font-size:.8rem;cursor:pointer}" +
      ".mca-img{display:flex;gap:8px;align-items:center}.mca-img .inp{flex:1}.mca-thumb{width:64px;height:40px;object-fit:cover;border-radius:6px;border:1px solid var(--line)}" +
      ".mca-rows .row{gap:10px}.mca-rows .row .grow{flex:1;min-width:0}.mca-rows .row b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      ".mca-hint{font-size:.78rem;color:var(--muted)}.mca-sticky{position:sticky;bottom:0;background:var(--bg);padding:12px 0;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px;z-index:5}" +
      ".tk-kw{color:#ff7b72}.tk-str{color:#a5d6ff}.tk-com{color:#8b949e;font-style:italic}.tk-num{color:#79c0ff}.tk-fn{color:#d2a8ff}.mca-pv .mc-code{background:#0d1117;color:#e6edf3;border-radius:8px}.mca-pv .mc-code pre{padding:10px 12px;margin:0}.mca-pv .mc-code figcaption{display:flex;justify-content:space-between;padding:4px 10px;font:600 .72rem var(--mono);color:#8b949e}" +
      ".mca-2>*,.mca-3>*,.mca-split>*{min-width:0}.mca-hint{overflow-wrap:anywhere}.mca-img{flex-wrap:wrap}.mca-pv{min-width:0}" +
      "@media(max-width:900px){.mca-2,.mca-3,.mca-split{grid-template-columns:1fr}}" +
      // phones: a list row puts the title on its own line and wraps its buttons instead of running off-screen
      "@media(max-width:640px){.mca-rows .row{flex-wrap:wrap}.mca-rows .row .grow{flex-basis:100%}.mca-bar>.btn,.mca-bar>button{flex:0 0 auto}.mca-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}}";
    document.head.appendChild(s);
  }

  /* ---------- shell ---------- */
  var TABS = [["overview", "Overview"], ["journal", "Journal"], ["videos", "Videos"], ["projects", "Projects"], ["roadmap", "Roadmap"], ["snippets", "Snippets"], ["media", "Media"], ["settings", "Settings"]];
  function shell(inner) {
    return '<div class="mca"><div class="mca-bar"><div><h2 style="margin:0">Max’s Code</h2><p class="muted" style="margin:4px 0 0">The founder’s public coding journal at <a href="https://code.uzleeder.uz/" target="_blank" rel="noopener">code.uzleeder.uz</a>. Drafts stay private until you publish.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="https://code.uzleeder.uz/" target="_blank" rel="noopener">' + icon("eye") + "Open public page</a></div>" +
      '<div class="mca-tabs" role="tablist">' + TABS.map(function (x) { return '<button type="button" class="btn btn-ghost btn-sm" role="tab" data-mca-tab="' + x[0] + '" aria-selected="' + (S.tab === x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>" +
      '<div id="mcaBody">' + inner + "</div></div>";
  }
  function paint(inner) { S.el.innerHTML = shell(inner); }
  function busy() { paint('<div class="card"><p class="muted">Loading…</p></div>'); }
  function fail(e) { paint('<div class="alert err">' + icon("alert") + "<div><b>Could not load</b>" + esc(e.message) + "</div></div>"); }

  async function go(tab) {
    if (S.dirty && !(await ask("Discard unsaved changes?", "The item you were editing has unsaved changes.", "Discard", true))) return;
    S.dirty = false; S.edit = null; S.tab = tab; busy();
    try {
      if (!S.meta) S.meta = (await call("mc.meta"));
      if (tab === "overview") return overview();
      if (tab === "media") return media();
      if (tab === "settings") return settings();
      return list(TAB_KIND[tab]);
    } catch (e) { fail(e); }
  }

  /* ---------- overview: real counts and events only ---------- */
  async function overview() {
    var o = (await call("mc.overview")).overview;
    var box = function (label, c, tab, extra) { return '<button type="button" class="card stat" data-mca-tab="' + tab + '" style="text-align:left"><span class="mca-sub">' + esc(label) + '</span><span class="mca-num">' + c.published + '</span><span class="mca-sub">published · ' + c.drafts + " draft" + (c.drafts === 1 ? "" : "s") + (extra || "") + "</span></button>"; };
    var sy = o.sync || {};
    paint('<div class="mca-grid">' + box("Journal entries", o.journal, "journal") + box("Videos", o.videos, "videos", o.videos.unavailable ? " · " + o.videos.unavailable + " unavailable" : "") + box("Projects", o.projects, "projects") +
      box("Roadmap milestones", o.milestones, "roadmap", " · " + o.milestones.completed + " completed") + box("Snippets", o.snippets, "snippets") + "</div>" +
      (o.review.length ? '<div class="alert">' + icon("info") + "<div><b>Milestones that may be ready for review</b>Each has two or more published lessons or videos connected. This is only a suggestion — publishing lessons doesn’t prove mastery, so change a status only when it is true." +
        '<ul style="margin:8px 0 0">' + o.review.map(function (x) { return "<li>" + esc(tx(x.title)) + " — " + esc(S.meta.learnLabels[x.learningStatus] || "") + ", " + x.linked + ' connected · <button type="button" class="btn btn-ghost btn-sm" data-mca-open="milestone:' + x.id + '">Open</button></li>'; }).join("") + "</ul></div></div>" : "") +
      '<div class="card" style="margin-bottom:16px"><h3 style="margin-top:0">YouTube sync</h3>' + (sy.at ? '<p class="muted" style="margin:0">Last run ' + esc(fmt(sy.at)) + " by " + esc(sy.by || "—") + ": " +
        (sy.ok ? "<b>OK</b> — " + sy.found + " in the channel feed, " + sy.added + " new, " + sy.updated + " updated" + (sy.published ? ", " + sy.published + " published automatically" : "") + (sy.unavailable ? ", " + sy.unavailable + " unavailable" : "") : '<b style="color:#ef4444">failed</b> — ' + esc(sy.error)) + "</p>"
        : '<p class="muted" style="margin:0">Never run. Add the channel id in Settings, then use <b>Sync channel now</b> in Videos.' + (S.meta.cronReady ? "" : " The daily automatic sync needs CRON_SECRET on the server (Vercel).") + "</p>") + "</div>" +
      (S.meta.telegramReady ? "" : '<div class="alert">' + icon("info") + "<div><b>Telegram is optional and not active</b>The bot token on the server is missing or invalid, so journal entries cannot be posted to Telegram yet. Everything else works.</div></div>") +
      '<div class="card"><h3 style="margin-top:0">Recent activity</h3>' + (o.activity.length ? '<div class="list">' + o.activity.map(function (a) { return '<div class="row"><span class="grow">' + esc(a.text) + '</span><span class="muted" style="white-space:nowrap">' + esc(fmt(a.at)) + "</span></div>"; }).join("") + "</div>"
        : '<p class="muted">Nothing yet. Create the first journal entry — it stays a draft until you publish it.</p><button type="button" class="btn btn-gold" data-mca-new="journal">' + icon("plus") + "New journal entry</button>") + "</div>");
  }

  /* ---------- list ---------- */
  async function list(kind) {
    var items = (await call("mc.list", { kind: kind })).items;
    S.lists[kind] = items;
    var K = KINDS[kind];
    var rows = items.map(function (r) {
      var live = r.status === "published";
      return '<div class="row"><div class="grow"><b>' + esc(tx(r.title) || "(untitled)") + '</b><span class="mca-sub">' + (r.slug ? "code.uzleeder.uz/" + K.sec + "/" + esc(r.slug) + " · " : "") + "updated " + esc(fmt(r.updatedAt)) +
        (kind === "milestone" ? " · " + esc(S.meta.learnLabels[r.learningStatus] || "") + (r.stage ? " · stage " + r.stage : "") : kind === "project" ? " · " + esc(S.meta.stageLabels[r.stage] || "") : "") +
        (kind === "video" ? " · " + (r.availability === "unavailable" ? '<b style="color:#ef4444">unavailable on YouTube</b>' : "available") + " · " + esc(r.source === "sync" ? "from sync" : "added by link") : "") +
        (r.telegram && r.telegram.status ? " · Telegram: " + esc(r.telegram.status) : "") + "</span></div>" +
        '<span class="pill" style="' + (live ? "background:rgba(34,197,94,.15);color:#22c55e" : "") + '">' + (live ? "Published" : "Draft") + "</span>" +
        '<button type="button" class="btn btn-ghost btn-sm" data-mca-edit="' + r.id + '">Edit</button>' +
        (kind === "video" ? '<button type="button" class="btn btn-ghost btn-sm" data-mca-vcheck="' + r.id + '" title="Ask YouTube whether the video is still public">Check</button><button type="button" class="btn btn-ghost btn-sm" data-mca-vdraft="' + r.id + '" title="Start a journal draft connected to this video">Write article</button>' : "") +
        (kind !== "milestone" ? '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="/maxcode/' + K.sec + "/" + esc(r.slug) + "?preview=" + kind + ":" + r.id + '">Preview</a>' : "") +
        '<button type="button" class="btn btn-ghost btn-sm" data-mca-status="' + r.id + '" data-to="' + (live ? "unpublish" : "publish") + '">' + (live ? "Unpublish" : "Publish") + "</button>" +
        '<button type="button" class="btn btn-ghost btn-sm" data-mca-del="' + r.id + '" aria-label="Delete">' + (icon("trash") || "Delete") + "</button></div>";
    }).join("");
    var top = kind === "video"
      ? '<form class="card mca-form" id="mcaVAdd" style="margin-bottom:14px"><div class="mca-bar" style="margin:0"><b>Add videos</b><button type="button" class="btn btn-ghost btn-sm" data-mca-vsync>' + icon("refresh") + "Sync channel now</button></div>" +
        '<div class="mca-img"><input class="inp" id="mcaVUrl" placeholder="Paste a YouTube link — youtube.com/watch?v=…, youtu.be/…, /shorts/…"/><button type="submit" class="btn btn-gold">Add as draft</button></div>' +
        '<span class="mca-hint">Videos stay on YouTube and are embedded — nothing is re-uploaded. The sync reads the channel’s public feed (no API key, no cost) and never imports private or unlisted videos; with the “review” policy new videos arrive as drafts.</span></form>'
      : "";
    paint(top + '<div class="mca-bar"><p class="muted" style="margin:0">' + items.length + " " + esc(K.one) + (items.length === 1 ? "" : "s") + " · " + items.filter(function (r) { return r.status === "published"; }).length + ' published</p>' + (kind === "video" ? "" : '<button type="button" class="btn btn-gold" data-mca-new="' + kind + '">' + icon("plus") + "New " + esc(K.one) + "</button>") + "</div>" +
      '<div class="card mca-rows">' + (items.length ? '<div class="list">' + rows + "</div>" : '<div class="empty"><b>No ' + esc(K.one) + 's yet</b><span>New items start as private drafts.</span></div>') + "</div>");
  }

  /* ---------- editor ---------- */
  var F = {
    text: function (k, label, v, o) { o = o || {}; return '<label class="lbl">' + esc(label) + (o.req ? " *" : "") + '<input class="inp" data-f="' + k + '" value="' + esc(v || "") + '"' + (o.max ? ' maxlength="' + o.max + '"' : "") + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + "/>" + (o.hint ? '<span class="mca-hint">' + esc(o.hint) + "</span>" : "") + "</label>"; },
    loc: function (k, label, v, o) { o = o || {}; v = v || {}; var area = o.area; return '<div class="mca-2">' + ["en", "uz"].map(function (l) { return '<label class="lbl">' + esc(label) + '<span class="mca-lang">' + l.toUpperCase() + "</span>" + (area ? '<textarea class="inp' + (o.big ? " mca-big" : "") + '" data-f="' + k + "." + l + '"' + (o.max ? ' maxlength="' + o.max + '"' : "") + ">" + esc(v[l] || "") + "</textarea>" : '<input class="inp" data-f="' + k + "." + l + '" value="' + esc(v[l] || "") + '"' + (o.max ? ' maxlength="' + o.max + '"' : "") + "/>") + "</label>"; }).join("") + "</div>"; },
    sel: function (k, label, v, opts) { return '<label class="lbl">' + esc(label) + '<select class="inp" data-f="' + k + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></label>"; },
    img: function (k, label, v) { return '<label class="lbl">' + esc(label) + '<span class="mca-img"><input class="inp" data-f="' + k + '" value="' + esc(v || "") + '" placeholder="https://… or upload"/>' + (v ? '<img class="mca-thumb" src="' + esc(v) + '" alt=""/>' : "") + '<button type="button" class="btn btn-ghost btn-sm" data-mca-up="' + k + '">Upload</button></span></label>'; },
    pick: function (k, label, chosen, items) { chosen = chosen || []; return '<div class="lbl">' + esc(label) + (items.length ? '<div class="mca-pick" data-pick="' + k + '">' + items.map(function (r) { return '<label><input type="checkbox" value="' + r.id + '"' + (chosen.indexOf(r.id) >= 0 ? " checked" : "") + "/>" + esc(tx(r.title)) + (r.status !== "published" ? " (draft)" : "") + "</label>"; }).join("") + "</div>" : '<span class="mca-hint">Nothing to link yet.</span>') + "</div>"; }
  };
  // one picker for every connection (video ↔ lesson ↔ snippet ↔ project ↔ milestone); a link made here shows on both public pages
  var KIND_LABEL = { journal: "Journal", video: "Videos", snippet: "Snippets", project: "Projects", milestone: "Roadmap" };
  async function relPicker(kind, r) {
    var opts = (await call("mc.relOptions")).options.filter(function (o) { return !(o.kind === kind && o.id === r.id); });
    var chosen = (r.rel || []).slice();
    (r.projectIds || []).forEach(function (id) { chosen.push("project:" + id); }); (r.articleIds || []).forEach(function (id) { chosen.push("journal:" + id); });   // older links move into rel on save
    var groups = ["video", "journal", "snippet", "project", "milestone"].map(function (k) { return [k, opts.filter(function (o) { return o.kind === k; })]; }).filter(function (g) { return g[1].length; });
    return '<div class="lbl">Connected content<span class="mca-hint">Link this ' + esc(KINDS[kind].one) + ' to videos, lessons, code, projects and roadmap milestones. Drafts can be linked; visitors only see published items.</span>' +
      (groups.length ? '<input class="inp" id="mcaRelQ" placeholder="Filter…" style="margin:6px 0"/><div id="mcaRel">' + groups.map(function (g) {
        return '<div style="margin:6px 0"><span class="mca-sub">' + esc(KIND_LABEL[g[0]]) + '</span><div class="mca-pick">' + g[1].map(function (o) { var key = o.kind + ":" + o.id;
          return '<label data-q="' + esc(tx(o.title).toLowerCase()) + '"><input type="checkbox" data-rel value="' + esc(key) + '"' + (chosen.indexOf(key) >= 0 ? " checked" : "") + "/>" + esc(tx(o.title) || "(untitled)") + (o.status !== "published" ? " (draft)" : "") + "</label>"; }).join("") + "</div></div>";
      }).join("") + "</div>" : '<span class="mca-hint">Nothing to connect yet.</span>') + "</div>";
  }
  var dl = function (k, label, v, list, ph) { return '<label class="lbl">' + esc(label) + '<input class="inp" data-f="' + k + '" list="mcaDl' + k + '" value="' + esc(v || "") + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + '/><datalist id="mcaDl' + k + '">' + list.map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist></label>"; };
  function tlRow(x) {
    x = x || {}; var tt = x.title || {};
    return '<div class="mca-3" data-tl style="margin:4px 0"><input class="inp" type="date" data-tlk="date" value="' + esc(x.date || "") + '"/><input class="inp" data-tlk="en" placeholder="Step (EN)" value="' + esc(tt.en || "") + '"/><input class="inp" data-tlk="uz" placeholder="Step (UZ)" value="' + esc(tt.uz || "") + '"/>' +
      '<input class="inp" data-tlk="note" placeholder="Note (optional)" value="' + esc((x.note && (x.note.en || x.note.uz)) || "") + '" style="grid-column:1/-1"/></div>';
  }
  async function rel(kind) { if (!S.lists[kind]) S.lists[kind] = (await call("mc.list", { kind: kind })).items; return S.lists[kind]; }
  async function editor(kind, id) {
    busy();
    try {
      var r = id ? (await call("mc.get", { kind: kind, id: id })).item : { title: {}, status: "draft" };
      S.edit = { kind: kind, id: r.id || null, rev: r.rev, status: r.status || "draft", rec: r };
      var m = S.meta, html = '<form class="card mca-form" id="mcaForm" novalidate>';
      html += '<div class="mca-bar"><button type="button" class="btn btn-ghost btn-sm" data-mca-tab="' + Object.keys(TAB_KIND).find(function (t) { return TAB_KIND[t] === kind; }) + '">← Back</button><span class="pill">' + (r.status === "published" ? "Published — saving updates the public page" : "Draft — private") + "</span></div>";
      html += F.loc("title", "Title", r.title, { max: 160 });
      if (kind !== "milestone") html += F.text("slug", "Address (slug)", r.slug, { ph: "made from the English title if empty", hint: "lowercase letters, numbers and dashes · code.uzleeder.uz/" + KINDS[kind].sec + "/…" });
      if (kind === "video") {
        html += '<div class="mca-img" style="align-items:flex-start"><img src="' + esc(r.thumbnail || "") + '" alt="" style="width:200px;max-width:40%;border-radius:8px;border:1px solid var(--line)"/><div class="mca-hint" style="font-size:.85rem">' +
          '<b>YouTube:</b> <a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.url) + "</a><br/>Uploaded " + esc(fmt(r.youtubePublishedAt)) + " · " +
          (r.availability === "unavailable" ? '<b style="color:#ef4444">unavailable (private, deleted or blocked) — hidden from the site</b>' : "available") + " · checked " + esc(fmt(r.checkedAt)) + "<br/>" +
          (r.edited ? "Edited here — the sync no longer changes the title or description." : "The sync keeps the title and description in step with YouTube until you edit them here.") + "</div></div>";
        html += F.loc("description", "Description", r.description, { area: true, max: 5000 });
        html += '<div class="mca-3">' + dl("category", "Category", r.category, m.categories) + F.sel("learningStage", "Level", r.learningStage || "", [["", "—"]].concat(m.levels.map(function (l) { return [l, l.charAt(0).toUpperCase() + l.slice(1)]; }))) +
          F.text("duration", "Duration", r.duration, { ph: "12:34", hint: "optional, as shown on YouTube" }) + "</div>";
        html += F.text("tags", "Tags (topics)", (r.tags || []).join(", "), { ph: "python, loops" }) + F.text("seoDescription", "SEO description", r.seoDescription, { max: 170 });
        html += await relPicker(kind, r);
      }
      if (kind === "journal") {
        html += F.loc("summary", "Summary", r.summary, { area: true, max: 400 });
        html += '<div class="mca-3">' + dl("category", "Category", r.category, m.categories, "e.g. Python Journey") + F.sel("programmingLanguage", "Programming language", r.programmingLanguage || "", [["", "—"]].concat(m.languages.map(function (l) { return [l, M.LABEL[M.langOf(l)] || l]; }))) +
          F.sel("learningStage", "Learning stage", r.learningStage || "", [["", "—"]].concat(m.levels.map(function (l) { return [l, l.charAt(0).toUpperCase() + l.slice(1)]; }))) + "</div>";
        html += F.text("tags", "Tags (topics)", (r.tags || []).join(", "), { ph: "comma separated — each tag becomes a topic page" });
        html += '<div class="mca-2">' + F.img("coverImage", "Cover image", r.coverImage) + F.text("video", "Video", r.video, { ph: "YouTube / Vimeo link or an uploaded .mp4", hint: "Upload large videos in Media library, then paste the link here." }) + "</div>";
        html += contentBlock(r.content, true);
        html += await relPicker(kind, r);
        html += '<div class="mca-2">' + F.text("seoTitle", "SEO title", r.seoTitle, { max: 70, hint: "optional · ≤ 70 characters" }) + F.text("seoDescription", "SEO description", r.seoDescription, { max: 170, hint: "optional · ≤ 170 characters" }) + "</div>";
      }
      if (kind === "project") {
        html += F.loc("description", "Short description", r.description, { area: true, max: 400 });
        html += '<div class="mca-3">' + F.sel("stage", "Status", r.stage || "idea", m.stages.map(function (s) { return [s, m.stageLabels[s]]; })) + F.text("technologyStack", "Technology stack", (r.technologyStack || []).join(", "), { ph: "Python, Flask, SQLite" }) +
          '<label class="lbl">Featured<span class="mca-hint"><input type="checkbox" data-f="featured"' + (r.featured ? " checked" : "") + "/> show on the Max’s Code home page</span></label></div>";
        html += '<div class="mca-2">' + F.text("githubUrl", "GitHub repository", r.githubUrl, { ph: "https://github.com/…", hint: "shown only when filled in" }) + F.text("demoUrl", "Live demo", r.demoUrl, { ph: "https://…", hint: "shown only when filled in" }) + "</div>";
        html += F.img("thumbnail", "Project image", r.thumbnail);
        html += F.text("gallery", "Screenshots", (r.gallery || []).join(", "), { ph: "image links, comma separated (upload in Media)" });
        html += contentBlock(r.content, false);
        html += '<div class="lbl">Development timeline<span class="mca-hint">Only steps that really happened, each with its date (first prototype, new feature, testing, release…). Shown on the project page, oldest first.</span><div id="mcaTl">' +
          (r.timeline || []).concat([{}]).map(tlRow).join("") + '</div><button type="button" class="btn btn-ghost btn-sm" data-mca-addtl>+ Add step</button></div>';
        html += await relPicker(kind, r);
        html += F.text("seoDescription", "SEO description", r.seoDescription, { max: 170 });
      }
      if (kind === "milestone") {
        html += F.loc("description", "Description", r.description, { area: true, max: 1500 });
        html += '<div class="mca-3">' + F.sel("learningStatus", "Learning status", r.learningStatus || "not_started", m.learn.map(function (s) { return [s, m.learnLabels[s]]; })) +
          '<label class="lbl">Category<input class="inp" data-f="category" list="mcaTopics" value="' + esc(r.category || "") + '"/><datalist id="mcaTopics">' + m.topics.map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist></label>" +
          F.text("order", "Order", String(r.order || 0), { hint: "lower numbers first" }) + "</div>";
        html += F.sel("stage", "Roadmap stage", String(r.stage || 0), [["0", "— not assigned"]].concat(m.roadmapStages.map(function (g) { return [String(g.id), g.id + " · " + g.en]; })));
        html += '<div class="mca-2"><label class="lbl">Start date<input class="inp" type="date" data-f="startDate" value="' + esc(r.startDate || "") + '"/></label><label class="lbl">Completion date<input class="inp" type="date" data-f="completionDate" value="' + esc(r.completionDate || "") + '"/><span class="mca-hint">kept only when the status is Completed — dates are never invented</span></label></div>';
        html += await relPicker(kind, r);
        html += '<div class="lbl">Resources<div id="mcaRes">' + (r.resources || []).concat([{}, {}]).slice(0, 12).map(resRow).join("") + '</div><button type="button" class="btn btn-ghost btn-sm" data-mca-addres>+ Add resource</button></div>';
      }
      if (kind === "snippet") {
        html += '<div class="mca-2">' + F.sel("language", "Language", r.language || "python", m.languages.map(function (l) { return [l, M.LABEL[M.langOf(l)] || l]; })) + F.text("category", "Category", r.category, { ph: "e.g. Files" }) + "</div>";
        html += '<div class="mca-split"><label class="lbl">Code *<textarea class="inp mca-big" data-f="code" spellcheck="false">' + esc(r.code || "") + '</textarea></label><div class="lbl">Preview<div class="mca-pv" id="mcaCodePv"></div></div></div>';
        html += F.loc("explanation", "Explanation (Markdown)", r.explanation, { area: true, max: 6000 });
        html += '<div class="mca-3"><label class="lbl">Tested<span class="mca-hint"><input type="checkbox" data-f="tested"' + (r.tested ? " checked" : "") + '/> I ran this exact code and it works</span></label>' +
          F.text("testedNote", "Tested with", r.testedNote, { ph: "e.g. Python 3.12", max: 120 }) + F.text("repoUrl", "Source on GitHub", r.repoUrl, { ph: "https://github.com/…" }) + "</div>";
        html += F.text("tags", "Tags (topics)", (r.tags || []).join(", ")) + await relPicker(kind, r);
      }
      html += '<div class="mca-sticky"><button type="submit" class="btn btn-gold">' + icon("check") + "Save</button>" +
        (S.edit.id ? '<button type="button" class="btn btn-ghost" data-mca-status="' + S.edit.id + '" data-to="' + (r.status === "published" ? "unpublish" : "publish") + '">' + (r.status === "published" ? "Unpublish" : "Save & publish") + "</button>" +
          (kind !== "milestone" && r.slug ? '<a class="btn btn-ghost" target="_blank" rel="noopener" href="/maxcode/' + KINDS[kind].sec + "/" + esc(r.slug) + "?preview=" + kind + ":" + r.id + '">Preview on site</a>' : "") : '<span class="mca-hint" style="align-self:center">Saved items start as private drafts.</span>') + "</div>";
      html += "</form>";
      if (kind === "journal" && S.edit.id) html += telegramCard(r);
      paint(html);
      bindEditor();
    } catch (e) { fail(e); }
  }
  function contentBlock(v, template) {
    v = v || {};
    return '<div class="lbl">Content (Markdown)<div class="seg" role="group" aria-label="Content language" style="margin:6px 0">' + ["en", "uz"].map(function (l) { return '<button type="button" class="btn btn-sm' + (S.lang === l ? " btn-gold" : " btn-ghost") + '" data-mca-lang="' + l + '">' + l.toUpperCase() + "</button>"; }).join("") +
      (template ? '<button type="button" class="btn btn-ghost btn-sm" data-mca-tpl="article">Insert article template</button><button type="button" class="btn btn-ghost btn-sm" data-mca-tpl="video">Insert video-lesson template</button>' : "") + "</div>" +
      '<div class="mca-split">' + ["en", "uz"].map(function (l) { return '<textarea class="inp mca-big" data-f="content.' + l + '" data-cl="' + l + '"' + (S.lang === l ? "" : " hidden") + ' spellcheck="true" placeholder="## What I Learned …  ```python … ```">' + esc(v[l] || "") + "</textarea>"; }).join("") +
      '<div class="mca-pv" id="mcaPv" aria-label="Preview"></div></div><span class="mca-hint">## heading · **bold** · *italic* · `code` · ```python fenced code``` · [link](https://…) · ![image](https://…) · - list · &gt; quote. Each language is written separately — nothing is translated automatically.</span></div>';
  }
  function resRow(x) { x = x || {}; return '<div class="mca-2" style="margin:4px 0"><input class="inp" data-res="label" placeholder="Label" value="' + esc(x.label || "") + '"/><input class="inp" data-res="url" placeholder="https://…" value="' + esc(x.url || "") + '"/></div>'; }
  function telegramCard(r) {
    var tgs = r.telegram || {};
    return '<div class="card" style="margin-top:16px"><h3 style="margin-top:0">Telegram (optional)</h3>' +
      (!S.meta.telegramReady ? '<p class="muted">Not active: the bot token on the server is missing or invalid. Nothing can be sent until it is configured.</p>' :
        r.status !== "published" ? '<p class="muted">Publish the entry on the website first.</p>' :
        '<p class="muted">Status: <b>' + esc(tgs.status || "not posted") + "</b>" + (tgs.at ? " · " + esc(fmt(tgs.at)) : "") + (tgs.error ? " · " + esc(tgs.error) : "") + "</p>" +
        '<label class="lbl">Telegram summary<textarea class="inp" id="mcaTgText" maxlength="3500">' + esc(tx(r.title) + "\n\n" + tx(r.summary)) + '</textarea><span class="mca-hint">The link to the entry is added automatically.</span></label>' +
        (tgs.status === "sent" ? '<label class="mca-hint"><input type="checkbox" id="mcaTgResend"/> Post again (it was already posted)</label>' : "") +
        '<label class="mca-hint"><input type="checkbox" id="mcaTgOk"/> I confirm posting this to the Telegram channel</label><p><button type="button" class="btn btn-ghost" data-mca-tg>Post to Telegram</button></p>') + "</div>";
  }
  function collect() {
    var f = document.getElementById("mcaForm"), out = {};
    f.querySelectorAll("[data-f]").forEach(function (el) {
      var k = el.dataset.f, v = el.type === "checkbox" ? el.checked : el.value;
      if (k.indexOf(".") > 0) { var p = k.split("."); out[p[0]] = out[p[0]] || {}; out[p[0]][p[1]] = v; } else out[k] = v;
    });
    f.querySelectorAll("[data-pick]").forEach(function (box) { out[box.dataset.pick] = Array.prototype.map.call(box.querySelectorAll("input:checked"), function (c) { return c.value; }); });
    if (S.edit.kind === "milestone") out.resources = Array.prototype.map.call(document.querySelectorAll("#mcaRes .mca-2"), function (row) { return { label: row.querySelector('[data-res="label"]').value, url: row.querySelector('[data-res="url"]').value }; }).filter(function (x) { return x.label || x.url; });
    if (S.edit.kind === "project") {
      out.gallery = String(out.gallery || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      out.timeline = Array.prototype.map.call(document.querySelectorAll("#mcaTl [data-tl]"), function (row) { var g = function (k) { return row.querySelector('[data-tlk="' + k + '"]').value; }; return { date: g("date"), title: { en: g("en"), uz: g("uz") }, note: { en: g("note") } }; })
        .filter(function (x) { return x.date || x.title.en || x.title.uz; });
    }
    var rb = document.getElementById("mcaRel");
    if (rb) { out.rel = Array.prototype.map.call(rb.querySelectorAll("[data-rel]:checked"), function (c) { return c.value; }); out.projectIds = []; out.articleIds = []; }
    return out;
  }
  function preview() {
    var pv = document.getElementById("mcaPv"), ta = document.querySelector('[data-cl="' + S.lang + '"]');
    if (pv && ta) pv.innerHTML = ta.value.trim() ? M.render(ta.value, { shift: 0 }).html : '<p class="muted">Preview appears here.</p>';
    var cp = document.getElementById("mcaCodePv"), code = document.querySelector('[data-f="code"]'), lang = document.querySelector('[data-f="language"]');
    if (cp && code) cp.innerHTML = code.value ? M.codeBlock(code.value, lang && lang.value) : '<p class="muted">Code preview appears here.</p>';
  }
  async function save(thenPublish) {
    var body = Object.assign(collect(), { kind: S.edit.kind });
    if (S.edit.id) { body.id = S.edit.id; body.rev = S.edit.rev; }
    var r = (await call("mc.save", body)).item;
    S.dirty = false; S.lists[S.edit.kind] = null;
    if (thenPublish) r = (await call("mc.publish", { kind: S.edit.kind, id: r.id })).item;
    note(thenPublish ? "Published" : (r.status === "published" ? "Saved — the public page is updated" : "Draft saved"), "ok");
    return editor(S.edit.kind, r.id);
  }
  function bindEditor() {
    var f = document.getElementById("mcaForm");
    f.addEventListener("input", function () { S.dirty = true; preview(); });
    f.addEventListener("change", function () { S.dirty = true; preview(); });
    f.addEventListener("submit", function (e) { e.preventDefault(); save(false).catch(function (er) { note(er.message, "err"); }); });
    preview();
  }

  /* ---------- media: images through /api/upload; large files through the Control Center's Media library ---------- */
  function media() {
    paint('<div class="card"><h3 style="margin-top:0">Upload an image</h3><p class="muted">PNG, JPG, WebP, GIF, AVIF or SVG up to 3 MB. The link can be used as a cover, project image, screenshot or inside Markdown: <code>![alt](link)</code>.</p>' +
      '<p><label class="btn btn-gold" style="cursor:pointer">' + icon("upload") + 'Choose image<input type="file" accept="image/*" id="mcaMedia" hidden/></label></p><div id="mcaMediaOut"></div>' +
      '<hr style="border:0;border-top:1px solid var(--line);margin:18px 0"/><p class="muted">Videos and larger files: use the Control Center <a href="#/media">Media library</a> (uploads straight to storage), then paste the file link into the entry’s Video field. YouTube or Vimeo links work without uploading.</p></div>');
  }

  /* ---------- settings ---------- */
  async function settings() {
    var s = (await call("mc.settings")).settings;
    var hl = (s.highlights || []).concat([{}, {}, {}]).slice(0, 6), links = (s.links || []).concat([{}, {}, {}]).slice(0, 10);
    paint('<form class="card mca-form" id="mcaSet" novalidate><h3 style="margin:0">Settings</h3>' +
      F.loc("description", "Max’s Code description (home + About, Markdown)", s.description, { area: true, max: 600 }) +
      '<div class="lbl">Home page highlights<span class="mca-hint">up to 6 short lines, e.g. “Learning Python every day”. Leave empty to hide.</span>' + hl.map(function (h, i) { return '<div class="mca-2" style="margin:4px 0"><input class="inp" data-hl="' + i + '" data-l="en" placeholder="EN" value="' + esc(h.en || "") + '"/><input class="inp" data-hl="' + i + '" data-l="uz" placeholder="UZ" value="' + esc(h.uz || "") + '"/></div>'; }).join("") + "</div>" +
      '<div class="lbl">Developer links (GitHub, YouTube, LinkedIn…)<span class="mca-hint">https links only; shown under “Follow the Journey”.</span>' + links.map(function (l, i) { return '<div class="mca-2" style="margin:4px 0"><input class="inp" data-ln="' + i + '" data-k="label" placeholder="Label" value="' + esc(l.label || "") + '"/><input class="inp" data-ln="' + i + '" data-k="url" placeholder="https://…" value="' + esc(l.url || "") + '"/></div>'; }).join("") + "</div>" +
      '<div class="mca-2"><label class="lbl">Public Telegram channel link<input class="inp" id="mcaTgCh" placeholder="https://t.me/…" value="' + esc(s.telegramChannel || "") + '"/><span class="mca-hint">shown as “Follow on Telegram”</span></label>' +
      '<label class="lbl">Telegram chat for posting<input class="inp" id="mcaTgId" placeholder="@channel or -100…" value="' + esc(s.telegramChatId || "") + '"/><span class="mca-hint">private — used only when you post an entry; the bot must be an admin there</span></label></div>' +
      '<div class="mca-2"><label class="lbl">YouTube channel id<input class="inp" id="mcaYtId" placeholder="UC…" value="' + esc(s.youtubeChannelId || "") + '"/><span class="mca-hint">YouTube Studio → Settings → Channel → Advanced settings. Used only to read the channel’s public feed.</span></label>' +
      '<label class="lbl">Public channel link<input class="inp" id="mcaYtUrl" placeholder="https://www.youtube.com/@…" value="' + esc(s.youtubeChannelUrl || "") + '"/><span class="mca-hint">shown as “Subscribe on YouTube”</span></label></div>' +
      '<div class="mca-2"><label class="lbl">New videos from the sync<select class="inp" id="mcaYtPol"><option value="review"' + (s.videoPolicy !== "auto" ? " selected" : "") + '>Arrive as drafts — I review and publish (recommended)</option><option value="auto"' + (s.videoPolicy === "auto" ? " selected" : "") + '>Publish public videos automatically</option></select></label>' +
      '<label class="lbl">Language of the video titles<select class="inp" id="mcaYtLang"><option value="uz"' + (s.videoLanguage !== "en" ? " selected" : "") + '>Uzbek</option><option value="en"' + (s.videoLanguage === "en" ? " selected" : "") + '>English</option></select><span class="mca-hint">where the synced title and description are stored</span></label></div>' +
      '<div class="mca-2"><label class="lbl">Default SEO title<input class="inp" id="mcaSeoT" maxlength="70" value="' + esc(s.seoTitle || "") + '"/></label><label class="lbl">Default SEO description<input class="inp" id="mcaSeoD" maxlength="170" value="' + esc(s.seoDescription || "") + '"/></label></div>' +
      '<p><button type="submit" class="btn btn-gold">' + icon("check") + "Save settings</button></p></form>");
    document.getElementById("mcaSet").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target, desc = {}, hls = {}, lns = {};
      f.querySelectorAll('[data-f^="description."]').forEach(function (el) { desc[el.dataset.f.split(".")[1]] = el.value; });
      f.querySelectorAll("[data-hl]").forEach(function (el) { (hls[el.dataset.hl] = hls[el.dataset.hl] || {})[el.dataset.l] = el.value; });
      f.querySelectorAll("[data-ln]").forEach(function (el) { (lns[el.dataset.ln] = lns[el.dataset.ln] || {})[el.dataset.k] = el.value; });
      call("mc.saveSettings", { description: desc, highlights: Object.values(hls), links: Object.values(lns), telegramChannel: f.querySelector("#mcaTgCh").value, telegramChatId: f.querySelector("#mcaTgId").value, seoTitle: f.querySelector("#mcaSeoT").value, seoDescription: f.querySelector("#mcaSeoD").value,
        youtubeChannelId: f.querySelector("#mcaYtId").value.trim(), youtubeChannelUrl: f.querySelector("#mcaYtUrl").value.trim(), videoPolicy: f.querySelector("#mcaYtPol").value, videoLanguage: f.querySelector("#mcaYtLang").value })
        .then(function () { note("Settings saved", "ok"); settings(); }).catch(function (er) { note(er.message, "err"); });
    });
  }

  /* ---------- one delegated click handler ---------- */
  function onClick(e) {
    var b = e.target.closest("[data-mca-tab],[data-mca-new],[data-mca-edit],[data-mca-status],[data-mca-del],[data-mca-up],[data-mca-lang],[data-mca-tpl],[data-mca-addres],[data-mca-tg],[data-mca-vsync],[data-mca-vcheck],[data-mca-vdraft],[data-mca-open],[data-mca-addtl]");
    if (!b || !S.el.contains(b)) return;
    var kind = S.edit ? S.edit.kind : TAB_KIND[S.tab];
    if (b.dataset.mcaTab) return go(b.dataset.mcaTab);
    if (b.dataset.mcaNew) { var k = b.dataset.mcaNew; S.tab = Object.keys(TAB_KIND).find(function (t) { return TAB_KIND[t] === k; }); return editor(k, null); }
    if (b.dataset.mcaEdit) return editor(kind, b.dataset.mcaEdit);
    if (b.dataset.mcaStatus) {
      var id = b.dataset.mcaStatus, to = b.dataset.to;
      var run = to === "publish" && S.edit && S.edit.id === id ? save(true) : call("mc." + to, { kind: kind, id: id }).then(function () { note(to === "publish" ? "Published" : "Unpublished — now a private draft", "ok"); S.lists[kind] = null; return S.edit ? editor(kind, id) : list(kind); });
      return run.catch(function (er) { note(er.message, "err"); });
    }
    if (b.dataset.mcaDel) {
      var rec = (S.lists[kind] || []).find(function (r) { return r.id === b.dataset.mcaDel; });
      return ask("Delete “" + tx(rec && rec.title) + "”?", "This permanently removes it from Max’s Code" + (rec && rec.status === "published" ? " and from the public site" : "") + ". It cannot be undone.", "Delete", true).then(function (ok) {
        if (!ok) return; return call("mc.delete", { kind: kind, id: b.dataset.mcaDel, confirm: "DELETE" }).then(function () { note("Deleted", "ok"); list(kind); });
      }).catch(function (er) { note(er.message, "err"); });
    }
    if (b.dataset.mcaUp) {
      var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
      inp.onchange = function () { var file = inp.files[0]; if (!file) return; b.disabled = true; b.textContent = "Uploading…"; upload(file).then(function (u) { var t = document.querySelector('[data-f="' + b.dataset.mcaUp + '"]'); t.value = u; S.dirty = true; note("Uploaded", "ok"); }).catch(function (er) { note(er.message, "err"); }).finally(function () { b.disabled = false; b.textContent = "Upload"; }); };
      return inp.click();
    }
    if (b.dataset.mcaLang) { S.lang = b.dataset.mcaLang; document.querySelectorAll("[data-cl]").forEach(function (t) { t.hidden = t.dataset.cl !== S.lang; }); document.querySelectorAll("[data-mca-lang]").forEach(function (x) { x.className = "btn btn-sm " + (x.dataset.mcaLang === S.lang ? "btn-gold" : "btn-ghost"); }); return preview(); }
    if (b.hasAttribute("data-mca-tpl")) {
      var ta = document.querySelector('[data-cl="' + S.lang + '"]');
      ta.value = (ta.value ? ta.value.replace(/\s+$/, "") + "\n\n" : "") + (b.dataset.mcaTpl === "video" ? S.meta.videoTemplate : S.meta.template).map(function (h) { return "## " + h + "\n\n"; }).join("");
      S.dirty = true; return preview();
    }
    if (b.hasAttribute("data-mca-addres")) { document.getElementById("mcaRes").insertAdjacentHTML("beforeend", resRow()); return; }
    if (b.hasAttribute("data-mca-addtl")) { document.getElementById("mcaTl").insertAdjacentHTML("beforeend", tlRow()); return; }
    if (b.dataset.mcaOpen) { var o = b.dataset.mcaOpen.split(":"); S.tab = Object.keys(TAB_KIND).find(function (x) { return TAB_KIND[x] === o[0]; }); return editor(o[0], o[1]); }
    if (b.hasAttribute("data-mca-vsync")) {
      b.disabled = true; b.textContent = "Syncing…";
      return call("mc.videoSync").then(function (j) { var l = j.log; note("YouTube sync: " + l.found + " in the feed, " + l.added + " new, " + l.updated + " updated" + (l.published ? ", " + l.published + " published" : ""), "ok"); S.lists.video = null; list("video"); })
        .catch(function (er) { note(er.message, "err"); b.disabled = false; b.textContent = "Sync channel now"; });
    }
    if (b.dataset.mcaVcheck) {
      return call("mc.videoCheck", { id: b.dataset.mcaVcheck }).then(function (j) { note(j.item.availability === "available" ? "Available on YouTube" : "Unavailable on YouTube — hidden from the site", j.item.availability === "available" ? "ok" : "err"); list("video"); })
        .catch(function (er) { note(er.message, "err"); });
    }
    if (b.dataset.mcaVdraft) {
      return call("mc.videoDraft", { id: b.dataset.mcaVdraft }).then(function (j) { note("Journal draft created — headings only; write the lesson in your own words.", "ok"); S.lists.journal = null; S.tab = "journal"; editor("journal", j.item.id); })
        .catch(function (er) { note(er.message, "err"); });
    }
    if (b.hasAttribute("data-mca-tg")) {
      if (!document.getElementById("mcaTgOk").checked) return note("Tick the confirmation first.", "err");
      var resend = document.getElementById("mcaTgResend");
      b.disabled = true; b.textContent = "Posting…";
      return call("mc.telegram", { id: S.edit.id, text: document.getElementById("mcaTgText").value, confirm: true, resend: !!(resend && resend.checked) })
        .then(function (j) { note(j.item.telegram.status === "sent" ? "Posted to Telegram" : "Telegram did not confirm: " + (j.item.telegram.error || "unknown error"), j.item.telegram.status === "sent" ? "ok" : "err"); editor("journal", S.edit.id); })
        .catch(function (er) { note(er.message, "err"); b.disabled = false; b.textContent = "Post to Telegram"; });
    }
  }
  function onChange(e) {
    if (e.target.id !== "mcaMedia") return;
    var file = e.target.files[0]; if (!file) return;
    var out = document.getElementById("mcaMediaOut"); out.innerHTML = '<p class="muted">Uploading…</p>';
    upload(file).then(function (u) { out.innerHTML = '<div class="alert">' + icon("check") + '<div><b>Uploaded</b><input class="inp" readonly value="' + esc(u) + '" onclick="this.select()"/><img src="' + esc(u) + '" alt="" style="max-width:240px;margin-top:8px;border-radius:8px"/></div></div>'; })
      .catch(function (er) { out.innerHTML = '<div class="alert err">' + icon("alert") + "<div><b>Upload failed</b>" + esc(er.message) + "</div></div>"; });
  }

  function onSubmit(e) {
    if (e.target.id !== "mcaVAdd") return;
    e.preventDefault();
    var inp = document.getElementById("mcaVUrl"), btn = e.target.querySelector("[type=submit]");
    btn.disabled = true;
    call("mc.videoAdd", { url: inp.value }).then(function (j) { note("Video added as a draft", "ok"); S.lists.video = null; S.tab = "videos"; editor("video", j.item.id); })
      .catch(function (er) { note(er.message, "err"); btn.disabled = false; });
  }
  function onInput(e) {
    if (e.target.id !== "mcaRelQ") return;
    var q = e.target.value.toLowerCase().trim();
    document.querySelectorAll("#mcaRel label[data-q]").forEach(function (l) { l.hidden = !!q && l.dataset.q.indexOf(q) < 0 && !l.querySelector("input").checked; });
  }

  window.MaxCodeAdmin = {
    mount: function (el, opts) {
      css();
      S.el = el; S.token = (opts && opts.token) || ""; S.dirty = false;
      if (!el.__mcaBound) { el.addEventListener("click", onClick); el.addEventListener("change", onChange); el.addEventListener("submit", onSubmit); el.addEventListener("input", onInput); el.__mcaBound = true; }   // #view is reused by other pages: bind once
      return go(S.tab || "overview");
    },
    isDirty: function () { return S.dirty; }
  };
})();
