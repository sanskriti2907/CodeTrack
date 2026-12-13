# CodeTrack decision register

Read this register in entry order. D-001 through D-010 capture meaningful product and technical directions already present in the [requirements](CodeTrack_Requirements.md). They share the **recorded date 2026-12-13**. Their original decision dates, individual approvers and deliberation are unavailable. Their authority is the owner-supplied requirements baseline. “Accepted” means binding at the level stated, including where the baseline explicitly allows flexibility. D-011 also has a dated owner instruction. No historical implementation decisions were found.

Append future entries with the next unused ID, date, status (Proposed, Accepted, Rejected or Superseded), statement, context, options, choice, reason, consequences, references and approver. Preserve the original rationale when a decision changes. Mark the original Superseded, link its successor, and link back from the new entry. Retain rejected proposals as history.

## D-001 · Product scope and student control

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Requirements baseline (historical approver unidentified).
- **Context** Students need to develop independent reasoning, recall and transferable skill.
- **Options in the source** A solve-count tracker is discussed as insufficient. No historical selection process is recorded.
- **Choice** Deliver a private, multi-user practice and revision loop with open access to topics and questions. Judge execution and social features are outside the required first release.
- **Reason** Counting solves alone would miss assistance, reasoning and retention.
- **Consequences** The first release spans practice, notes, feedback and return visits. Students can disregard recommendations.
- **Related** §§1–4, 14, 16–17

## D-002 · Private student data and server-side ownership

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Requirements baseline (historical approver unidentified).
- **Context** Multiple students share the service and the question catalogue.
- **Options in the source** Frontend-only isolation is explicitly ruled out. The requirements allow secure sessions or tokens.
- **Choice** Associate personal records with the student. Derive identity on the backend and check ownership on protected operations. Protect credentials and question-bank maintenance.
- **Reason** A browser-supplied identity or hidden UI cannot establish ownership.
- **Consequences** Accounts require isolation tests, including direct cross-user requests and access after logout. Session versus token authentication is open.
- **Related** §§3, 5.1, 5.9, 8.2, 9, 13

## D-003 · One maintainable, source-aware question catalogue

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Requirements baseline (historical approver unidentified).
- **Context** A question can appear under several topics, patterns and ranked collections. External data can change.
- **Options in the source** The guide lists curated seeds, licensed data, permitted official feeds and maintainer-created records. No source is selected.
- **Choice** Keep one question record with multiple memberships, real metadata and links. Provide per-topic Top 10/30/100 and all-tagged views. Support repeatable validated import and retain historical attempts after retirement.
- **Reason** A shared catalogue avoids duplication, preserves history and removes a runtime dependency on scraping or undocumented endpoints.
- **Consequences** Sources and usage rights need review. An imported catalogue must work through refresh failures. Seed format and sources remain open.
- **Related** §§5.2–5.4, 9–10, 13–14

## D-004 · Active timing and attempt history

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Requirements baseline (historical approver unidentified).
- **Context** Countdowns, breaks and prior exposure to explanations affect the interpretation of a solve.
- **Options in the source** Persisted start/pause events or another reliable recovery method are allowed. No technical choice is recorded.
- **Choice** Count active solving time after the countdown, excluding every pause. Preserve each reattempt and its outcome, assistance and revision status. Label manual or untimed attempts.
- **Reason** These records distinguish an independent solve from an assisted one and supply evidence for later reviews.
- **Consequences** Refresh recovery, duplicate prevention, corrections and accurate elapsed time need tests. The persistence strategy is open.
- **Related** §§5.2, 5.5–5.6, 10, 13

## D-005 · Explainable mastery and weakness guidance

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Requirements baseline (historical approver unidentified).
- **Context** Sparse evidence, repeated easy questions and isolated failures can give misleading feedback.
- **Options in the source** The guide suggests initial weights and permits a tested equivalent model. No formula selection is recorded.
- **Choice** Use accuracy, time, independence and retention or clear equivalents. Mark low evidence provisional, explain weaknesses, and recommend actions without locking progression.
- **Reason** Students need feedback they can understand and act on while retaining control over practice.
- **Consequences** Topic and pattern feedback needs representative evidence and recalculation as results arrive. Weights, time targets and thresholds remain configurable design choices.
- **Related** §§3, 5.2–5.3, 5.7, 5.11, 13–14

## D-006 · Adaptive revision and brush-up sessions

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Requirements baseline (historical approver unidentified).
- **Context** Different recall outcomes call for different review intervals.
- **Options in the source** A recognised algorithm and a transparent custom model are both allowed. Neither is selected.
- **Choice** Adapt due dates to performance. Offer at least three suitable Medium questions from weak topics when available, varying patterns where possible. Record skip and postpone separately from successful recall.
- **Reason** Strong independent recall and failed recall should lead to different practice schedules.
- **Consequences** Queue selection must handle a small catalogue honestly. The scheduling algorithm and intervals remain open. A fixed schedule is permitted as a fallback.
- **Related** §§5.8, 12–14, 16

