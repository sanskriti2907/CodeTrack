# CodeTrack session log

Append a dated entry after each meaningful development session. Preserve prior entries. Include the goal, completed work, files changed, checks and results, decision IDs, issues and one exact next step.

## 2026-12-13 · Establish the documentation baseline

**Goal.** Establish the owner handover required by §§18–19 and determine what can actually run in this workspace.

**Completed.** Read the full requirements and inspected the root including hidden files. The starting inventory contained only CodeTrack_Requirements.md and an empty AGENTS.md. Established a requirement checklist, recorded the product directions already present in the specification, and documented how future sessions start and finish.

| File | Change |
| --- | --- |
| [BUILD_STATUS.md](BUILD_STATUS.md) | Created the owner summary, feature checklist, acceptance checks, release gates and process statuses. |
| [DECISIONS.md](DECISIONS.md) | Created the chronological register with provenance, open choices and supersession instructions. |
| [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) | Created the guide to intended architecture, local setup availability, catalogue maintenance and handover. |
| SESSION_LOG.md | Created this first evidenced session entry. |
| [AGENTS.md](AGENTS.md) | Added a persistent pointer to the mandatory start and finish workflow. |

**Decisions recorded.** D-001 through D-010 capture existing specification directions on scope, privacy, catalogue, attempts, mastery, revision, notes and help, daily activity, expected stack, and delivery. D-011 records the owner’s explicit documentation instruction. The recording date does not establish when earlier product choices were originally made. No implementation proposal awaits owner approval.

**Checks and results.**

- The PowerShell hidden-file inventory and file search found the two original files. Git status and log both reported that this directory is not a Git repository. No commit history was available to reconstruct.
- Compared the tracker with §§1–19, including all thirteen §5 feature groups, §13 acceptance cases, §14 release gates, and the separate handover obligations. Checked the overview against the absence of manifests, entry points, configuration, seed data and test commands.
- The PowerShell documentation check passed for the six-file inventory, all 24 relative links, 303 unique tracker entries, all 45 §13 acceptance checks, all 15 §14 release gates, 11 ordered decision records with required fields, and the dated handover fields. These counts describe documentation coverage.
- No application tests ran. The workspace has no implementation, fixtures, test runner or test suite.

**Issues and unfinished work.** All product features, application setup and acceptance checks await implementation. Suggested libraries, scoring defaults, seed format and scheduler have no recorded implementation selection. The future-session workflow has only its first baseline entry.

**Exact next step.** Start §12 Phase 1 with a minimal React client, Express API and MongoDB connection. Add a credential-free environment example, document the real install/start commands, and run a smoke check that reaches the database through the API from the client.

## 2026-12-13 · Build and verify the local application

**Goal.** Implement the first-release learning loop and verify it against the acceptance criteria. The starting Git commit was `f74a0cf`. It contained the requirements and handover documents.

**Completed.** Built account registration, login, logout and private data isolation. Added a curated and repeatably importable 32-question catalogue, topic and pattern browsing, ranked collections, resumable timers, historical attempts with assistance and corrections, personal intuition notes, provisional mastery, weakness feedback, adaptive reviews, Medium brush-up, daily goals, streaks, and a dashboard. Added host-only catalogue and account maintenance. Confirmed the React → Express → SQLite path. Implemented the MongoDB adapter and its opt-in integration test.

| Files created or updated | Responsibility |
| --- | --- |
| package.json, package-lock.json, .gitignore, .env.example | Dependencies, commands, generated-file exclusions and local configuration. |
| public/index.html, client/main.jsx, client/practice.jsx, client/Pager.jsx, client/api.js, client/style.css | Student UI, routing, practice, private notes, browser API access and responsive layout. |
| server/start.js, server/app.js, server/auth.js, server/input.js, server/store.js | Startup, API, identity, validation, MongoDB and local SQLite persistence. |
| server/catalogue.js, server/import.js, data/questions.json | Validated atomic import, source attribution, rankings and retirement. |
| server/learning.js, data/settings.json, server/remove-account.js | Mastery, scheduling, activity rules, configurable defaults and account removal. |
| tests/api.test.js, tests/learning.test.js, tests/browser.test.js | HTTP, persistence, domain and browser regression checks. |
| BUILD_STATUS.md, DECISIONS.md, PROJECT_OVERVIEW.md, SESSION_LOG.md | Requirement state and evidence, implementation choices, run guide and handover. |

**Decisions.** D-012 through D-018 cover storage, authentication, imports, timing and notes, adaptive revision, mastery and local activity. D-012 supersedes D-009. Its predecessor and original rationale remain in the register.

**Checks and actual results.**

- Clean `npm ci --offline` from the lockfile succeeded in a fresh directory using the local package cache. The React production asset build passed.
- Final `npm test` with the isolated Windows Chrome test setting ran 10 tests. **9 passed, 0 failed, 1 skipped.** The skip was the MongoDB integration suite. A connection probe returned `ECONNREFUSED 127.0.0.1:27017`. Docker had no available daemon.
- HTTP integration covered two accounts, ownership, revoked sessions, repeat imports, malformed records, 10/30/100 boundaries, history pagination, five-field notes and version conflicts, multiple timer pauses, preserved reattempts, corrections, review actions, goal changes and removal of one account without affecting the other. SQLite retained the catalogue after close and reopen.
- Chrome exercised registration, the empty dashboard, offline catalogue failure and retry, timed practice, reload while paused, a non-blocking stuck prompt, voluntary note reveal, revision, sign-out, keyboard focus, and overflow checks at 1280 and 390 pixels. Tests used temporary databases and browser profiles.
- Domain checks covered mastery components, provisional thresholds, assistance, adaptive intervals, repeated failures, brush-up scarcity and variety, queue priority, postponed and already-reviewed items, streaks, local dates and DST. An initial scarcity fixture had two eligible records across weak topics. Corrected the fixture to exercise a single eligible record and reran it successfully.
- Checked the shipped question metadata against public LeetCode problem pages. Source links are retained with each record. Ran the import command twice against a separate file-backed database. Both runs reported 32 questions.
- Started the application locally. The root page, JS, CSS and database health endpoint returned HTTP 200. An anonymous request for the current user returned HTTP 401. A synthetic 10,000-attempt summary took approximately 2.18 s before and 0.14 s after removing a quadratic mistake scan. These are local measurements.

**Limitations.** No live MongoDB, HTTPS deployment, external security audit or student usability study was available. The bundled topic lists vary in size. Some topics cannot produce a non-provisional score from the initial catalogue. Git staging failed because the workspace denied creation of `.git/index.lock`. Changes are saved in the working tree. Nothing was pushed.

**Exact next step.** Run the existing MongoDB HTTP suite with `TEST_MONGODB_URI` set on a disposable MongoDB service, then smoke-test the browser practice flow with the application pointed at that service. See [the setup guide](PROJECT_OVERVIEW.md).

## 2026-12-13 ? Verify live MongoDB integration

Ran npm test with TEST_MONGODB_URI targeting 127.0.0.1:27017 and the isolated Chrome test setting. The build succeeded. All 10 tests passed, with zero failures or skips. The MongoDB HTTP learning-loop test created and dropped its own temporary database. The browser test used SQLite. Updated BUILD_STATUS.md, PROJECT_OVERVIEW.md and this log. No new decisions. Next step is a browser smoke test with the running application configured for MongoDB.
