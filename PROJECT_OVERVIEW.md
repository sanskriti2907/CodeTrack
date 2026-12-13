# CodeTrack project overview

CodeTrack is a private DSA practice and revision application. Each student has a dashboard, question bank, timed and untimed attempts, five-field intuition notes, topic and pattern progress, adaptive review queues, goals and streaks.

**Current state · 2026-12-13** — The Retrospace interface runs locally. HTTP integration passed on both databases. The regular Chrome suite uses SQLite. A separate run exercised the same interface against a disposable MongoDB database. Font downloads and public deployment remain unverified. See [build status](BUILD_STATUS.md), [decisions](DECISIONS.md) and [session history](SESSION_LOG.md).

## Run locally

Use Node.js 22.13 or newer and npm. The verified machine ran Node 24.5. From the repository root run:

```sh
npm ci
npm start
```

Open **http://127.0.0.1:3000** and create an account. The server imports the curated seed on first launch. With no database variables set, it persists to `.local/codetrack.sqlite`. Restarting preserves the catalogue and private data. Stop the server with Ctrl+C.

| Command | Purpose |
| --- | --- |
| `npm run build` | Bundle the React client and CSS into `public/`. |
| `npm start` | Build, load optional `.env`, open the database and serve both the API and client. |
| `npm test` | Build and run domain, HTTP, persistence and available browser/database integration checks. Read the skip count. |
| `npm run import` | Validate and import the repository seed into the selected database. |
| `npm run import -- path/to/questions.json` | Apply a reviewed catalogue update. |
| `GET /api/health` | Check that the running service can reach its selected database. |

### Configuration and MongoDB

Copy [the environment example](.env.example) to `.env` to override defaults. No secret is required for local SQLite. Keep real connection credentials in the environment. Choose **one** database setting.

| Variable | Meaning |
| --- | --- |
| `MONGODB_URI` | MongoDB connection URI with the intended database name. Start a reachable MongoDB instance before starting CodeTrack. When this variable is set, a connection failure stops startup. |
| `SQLITE_PATH` | Optional override for the local SQLite file. |
| `HOST`, `PORT` | Default listener is `127.0.0.1` on port `3000`. |
| `NODE_ENV`, `PUBLIC_ORIGIN` | For a hosted instance, set `NODE_ENV=production` and the exact HTTPS origin. Serve the frontend and API at that origin behind a TLS reverse proxy. Production session cookies require HTTPS. |
| `CHROME_PATH` | Optional Chrome/Chromium binary for the browser test. It detects common installation paths. |
| `TEST_MONGODB_URI` | Environment variable for `npm test`. Use a test server where the runner may create and drop a generated `codetrack_test_…` database. |

To exercise the MongoDB path locally in PowerShell, start MongoDB and run the following in the project folder with `SQLITE_PATH` unset:

```powershell
$env:MONGODB_URI = 'mongodb://127.0.0.1:27017/codetrack'
$env:TEST_MONGODB_URI = $env:MONGODB_URI
npm test
npm start
```

The browser test uses a temporary profile, an isolated SQLite database and a loopback server. This Windows development sandbox required `$env:CHROME_TEST_CONTAINER = '1'` for the isolated headless test. That option disables Chrome’s inner sandbox for this test process only. Standard desktop runs use Chrome’s defaults.

## Architecture and data

- [The React entry point](client/main.jsx) owns navigation, authentication, catalogue filters, revision and settings. [Overview and Progress](client/Insights.jsx) display recommendations, goals, trends and mastery. [Practice](client/practice.jsx) handles timing, notes, history and corrections. [Profile](client/Profile.jsx) displays personal activity.
- [Shared controls](client/ui.jsx) and [Retrospace styles](client/style.css) are bundled with the client. Express serves the app and API from one origin. For Inter and JetBrains Mono the browser checks installed fonts, then the Fontsource variable font path on jsDelivr. Only font requests have this extra content security policy allowance. If blocked, the system font stacks take over.
- [Server startup](server/start.js) opens storage and initialises an empty catalogue. [The API](server/app.js) validates updates, derives the owner from the authenticated session, and applies version checks. [Authentication](server/auth.js) uses salted scrypt password hashes and expiring, revocable sessions. Only a digest of each opaque session token is stored.
- [The storage module](server/store.js) supports MongoDB through the official Node driver and SQLite through Node’s built-in driver. Users, sessions, attempts, notes and review actions have separate records. Attempts retain their identity on correction and keep the previous result. Reattempts get new IDs. Private notes keep edit history.
- [Learning calculations](server/learning.js) derive personal progress from completed attempts and review actions. Summary caching accounts for record versions, catalogue edits, due times and minute boundaries. Attempt history is paginated in the database. Large installations still need workload-specific measurements.