## D-007 · Private reasoning notes and optional explanation support

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Requirements baseline (historical approver unidentified).
- **Context** Students need to reconstruct an approach and record when outside help was used.
- **Options in the source** The guide permits different reveal timings and prefers a search link over embedding or copying video. No UI selection is recorded.
- **Choice** Capture five intuition prompts per student and question. Support recall before revealing notes. Offer a non-blocking stuck prompt based on active time with optional YouTube explanation search.
- **Reason** The prompts capture reasoning and mistakes. Recording help gives mastery and revision better evidence.
- **Consequences** Notes need owner-only access. A search result carries no verification claim. Stuck thresholds and precise reveal flow remain open.
- **Related** §§5.9–5.10, 13–14

## D-008 · Daily activity and dashboard guidance

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Requirements baseline (historical approver unidentified).
- **Context** Students need a manageable daily goal and feedback about where to practise next.
- **Options in the source** The guide allows questions, active minutes or review items as targets, and charts or simpler displays.
- **Choice** Use meaningful completed activity and the student’s local date for streaks. Show goal progress, due work, trends, and actionable recommendations.
- **Reason** Opening the app alone gives no evidence of practice.
- **Consequences** Define qualifying activity and handle time-zone changes. Charts are optional if a simpler view communicates the same information.
- **Related** §§5.12–5.13, 6, 10, 13

## D-009 · Expected technical direction

- **Recorded** 2026-12-13 · **Status** Superseded by D-012 on 2026-12-13 · **Authority** Requirements baseline (historical approver unidentified).
- **Context** The specification gives the team a starting stack and leaves implementation choices flexible.
- **Options in the source** MERN is expected. Other components are allowed with justification. No evaluated replacement is documented.
- **Choice** Use MERN as the expected baseline unless a component change has a strong reason. Keep frontend and backend responsibilities clear and business logic separate from route handlers.
- **Reason** The build guide supplies a common direction and allows designs that better meet its outcomes.
- **Consequences** React, Express, Node.js and MongoDB are expectations only in this workspace. No dependency, version, auth mechanism or hosting service has been selected in code.
- **Related** §§8–8.2, 11, 15

## D-010 · Phased delivery and release evidence

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Requirements baseline (historical approver unidentified).
- **Context** A large collection of unfinished screens would leave the core learning loop unusable.
- **Options in the source** The guide recommends a core loop ahead of advanced features and permits reordering phases with dependencies.
- **Choice** Deliver small testable phases, prioritise the complete learning loop, and verify behaviour against acceptance criteria. Agree a revised release plan before deferring mandatory scope.
- **Reason** Behavioural checks and a usable loop are the release criteria.
- **Consequences** The phase order can change with dependencies. Optional enhancements can follow later. No release or scope deferral has been recorded.
- **Related** §§12–16

## D-011 · Mandatory documentation and decision history

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Project owner’s instruction this session and the requirements baseline.
- **Context** The owner needs to understand the actual state and resume work without reading the code.
- **Options in the source** No alternative documentation system or prior deliberation is documented.
- **Choice** Keep four living documents in the root. Track each requirement and actual checks, preserve decisions by supersession, and append a dated handover after each meaningful session.
- **Reason** This gives the owner a verifiable status report, the rationale for changes and an exact next step.
- **Consequences** Maintaining the documents is part of finishing each session. The owner can request a status report using the wording in §18.6.
- **Related** §§15, 18–19, AGENTS.md, BUILD_STATUS.md, SESSION_LOG.md, PROJECT_OVERVIEW.md

## D-012 · Runtime and persistence

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Implementation agent under the owner’s build authorisation and §15.
- **Context** The owner authorised the implementation. The workspace has Node and cached MERN packages. Neither mongod nor a running Docker engine is available.
- **Options considered** Require MongoDB for all runs, or support MongoDB plus an explicit local file-backed mode.
- **Choice** Use React, Express, Node, esbuild and the MongoDB Node driver. Default local development to Node SQLite when no MongoDB URI is configured.
- **Reason** The same UI and service logic can exercise durable storage here. Selecting MongoDB must surface connection failure.
- **Consequences** Two storage adapters need integration coverage. SQLite and Chrome passed. A MongoDB-backed run remains pending. This supersedes D-009’s expectation-only stack entry.
- **Related** §§8, 10–13 and 18, package.json, server/store.js, server/start.js

