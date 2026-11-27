# MAX'S CODE — learning headquarters

**From Learning to Engineering.** Private app at **uzleeder.uz/maxcode/app** (locally: `npm run dev` → http://localhost:8080/maxcode/app). Sign in with the UzLeeder admin password. The public coding journal at `/maxcode` is separate and unchanged.

## How it is built

| Part | File | Notes |
|---|---|---|
| Page | `maxcode-app.html` | `noindex`; rewritten from `/maxcode/app` in `vercel.json` and `server/local-dev.cjs` |
| Design system | `maxcode-app.css` | dark-first, light theme toggle, responsive, print styles |
| App core | `maxcode-app.js` | state, API, router (hash), forms, code editor, Python runner, metrics, study timer |
| Views | `maxcode-app-views.js` | the 13 sections + detail pages |
| Python | `maxcode-py-worker.js` | Pyodide (real CPython in WebAssembly) in a Web Worker — runs only in the browser, 8 s limit, fresh namespace per run |
| Data API | `api/_lib/learn.js` | `ln.*` actions in `/api/workspace` (owner only); validation for every field |
| Starting curriculum | `api/_lib/learn-seed.js` | 4 courses, 13 chapters with Uzbek + English study notes (A–G), 12 roadmap stages, 6 projects, 36 words, 22 snippets, 11 exercises, Course 1 revision check |
| Tests | `server/test-learn.cjs` | part of `npm test` |

Data is stored in Supabase Storage as one JSON document per record type (`ln/<type>.json`) with a revision number, so two tabs can never silently overwrite each other. No new serverless function was added (the Vercel plan allows 12 and all are in use).

## Rules the app follows

- Statistics are computed only from saved records. Nothing is marked completed automatically.
- DataCamp progress (e.g. Course 1: 77%, 100/200) is typed in on the course page and kept separate from MAX'S CODE progress.
- No DataCamp lesson titles, video links or transcripts are invented — lessons are added by Max.
- Project solutions are not given; tasks and checklists start unchecked.
- Code never runs on the server.

## Data model

courses · chapters · lessons (video URL, transcript, 9-step workflow, notes, study note A–G) · exercises (starter, input, expected output, tests, hints) · submissions · journal (8 journals) · snippets · vocab · projects (tasks, milestones, testing, checklist, code, repo, reflection) · assessments (7 question types) · attempts · sessions (study time) · resources · stages · settings (weekly plan, targets, reminders, timer).

## Import / export

Settings → JSON backup and restore (merge or replace, validated) · Journals → Markdown export/import · Vocabulary → CSV export/import · Snippets → Markdown export · Projects → Markdown export · Analytics → progress CSV · Lessons → .txt transcript import.