## Practice and review

The [Retrospace guide](DESIGN.md) describes the shared controls. Use the desktop rail or open **Menu** on smaller screens. Escape closes the menu. Search in the top bar or directly in **Question bank**. Returning from a question restores the filters and list position.

**Overview** prioritises unfinished attempts. Problems solved counts distinct questions with a solved result, even when a review becomes due. **Progress** shows daily accuracy including assisted solves, independent solving and review success. Open a topic or pattern for the underlying evidence and a filtered question list. The client uses recent completions when complete and reads paginated history for larger accounts. Totals are cached in memory.

**Profile** shows private month and year counts of completed, non-abandoned practice and review attempts on their recorded local dates. Select a day for the exact count or navigate with arrow keys. These counts reflect only activity recorded in CodeTrack.

1. Open a question from **Overview**, **Question bank**, or **Revision**. Top 10/30/100 select the available ranked questions within a topic. Open the source problem in a new tab.
2. Choose countdown timing, manual minutes, or an untimed attempt. A timed attempt persists each pause and resume. Reopening an unfinished attempt restores its state. Record the outcome and any help used. **Attempts → Correct** preserves the previous result.
3. Try to recall the approach, then reveal or edit the five private notes. **Progress** shows component scores, weaknesses and next actions. **Settings** controls the local time zone and daily target.
4. Review due items or the Medium brush-up selection. Completing a revision records a new attempt. Skip moves an item one day and postpone moves it two days, without adding successful recall. Local activity days are captured when attempts finish.

The configurable [learning settings](data/settings.json) contain countdown, stuck and time targets, assistance weights, mastery weights, minimum evidence and maximum review interval. Mastery uses the latest result per unique question with a 30-day recency weighting scale. Retention uses reviews at least 24 hours after the preceding attempt. A numerical overall score requires five distinct questions, a non-Easy question, timed evidence and delayed recall. Until then the component evidence remains visible. D-016 explains the revision intervals.

## Catalogue and account maintenance

The [seed](data/questions.json) contains 32 manually curated public LeetCode metadata records with canonical links and local curriculum ranks. It includes no full problem statements. The question bank works from the database after import. Maintainers edit the JSON to add or correct topics, patterns, rank, source or metadata. Check the linked source, permitted use and attribution before adding material. For externally licensed datasets, review their terms first.

Use a stable internal ID and external identity. The [importer](server/catalogue.js) validates the complete merge and rejects duplicate IDs or URLs before atomically replacing the catalogue. To retire an entry set `active` to `false` and import it. Omitted records are preserved. Host-level access to the import command provides the maintenance boundary. Students have no catalogue write endpoint. The catalogue snapshot currently has an 8 MB JSON limit.

For a verified account-removal request, stop all CodeTrack instances using the database. Run `npm run remove-account -- student@example.org student@example.org` against that database, substituting the confirmed normalized email twice. The [maintenance command](server/remove-account.js) removes that account’s sessions, attempts, notes, reviews and identity, preserving other accounts and the shared catalogue. It can be retried after interruption. Backups follow the operator’s separate retention policy.

## Development handover

Follow [AGENTS.md](AGENTS.md) and [requirements §§18–19](CodeTrack_Requirements.md). Check the relevant source before relying on a status claim. After every meaningful session update the tracker, append meaningful decisions and a dated session entry, and revise this guide when architecture, setup or workflows change. Ask **“Give me the CodeTrack project status.”** for stage, verified features, work in progress, remaining work, decisions, problems and the next task.