## D-013 · Credentials and sessions

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Implementation agent under the owner’s build authorisation and §15.
- **Context** Private data and logout require a verified identity on each protected request.
- **Options considered** Signed tokens or opaque server-side sessions. Catalogue writes through a web role or a privileged host command.
- **Choice** Hash passwords with a random salt and scrypt. Store digests of random seven-day session tokens. Use HttpOnly, SameSite cookies and secure cookies in production. Keep maintenance on the host.
- **Reason** Sessions support immediate revocation and avoid handing browser code a bearer credential. Host maintenance avoids granting catalogue administrators note access through the app.
- **Consequences** Same-origin hosting is required. Authentication throttling is per process. Account removal is a confirmed, retryable, offline maintenance command.
- **Related** §§5.1, 8.2, 9, server/auth.js, server/app.js, server/remove-account.js

## D-014 · Catalogue identity, import and collections

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Implementation agent under the owner’s build authorisation and §15.
- **Context** Questions recur across curricula and import failures must preserve student history.
- **Options considered** Mutable per-question import operations or an atomic catalogue snapshot. Explicit collection lists or topic-relative ranked slices.
- **Choice** Validate and atomically merge curated JSON metadata by stable ID. Slice ranked, active topic questions into Top 10/30/100 before applying further filters. Retire via a flag.
- **Reason** This gives repeatable updates and ranked views with one canonical record per question.
- **Consequences** The seed has 32 verified entries. Some topic lists are shorter than the requested ranking cutoff. The snapshot cap is 8 MB. Larger banks may warrant indexed question documents.
- **Related** §§5.2–5.4, 10, 13, data/questions.json, server/catalogue.js

## D-015 · Timing, attempts and notes

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Implementation agent under the owner’s build authorisation and §15.
- **Context** Refreshes, double submits and competing edits must preserve each student’s evidence.
- **Options considered** Client elapsed counters or persisted server timestamps. Overwrite on correction or keep the previous value.
- **Choice** Use server timestamps, a future countdown boundary, accumulated active milliseconds and versioned writes. Use a request UUID for each new attempt. Preserve previous outcomes and notes on edits.
- **Reason** The server can reconstruct elapsed time across reloads and reject stale writes. Retries of a completed attempt leave one historical record.
- **Consequences** Timed sessions depend on server time. Offline mutations require retry. Manual and untimed records stay separately labelled. Notes remain hidden until revealed.
- **Related** §§5.5–5.6, 5.9–5.10, server/app.js, client/practice.jsx

## D-016 · Performance-based review intervals

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Implementation agent under the owner’s build authorisation and §15.
- **Context** The learning loop needs a predictable, explainable schedule and honest handling of a small catalogue.
- **Options considered** Use an external scheduling library or a transparent custom interval rule.
- **Choice** After strong independent recall set the interval to at least 3 days or ceil(previous × 2.2). Small hints or slow solves use at least 1 day or ceil(previous × 1.2). Failure, abandonment or heavier help resets to 1 day. Cap intervals at the configured maximum (90 days initially).
- **Reason** Different recall outcomes produce explainable dates that can be tested with known inputs.
- **Consequences** A skip shifts the due date by one day and a postponement by two. Both preserve the interval. Brush-up selects up to three distinct suitable Medium questions, prioritising pattern variety and excluding items reviewed that local day.
- **Related** §§5.8, 13, server/learning.js, data/settings.json

## D-017 · Mastery and weakness evidence

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Implementation agent under the owner’s build authorisation and §15.
- **Context** Repeated easy solves and assisted work can distort an overall score.
- **Options considered** Compute raw averages over all attempts, or use unique-question evidence plus separate delayed reviews.
- **Choice** Use the requirements’ 40/20/25/15 component weights. Apply recency weighting and use each question’s latest attempt for accuracy, time and independence. Retention uses delayed review outcomes. Require five unique questions, non-Easy practice and evidence for every component.
- **Reason** This keeps component feedback visible without asserting confident mastery on weak evidence.
- **Consequences** Small topics may remain provisional until the catalogue grows. Repeated failures, slow solves, help and recurring mistakes trigger explanations. Recommendations never restrict access.
- **Related** §§5.7, 5.11, 13, server/learning.js, data/settings.json

## D-018 · Meaningful activity and derived progress

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Implementation agent under the owner’s build authorisation and §15.
- **Context** Daily goals need local boundaries and corrections must be reflected in derived analytics.
- **Options considered** Reassign past activity on time-zone changes or capture the student’s local date when an attempt finishes. Persist rollups or derive them from versioned records.
- **Choice** Capture the completion-day locally, store timestamps as UTC instants, and count finished non-abandoned attempts. Derive goals, streaks and progress from that history. Cache summaries against version changes and time boundaries.
- **Reason** Historical practice days remain stable after travel, and corrections flow through without separately repairing stored totals.
- **Consequences** Today’s goal may count attempts, review completions or whole active minutes. Summary requests still read the owner’s source records. A bounded cache avoids repeating the full calculation on unchanged reads.
- **Related** §§5.12–5.13, 10, server/learning.js, server/app.js

