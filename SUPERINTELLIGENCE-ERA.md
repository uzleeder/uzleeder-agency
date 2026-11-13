# UzLeeder — The Superintelligence Era · Max's Code 2.0

Internal record of the 2026-11 transformation: audit, decisions, what shipped, and what still needs approval.
This file is not deployed (`.vercelignore`; `build/netlify-dist.cjs` skips `*.md`).

## 1. Audit (before)

| Area | Found |
|---|---|
| Stack | Static multi-page site, vanilla JS, no framework. `index.html` + generated `en/uz/ru/fa/ar.html`; copy in `build/i18n-*.js` → `script.js` |
| API | `api/*.js` (Vercel functions, also wrapped for Netlify). Vercel Hobby limit: **12 functions** — no new function was added |
| Storage | Blob store (`api/_lib/store.js`): Vercel Blob or Netlify Blobs. Max's Code records in `ws/mc*/` |
| Auth | Control Center token (`api/_lib/auth.js`); `mc.*` actions are owner-only (not in any other role's scope) |
| CMS overrides | Live `/api/content` had **no** text overrides — build changes reach production unchanged |
| Terminology | `build/build-i18n.js` renamed "AI" → "AGI" in 21 copy keys, so current services read "AGI systems", "AGI Workflow Orchestration", etc. `/agi` page used AGI as the brand name |
| Max's Code | v1 at `/maxcode`: journal, projects, roadmap, snippets, about; admin in Control Center |

## 2. Terminology migration

| Category | Decision |
|---|---|
| A — visionary branding ("AGI · UzLeeder", "AGI-first brand", hero eyebrow, intro "AGI //") | Rewritten around Superintelligence (SI) |
| Current services and tools labelled AGI ("AGI systems", "AGI processing", "How I build with AGI") | Back to **AI** — that is what they are. The V5 renaming in `build-i18n.js` is retired |
| B — technical discussion | AGI kept where it means artificial general intelligence (`/vision`, roadmap stage 5) |
| C — quotes/citations | None found |
| D — URLs and product names | `/agi` → **301** → `/vision` (Vercel, Netlify, local dev); old page kept in `archive/agi-v5.html`. Workspace title "AGI / UzLeeder Workspace" → "UzLeeder Workspace" (display text only) |

The site never claims UzLeeder built AGI or ASI or runs a superintelligent system; `/vision` says so explicitly.

## 3. What shipped

### UzLeeder site
- **Hero:** "UzLeeder / The Superintelligence Era", "Beyond AI. Toward Superintelligence.", supporting copy, CTAs **Explore Our Solutions** (#services), **Discover Our Vision** (/vision) and **Explore Max's Code**. The real project showcase (MarketHub video) stays as the hero visual.
- **New homepage sections:**
  - **Vision (`#vision`):** AI today → AGI as a research concept → SI as the long-term vision, with a responsible-development note.
  - **Founder's Journey (`#maxcode`):** links to Max's Code, the journal and the roadmap.
- **Footer:** motto "Engineering Intelligence. Building Tomorrow." and a Vision link. A footer overflow at 1180–1460px was fixed.
- **`/vision`:** Present · Evolution (AI/AGI/ASI) · Opportunity · Responsible Development · Direction · Learning Journey.
  - Available in 5 languages, with WebPage and Breadcrumb JSON-LD.
  - Listed in `sitemap.xml` (together with `/partners/policy`).
- **Copy:** all new strings exist in EN/UZ/RU/FA/AR. UZ/RU/FA/AR are drafts for native review, like the rest of V5.

### Max's Code 2.0
- **Home:**
  - Headline: "Learning Today. Engineering Tomorrow."
  - Status panel: currently learning · latest entry · active projects · recently completed. Every line comes from published records; empty lines show "—".
  - Latest videos and a 5-stage roadmap summary.
- **Videos (`/maxcode/videos[/slug]`):**
  - The YouTube channel syncs through the public RSS feed, and pasted links are checked through oEmbed. No API key, no quota, no cost; videos are embedded (youtube-nocookie), never re-hosted.
  - **Duplicates:** blocked by a create-only record id derived from the YouTube id, so even two syncs running at once can't duplicate a video.
  - **Private, unlisted and removed videos:**
    - The feed only lists public uploads.
    - Pasted private or deleted links are refused.
    - A video that becomes unavailable is hidden from the site (not deleted) and can't be published.
    - It comes back when YouTube shows it again.
  - **Publishing policy:** with **review** (the default), new videos arrive as drafts; with **auto**, new public videos are published as they are found.
  - **Editing:** once a title or description is edited in the admin, the sync no longer overwrites it.
  - **Sync log:** every run's result is recorded (`ws/config/maxcode-sync.json`), and failures are reported, never shown as success.
  - **Schedule:** daily Vercel Cron (`vercel.json → crons`, `/api/content?mcsync=1`), which needs **CRON_SECRET** (constant-time check; the endpoint is closed without it). Manual sync is in the admin.
- **"Write article" from a video:** creates a journal draft with the lesson headings and the video link only. No AI writing; Max writes and checks the text.
- **Connected content:** one picker links video ↔ lesson ↔ snippet ↔ project ↔ milestone.
  - Shown on both public pages, published items only; draft ids never leave the server.
  - Older `projectIds` / `articleIds` links still work and move into the new links on the next save.
- **Topics (`/maxcode/topics[/tag]`):**
  - Tags become topic pages.
  - The index has search across lessons, videos, code and projects, filterable by type, language and level.
  - Empty topics are `noindex`.
- **Roadmap:** five suggested stages (Programming Foundations → Future Intelligence Exploration), with real counts per stage. Statuses are only ever set by hand.
- **Review suggestions (admin):** an unfinished milestone with 2+ published lessons or videos is suggested for review. Nothing changes automatically.
- **Projects:** lifecycle Concept → Experiment → Prototype → In Development → Testing → Released → Maintenance → Archived, plus a dated development timeline (only recorded steps).
- **Snippets:** "Tested by the author" flag (only when ticked) with a note, and a GitHub source link.
- **Journal:**
  - 12 suggested categories (research notes are labelled as learning notes).
  - Article and video-lesson templates.
  - Level and language filters.
  - "More on this topic" and previous/next entry links.
- **SEO:**
  - VideoObject JSON-LD and a canonical URL per video.
  - The sitemap includes videos and topics.
  - New default title: "Max's Code — Building the Future, One Line at a Time."

## 4. Data model changes (no migration needed)

| Store path | Change |
|---|---|
| `ws/mcvideos/yt-<hex>.json` | **New.** `youtubeId`, `url`, `title{uz,en}`, `description`, `thumbnail`, `youtubePublishedAt`, `availability`, `checkedAt`, `source`, `edited`, `category`, `tags`, `learningStage`, `duration`, `rel[]`, plus the usual status fields |
| All Max's Code records | **New** optional `rel: ["kind:id", …]` |
| Milestones | **New** `stage` (0–5) |
| Projects | **New** `timeline[]`; stages `testing` and `maintenance` added (old values unchanged) |
| Snippets | **New** `tested`, `testedNote`, `repoUrl` |
| `ws/config/maxcode.json` | Adds `youtubeChannelId`, `youtubeChannelUrl`, `videoPolicy`, `videoLanguage` |
| `ws/config/maxcode-sync.json` | **New** sync log |

Older records read exactly as before. Nothing is rewritten until it is edited.

## 5. Tests

`npm test`: 8 suites pass. `server/test-maxcode.cjs` grew from 48 to 82 checks; the new ones cover:
- YouTube sync, duplicates and racing syncs;
- private and removed videos;
- edit protection;
- both publishing policies;
- two-way connections;
- topics noindex;
- VideoObject;
- cron auth;
- role limits.

The browser was checked locally:
- homepage desktop, light theme and mobile;
- `/vision` in EN/UZ/AR (RTL) and the `/agi` redirect;
- the Max's Code home, the videos admin with a real public video, two-way connections, topics, and the roadmap on mobile.

All showed no horizontal overflow.

## 6. Needs approval or configuration

1. **Deploy:** nothing is deployed or committed.
2. **CRON_SECRET (Vercel env):** a random value, at least 16 characters, for the daily sync. Manual sync works without it.
3. **YouTube channel id (`UC…`) and channel link:** to be entered in Control Center → Max's Code → Settings.
4. **Telegram:** still inactive (the bot token on the server is invalid).
5. **Native review** of the UZ/RU/FA/AR drafts.
6. **`<title>` of the homepage:** "Max — Prompt Engineer & AI-Assisted Developer | UzLeeder" was kept on purpose (search ranking). Changing it is a separate decision.

## 7. Not done (deliberately)

- **AI-assisted article drafting from transcripts:** it would need a paid model API and a budget, so it was not added without approval. "Write article" gives headings only.
- **Article revision history:** not stored beyond `rev` / `updatedAt` / `updatedBy`.
- **AI learning assistant:** future feature only.
- **Analytics dashboard for YouTube metrics:** not added. Nothing reports engagement figures that the site doesn't actually have.

## 8. Rollback

- Every change is in git (working tree, not committed yet).
- `/agi` can be restored by moving `archive/agi-v5.html` back and removing the two redirects.
- Videos and other new fields are additive. Removing them is not required to roll back the code: older code ignores them.