## D-019 · The Practice Studio

- **Recorded** 2026-12-13 · **Status** Superseded for visual styling by [D-021](#d-021--retrospace). The Practice Studio remains the organising idea. · **Authority** Project owner.
- **Context** CodeTrack serves structured DSA learning and interview preparation equally. The owner requested a new aesthetic and a personal month/year submission tracker.
- **Options considered** The Practice Studio, The Study Notebook and The Training Desk were offered as organizing ideas. The owner selected The Practice Studio and supplied the visual direction.
- **Choice** Use a retrospace, cyberpunk-terminal interface with gentle green hover illumination, animated dropdowns and subtle CRT scanlines.
- **Reason** The owner identified the studio as a fit for how students use CodeTrack.
- **Consequences** The redesign needs to preserve long-form reading, keyboard use and legible state changes. The profile calendar must reflect genuine personal activity. The detailed interaction brief awaits confirmation.
- **Related** PRODUCT.md, client/main.jsx, client/practice.jsx, client/style.css, §§5–6.

## D-020 · Profile submission counts and dashboard priority

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Project owner approved the shaped brief.
- **Context** Students need both a recoverable current task and a personal view of practice frequency.
- **Options considered** Count all started attempts, successful solves only, or completed non-abandoned attempts.
- **Choice and reason** Use the existing daily activity totals so both solved and unsuccessful completed attempts count, including reviews. Dates use the student’s recorded local day. Give unfinished attempts priority on Overview.
- **Consequences** A calendar cell describes CodeTrack activity. It makes no claim about submissions on external judges. Edits to outcomes flow through existing analytics.
- **Related** D-018, D-019, client/Profile.jsx, client/main.jsx, DESIGN.md.

## D-021 · Retrospace

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Project owner’s final UI brief and delegated design judgement.
- **Context** [D-019](#d-019--the-practice-studio) established the studio. Overlapping stylesheets, repeated controls and dense lists made the reading order inconsistent.
- **Options considered** Keep extending the terminal overrides or bring all routes under one stylesheet and shared components.
- **Choice** Use the specified Retrospace palette, Inter for reading and JetBrains Mono for technical information. Use a collapsible rail, a compact menu on small screens and a static horizon on authentication and the next action. Keep topic and pattern exploration in Progress and the journal in Practice.
- **Reason** One set of controls serves both study and interview preparation. Quiet reading surfaces keep the timer and primary action easy to find.
- **Consequences** This replaces the earlier scanline treatment. Existing routes, attempt semantics and the calendar rules in D-020 remain. Short transitions respect reduced motion.
- **Related** DESIGN.md, client/style.css, client/ui.jsx, client/main.jsx, §§5–6.

## D-022 · Distinct solves and daily accuracy

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Implementation agent under §15 and the owner’s UI brief.
- **Context** A solved question can be due for review. A question can also belong to several topics.
- **Options considered** Count current status flags, sum topic totals, extend the summary API or derive the measures from existing completion records.
- **Choice** Count each question with a recorded solved outcome once. Daily accuracy divides solved attempts, including assisted solves, by completed non-abandoned attempts on their recorded local day. Keep independent solving and review success separate.
- **Reason** A due review cannot erase a solve, and repeated solves cannot inflate the distinct count. This uses existing API contracts.
- **Consequences** For a full five-item recent list the browser reads history in pages of 20 and caches the totals in memory. Corrections invalidate the result. Long histories can require many requests. Measure that cost before considering an API change.
- **Related** D-018, D-020, client/Insights.jsx, tests/browser.test.js, §5.13.

## D-023 · Font delivery

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Implementation agent under §15.
- **Context** The requested fonts were absent from the repository and the test machine.
- **Options considered** System fonts alone, bundled font files or local lookup followed by a font CDN and system fallbacks.
- **Choice** Prefer locally installed fonts, then request Fontsource variable Latin WOFF2 files from jsDelivr. Permit that path for fonts in the content security policy. Keep script and connection policies unchanged.
- **Reason** This supports the requested typefaces without a build dependency. Text remains readable if the download fails.
- **Consequences** On a cache miss the browser may contact a third party that receives network metadata. The app sends no practice data in those URLs. Offline rendering uses available local fonts. The preferred downloads still need verification in a connected browser.
- **Related** client/style.css, server/app.js, PROJECT_OVERVIEW.md.

## Owner approval and open choices

No decision blocks local development. A public host, domain, operating cost and backup retention policy remain open. No remote push or public deployment was requested. The MongoDB integration run requires a reachable test service.
