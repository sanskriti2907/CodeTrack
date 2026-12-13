# CodeTrack build status

**Last updated** 2026-12-13 · **Stage** Locally runnable application · **Active phase** §12 Phase 8 verification and release hardening.

| Owner summary | Current state |
| --- | --- |
| Current task | Applied [Retrospace](DESIGN.md) to sign-in, registration and all eight signed-in routes. Decisions D-021 through D-023 cover styling, analytics and fonts. |
| Working and verified | Production build and all 10 tests passed, including SQLite and MongoDB HTTP integration and Chrome on SQLite. A separate Chrome run passed on disposable MongoDB. Checks include timer recovery, notes, review, goals, filters, history corrections, distinct solves and daily rates. |
| Main blockers | This workspace cannot reach the font CDN. Fallback rendering passed. Screen-reader usability and deployment remain unverified. Large histories require multiple page requests for the new measures. |
| Next recommended task | Verify both requested fonts in a connected browser and check keyboard and screen-reader use on the practice controls, expanded progress details and yearly calendar. |

## Reading the checklist

Each entry retains its requirement ID. **Tested** means the checks under that heading passed for the stated local scope. **Implemented** means the code or workflow exists and the specific outcome lacks direct verification. **In progress** identifies a remaining part of a broader release deliverable. HTTP integration covers SQLite and MongoDB. Browser coverage uses SQLite. Hosted behaviour remains unverified. See [the recorded test results](SESSION_LOG.md), [setup and operating limits](PROJECT_OVERVIEW.md) and [decision history](DECISIONS.md).

| Evidence | Relevant files and actual result |
| --- | --- |
| HTTP | [HTTP tests](tests/api.test.js), [API](server/app.js), [auth](server/auth.js), [storage](server/store.js). SQLite integration and persistence passed. Live MongoDB integration passed. |
| Browser | [Chrome test](tests/browser.test.js), [shell](client/main.jsx), [controls](client/ui.jsx), [overview and progress](client/Insights.jsx), [practice](client/practice.jsx), [calendar](client/Profile.jsx), [styles](client/style.css). Desktop learning flow, offline retry, keyboard focus, reduced motion and layout checks at 820, 390 and 320px passed. |
| Learning | [Domain tests](tests/learning.test.js), [learning rules](server/learning.js), [defaults](data/settings.json). Known inputs for scores, scarcity, recall intervals, streaks and active time passed. |
| Catalogue | [Seed](data/questions.json), [importer](server/catalogue.js), [import command](server/import.js). Checked official source metadata, repeatability, rollback on invalid input, retirement and rank cutoffs. 32 shipped records; 110 synthetic records appear only inside an isolated test. |
| Operations | [Startup](server/start.js), [environment example](.env.example), [account removal](server/remove-account.js), [guide](PROJECT_OVERVIEW.md). Clean install, production asset build, local startup, database health and account-removal checks passed. |

### §1 · Product vision

Evidence for this section: Learning, Browser, HTTP.

Related decisions: D-001.

- [ ] 1/1 · **Implemented** · Learn topics and patterns along a structured path.
- [x] 1/2 · **Tested** · Practise at a suitable level.
- [x] 1/3 · **Tested** · Distinguish independent and assisted solves.
- [x] 1/4 · **Tested** · Record solution intuition.
- [x] 1/5 · **Tested** · Find weak topics and patterns.
- [x] 1/6 · **Tested** · Revise at adaptive intervals.
- [x] 1/7 · **Tested** · Measure progress while allowing free choice of learning activities.

### §2 · Product goals

Evidence for this section: Browser, Learning, HTTP, Catalogue.

Related decisions: D-001.

- [x] 2/1 · **Tested** · Show each student their progress.
- [x] 2/2 · **Tested** · Surface topic and pattern weaknesses.
- [x] 2/3 · **Tested** · Support deliberate practice.
- [x] 2/4 · **Tested** · Use performance to select review work.
- [x] 2/5 · **Tested** · Record and revisit personal reasoning.
- [x] 2/6 · **Tested** · Support independent student accounts.
- [x] 2/7 · **Tested** · Maintain a reliable, source-aware question bank.
- [ ] 2/8 · **Implemented** · Keep daily use simple.

### §3 · Scope boundaries

Evidence for this section: HTTP, Learning, Catalogue.

D-001, D-002, D-003 and D-005 record the following boundaries. Local behaviour is covered by the §5 and §13 checks.

- [x] 3/1 · **Tested** · First release can direct students to the source platform without executing submissions.
- [x] 3/2 · **Tested** · Deliver the catalogue independently of scraping or undocumented APIs.
- [x] 3/3 · **Tested** · Withhold confident mastery on a tiny sample.
- [x] 3/4 · **Tested** · Keep mastery advisory and all topics accessible.
- [x] 3/5 · **Tested** · Isolate private notes, attempts and progress.
- [x] 3/6 · **Tested** · Social feeds, public leaderboards and direct messaging are optional for the first release. Checked §3 against §16. No delivery work is required for these exclusions.

### §4.1 · Users

Evidence for this section: Browser, Catalogue.

Related decisions: D-001–D-003.

- [x] 4.1/1 · **Tested** · Support the student journey from sign-in and learning-path selection through recommendations.
- [ ] 4.1/2 · **Implemented** · Support protected catalogue maintenance (add, edit, import, retire, manage tags and check links and collections) without requiring access to private notes.

### §4.2 · Main student journey

Evidence for this section: Browser, HTTP, Learning.

Related decisions: D-001.

- [x] 4.2/1 · **Tested** · Register or sign in.
- [x] 4.2/2 · **Tested** · See the goal, due revisions, streak and suggested next action on the dashboard.
- [x] 4.2/3 · **Tested** · Open a topic.
- [x] 4.2/4 · **Tested** · Choose a question from a ranked or full list.
- [x] 4.2/5 · **Tested** · Open the original problem on its source platform.
- [x] 4.2/6 · **Tested** · Start an attempt after a countdown.
- [x] 4.2/7 · **Tested** · Pause and resume practice.
- [x] 4.2/8 · **Tested** · Record the result and help used.
- [x] 4.2/9 · **Tested** · Add or update personal intuition.
- [x] 4.2/10 · **Tested** · Update progress and schedule the next review.
- [x] 4.2/11 · **Tested** · Show the next useful action while allowing any topic or question.

### §5.1 · Accounts and isolation

Evidence for this section: HTTP, Browser, Operations.

Related decisions: D-002.

- [x] 5.1/1 · **Tested** · Register, sign in and sign out.
- [x] 5.1/2 · **Tested** · Keep attempts, notes, goals, streaks, progress and schedules private.
- [x] 5.1/3 · **Tested** · Associate each personal record with its owner.
- [x] 5.1/4 · **Tested** · Verify authentication on protected routes.
- [x] 5.1/5 · **Tested** · Enforce ownership on the server for reads and writes, including changed request IDs.
- [x] 5.1/6 · **Tested** · Secure credential storage and hash passwords with a suitable library.
- [x] 5.1/7 · **Tested** · Validate auth input, handle errors and rate-limit auth endpoints.
- [ ] 5.1/8 · **Implemented** · Protect catalogue maintainer operations where needed.
- [x] 5.1/9 · **Tested** · Verify concurrent use by two accounts, isolated records, rejected cross-account requests and revoked access after logout.

### §5.2 · Topic progress

Evidence for this section: Learning, Catalogue, Browser.

Related decisions: D-003–D-005.

- [ ] 5.2/1 · **Implemented** · Browse topics and edit the taxonomy without code changes.
- [x] 5.2/2 · **Tested** · Show available, attempted, solved, independent and assisted counts.
- [ ] 5.2/3 · **Implemented** · Show active solving time, mastery, weak patterns or mistakes, due reviews, last practice and the next action.
- [x] 5.2/4 · **Tested** · Exclude solves preceded by an editorial or full solution from independent counts.

### §5.3 · Patterns

Evidence for this section: Learning, Catalogue, HTTP.

Related decisions: D-003, D-005.

- [x] 5.3/1 · **Tested** · Attach multiple topics and patterns to a single question.
- [x] 5.3/2 · **Tested** · Track performance for every relevant topic and pattern.
- [ ] 5.3/3 · **Implemented** · Identify repeated failure, slow active time and frequent hints by pattern.
- [x] 5.3/4 · **Tested** · Browse by pattern without duplicating question records.

### §5.4 · Question catalogue

Evidence for this section: Catalogue, HTTP, Browser.

Related decisions: D-003.

- [x] 5.4/1 · **Tested** · Provide each topic’s Top 10 curated view.
- [x] 5.4/2 · **Tested** · Provide each topic’s Top 30 curated view.
- [x] 5.4/3 · **Tested** · Provide each topic’s Top 100 curated view.
- [x] 5.4/4 · **Tested** · Provide the full tagged list. Collection rankings are independent of difficulty.
- [x] 5.4/5 · **Tested** · Keep one canonical question across multiple tags and collections.
- [x] 5.4/6 · **Tested** · Show title, difficulty, tags, source and working problem link.
- [x] 5.4/7 · **Tested** · Show each student’s not-started, attempted, solved or needs-revision status.
- [ ] 5.4/8 · **Implemented** · Filter by difficulty, pattern, student status and collection.
- [x] 5.4/9 · **Tested** · Separate shared metadata from private attempts.
- [x] 5.4/10 · **Tested** · Preserve historical attempts on correction or retirement.
- [x] 5.4/11 · **Tested** · Populate from a maintainable source without depending on scraping or undocumented APIs.
- [x] 5.4/12 · **Tested** · Support repeatable import with stable identities, platform metadata, memberships and source attribution.
- [x] 5.4/13 · **Tested** · Validate required fields, tag names, URL format and duplicate external IDs or URLs.
- [x] 5.4/14 · **Tested** · Verified that data/questions.json is tracked in commit 38f62d3. Repeat imports passed.
- [ ] 5.4/15 · **Implemented** · Check third-party source rights, attribution, freshness and permitted use before import. Manually curated factual metadata with attribution. The operator reviews rights before any third-party dataset import.
- [x] 5.4/16 · **Tested** · Use real, verified titles, IDs, difficulty and links. Exclude restricted content.
- [x] 5.4/17 · **Tested** · Keep imported records available through external refresh failures.
- [ ] 5.4/18 · **Implemented** · Provide a protected import or maintenance workflow as needed.

### §5.5 · Timed attempts

Evidence for this section: Browser, HTTP, Learning.

Related decisions: D-004.

- [x] 5.5/1 · **Tested** · Run a short configurable countdown before active timing starts.
- [x] 5.5/2 · **Tested** · Display elapsed active time and clearly distinguish timer states.
- [x] 5.5/3 · **Tested** · Pause without accruing active duration.
- [x] 5.5/4 · **Tested** · Resume, including after multiple pauses.
- [x] 5.5/5 · **Tested** · End the attempt and persist active duration excluding countdown and breaks.
- [x] 5.5/6 · **Tested** · Recover a valid attempt after refresh or temporary disconnection.
- [x] 5.5/7 · **Tested** · Prevent accidental duplicate submissions.
- [x] 5.5/8 · **Tested** · Support clearly marked manually timed or untimed entries.
- [x] 5.5/9 · **Tested** · Preserve recorded duration without silent edits.

### §5.6 · Results and help

Evidence for this section: HTTP, Learning, Browser.

Related decisions: D-004.

- [x] 5.6/1 · **Tested** · Create a separate historical record for every reattempt.
- [x] 5.6/2 · **Tested** · Record active duration, outcome, assistance, date and scheduled-revision flag.
- [x] 5.6/3 · **Tested** · Allow optional reflection or mistake category.
- [x] 5.6/4 · **Tested** · Use attempt history for mastery, revision and analytics.
- [x] 5.6/5 · **Tested** · Support appropriate corrections, retaining an audit trail where practical.

### §5.7 · Mastery

Evidence for this section: Learning, HTTP.

Related decisions: D-005.

- [x] 5.7/1 · **Tested** · Estimate mastery on a 0–100 scale when evidence permits.
- [x] 5.7/2 · **Tested** · Account for accuracy, active-time efficiency, independence and delayed retention, or document a clear equivalent.
- [ ] 5.7/3 · **Implemented** · Make time targets and scoring defaults configurable. Document final choices.
- [x] 5.7/4 · **Tested** · Mark low evidence provisional and avoid confident scores on one or two attempts.
- [x] 5.7/5 · **Tested** · Explain scores through components or a short explanation.
- [x] 5.7/6 · **Tested** · Distinguish unique questions and attempts. Guard against inflated scores from repeated easy practice.
- [x] 5.7/7 · **Tested** · Consider recency and revision performance.
- [x] 5.7/8 · **Tested** · Recalculate on new attempts and reviews.
- [x] 5.7/9 · **Tested** · Recommend progression, targeted practice, fundamentals or more evidence as appropriate. Keep every topic accessible.

### §5.8 · Adaptive revision

Evidence for this section: Learning, HTTP, Browser.

Related decisions: D-006.

- [x] 5.8/1 · **Tested** · Use an explainable, documented and tested performance-adaptive schedule.
- [x] 5.8/2 · **Tested** · Extend intervals after strong recall within a configurable maximum.
- [x] 5.8/3 · **Tested** · Give partial recall a smaller increase or similar interval.
- [x] 5.8/4 · **Tested** · Bring back heavily assisted or failed reviews sooner.
- [x] 5.8/5 · **Tested** · Prioritise repeated failures and related weak concepts.
- [ ] 5.8/6 · **Implemented** · Mix older work with new practice, using performance signals including help and active time.
- [x] 5.8/7 · **Tested** · Show a due queue with reasons where useful.
- [x] 5.8/8 · **Tested** · Prioritise overdue work and weak topics. Domain tests compare two due items in the same overdue-day bucket.
- [x] 5.8/9 · **Tested** · Include at least three suitable Medium questions from brush-up topics when available.
- [x] 5.8/10 · **Tested** · Vary patterns in that set where possible.
- [x] 5.8/11 · **Tested** · Show the available count if fewer than three qualify.
- [x] 5.8/12 · **Tested** · Selection excludes completed reviews for the local day and respects active postponements. The UI labels overlapping selections in the queue and offers each question once.
- [x] 5.8/13 · **Tested** · Record complete, postpone and skip actions.
- [x] 5.8/14 · **Tested** · Keep skips and postponements out of successful recall counts.
- [x] 5.8/15 · **Tested** · Update due dates after review according to performance.
- [x] 5.8/16 · **Tested** · Show upcoming reviews.

### §5.9 · Personal intuition notes

Evidence for this section: Browser, HTTP.

Related decisions: D-007.

- [x] 5.9/1 · **Tested** · Prompt for initial observation.
- [x] 5.9/2 · **Tested** · Prompt for the chosen approach.
- [x] 5.9/3 · **Tested** · Prompt for why it works.
- [x] 5.9/4 · **Tested** · Prompt for the mistake made.
- [x] 5.9/5 · **Tested** · Prompt for what to remember next time.
- [x] 5.9/6 · **Tested** · Create, edit and view notes linked to student and question.
- [x] 5.9/7 · **Tested** · Preserve useful edit history where practical.
- [x] 5.9/8 · **Tested** · Retrieve prior notes on revisits and revisions.
- [x] 5.9/9 · **Tested** · Encourage recall before optional reveal.
- [ ] 5.9/10 · **Implemented** · Support optional mistake or insight tags.
- [x] 5.9/11 · **Tested** · Enforce owner-only note access.

### §5.10 · Stuck support

Evidence for this section: Browser, Learning, HTTP.

Related decisions: D-007.

- [x] 5.10/1 · **Tested** · Use tested, configurable difficulty thresholds based on active time.
- [x] 5.10/2 · **Tested** · Offer a calm non-blocking prompt with an example, constraint review or hint.
- [x] 5.10/3 · **Tested** · Allow continued solving and optional YouTube explanation search using the question title.
- [ ] 5.10/4 · **Implemented** · Only claim verification for results actually verified.
- [x] 5.10/5 · **Tested** · Record hint, editorial or video use.
- [x] 5.10/6 · **Tested** · Feed assistance into independence and revision calculations.

### §5.11 · Weakness detection

Evidence for this section: Learning, Browser.

Related decisions: D-005.

- [x] 5.11/1 · **Tested** · Identify and explain weak topics and patterns from evidence including failures, help, speed, recall and recurring mistakes.
- [x] 5.11/2 · **Tested** · Recommend a specific practice or revision action.
- [x] 5.11/3 · **Tested** · Require more evidence than an isolated failure.
- [ ] 5.11/4 · **Implemented** · Refresh recommendations on new attempts.
- [x] 5.11/5 · **Tested** · Allow students to ignore a recommendation.

### §5.12 · Goals and streaks

Evidence for this section: Learning, HTTP, Browser.

Related decisions: D-008.

- [x] 5.12/1 · **Tested** · Set a manageable daily goal.
- [x] 5.12/2 · **Tested** · Show progress and allow changes to the goal.
- [x] 5.12/3 · **Tested** · Define how completed work counts and avoid rewarding meaningless volume.
- [x] 5.12/4 · **Tested** · Count consecutive days with defined meaningful learning activity.
- [x] 5.12/5 · **Tested** · Exclude simply opening the app.
- [x] 5.12/6 · **Tested** · Use local day boundaries and handle daylight-saving or time-zone changes.
- [ ] 5.12/7 · **Implemented** · Present streaks as encouragement.

### §5.13 · Dashboard and analytics

Evidence for this section: Browser, Learning, HTTP.

Related decisions include D-008, D-018, D-020 and D-022. Chrome verified two distinct questions solved across 21 test attempts, including a solve on the second history page. A correction produced 95% daily accuracy.

- [x] 5.13/1 · **Tested** · Show today’s goal, progress, streak and recommended next action.
- [x] 5.13/2 · **Tested** · Show due and overdue revisions.
- [ ] 5.13/3 · **Implemented** · Surface improving topics and provisional mastery where applicable. Dashboard includes provisional mastery and last-three versus previous-three independence changes. Improvement display awaits a targeted browser fixture.
- [x] 5.13/4 · **Tested** · Explain topics or patterns needing work. Chrome verified the repeated assisted-solve reason on Overview.
- [x] 5.13/5 · **Tested** · Show evidence about independent solving over time. Chrome verified a day with 0% independent solves and 95% overall accuracy.
- [x] 5.13/6 · **Tested** · Show retention and revision success over time. Domain tests cover mastery inputs and Chrome verified 19 of 20 reviews successful on the fixture day. A longitudinal student study is still open.
- [x] 5.13/7 · **Tested** · Support practice decisions with recent attempts and active-time trends where useful.

### §6 · UX and accessibility

Evidence for this section: Browser, HTTP, Operations.

Related decisions include D-001, D-020, D-021 and D-023.

- [ ] 6/1 · **Implemented** · Use clear labels and simple, discoverable navigation.
- [x] 6/2 · **Tested** · Make countdown, running, paused and completed states obvious.
- [x] 6/3 · **Tested** · Confirm destructive actions.
- [x] 6/4 · **Tested** · Provide useful empty states for new accounts.
- [x] 6/5 · **Tested** · Show loading, success and error states.
- [x] 6/6 · **Tested** · Support desktop and mobile layouts.
- [x] 6/7 · **Tested** · Support keyboard navigation and visible focus. Tab focus, Escape dismissal of the mobile menu and reduced motion were exercised in Chrome.
- [ ] 6/8 · **Implemented** · Provide accessible contrast and status cues beyond colour. Text labels and focus styles exist. A formal contrast and assistive-technology audit remains open.
- [ ] 6/9 · **Implemented** · Keep recommendations concise and actionable.
- [ ] 6/10 · **Implemented** · Keep each screen readable without metric overload.

### §7 · Data model capabilities (entities are conceptual)

Evidence for this section: HTTP, Learning, Catalogue, Operations.

Related decisions: D-002–D-008.

- [x] 7/1 · **Tested** · 7.1 User identity, role, time zone and goal settings.
- [x] 7/2 · **Tested** · 7.2 Editable topic catalogue.
- [x] 7/3 · **Tested** · 7.3 Editable pattern catalogue and topic relationships.
- [x] 7/4 · **Tested** · 7.4 Canonical question metadata, tags, collections, attribution and retirement.
- [x] 7/5 · **Tested** · 7.5 Owned attempts with timing, breaks, outcome, help and revision evidence.
- [x] 7/6 · **Tested** · 7.6 Per-user question progress with consistent derived or persisted values.
- [x] 7/7 · **Tested** · 7.7 Per-user topic and pattern progress, evidence and documented refresh rules.
- [x] 7/8 · **Tested** · 7.8 Personal review due dates, intervals and scheduling state.
- [x] 7/9 · **Tested** · 7.9 Five-field, tagged personal question notes.
- [x] 7/10 · **Tested** · 7.10 Local-date activity and goal progress.
- [ ] 7/11 · **Implemented** · Apply appropriate indexes and uniqueness constraints, including unique email and indexes for user/date/reference lookups.

### §8 · Architecture and equivalent API capabilities

Evidence for this section: HTTP, Browser, Catalogue, Operations.

Related decisions: D-002, D-009.

- [x] 8/1 · **Tested** · Establish a maintainable frontend, backend, database, authentication and core unit/integration testing. SQLite and MongoDB HTTP paths passed.
- [ ] 8/2 · **Implemented** · 8.1 Separate catalogue/import, auth, timing, mastery, scheduling, weakness, goals/streaks and analytics logic from route handlers.
- [x] 8/3 · **Tested** · 8.2 Provide registration, login, logout and current-user operations.
- [x] 8/4 · **Tested** · Provide topic lists, details and progress.
- [x] 8/5 · **Tested** · Provide pattern lists and progress.
- [x] 8/6 · **Tested** · Provide question search, filters and details.
- [x] 8/7 · **Tested** · Create attempts and retrieve history.
- [x] 8/8 · **Tested** · Create, edit and retrieve personal notes.
- [x] 8/9 · **Tested** · Provide due/upcoming queues and complete/postpone/skip operations.
- [x] 8/10 · **Tested** · Provide mastery and topic/pattern progress.
- [x] 8/11 · **Tested** · Read and update goals and progress.
- [x] 8/12 · **Tested** · Provide dashboard and trend data.
- [ ] 8/13 · **Implemented** · Protect catalogue maintenance and import.
- [x] 8/14 · **Tested** · Derive user identity from the authenticated session or token on every user-specific endpoint.

### §9 · Integrity, security and privacy

Evidence for this section: HTTP, Operations.

Related decisions: D-002.

- [ ] 9/1 · **Implemented** · Validate all backend input.
- [x] 9/2 · **Tested** · Authenticate and authorise protected endpoints.
- [x] 9/3 · **Tested** · Use a suitable password-hashing algorithm and library.
- [x] 9/4 · **Tested** · Exclude secrets and hashes from responses.
- [x] 9/5 · **Tested** · Keep secrets in environment variables and supply a credential-free example.
- [x] 9/6 · **Tested** · Restrict CORS to the intended frontend origin.
- [ ] 9/7 · **Implemented** · Apply secure cookie settings if cookies are selected. Secure production cookie setting exists. HTTPS hosting has yet to be exercised.
- [ ] 9/8 · **Implemented** · Address injection, XSS, relevant CSRF and brute-force login risks. Origin and auth limiter checks passed. An independent production security review remains open.
- [ ] 9/9 · **Implemented** · Index common database queries.
- [ ] 9/10 · **Implemented** · Minimise personal data collection.
- [x] 9/11 · **Tested** · Protect notes and personal analytics.
- [ ] 9/12 · **Implemented** · Log important server errors while excluding credentials, tokens and private notes.
- [x] 9/13 · **Tested** · Define an account-deletion and user-data-removal process.

### §10 · Reliability and performance

Evidence for this section: HTTP, Learning, Catalogue, Browser, Operations.

Related decisions: D-003, D-004, D-008.

- [ ] 10/1 · **Implemented** · Avoid unnecessary repeated dashboard and topic queries.
- [x] 10/2 · **Tested** · Paginate large question and attempt lists.
- [ ] 10/3 · **Implemented** · Index tags, difficulty, user references and due dates where appropriate. Owner and history queries are indexed. The bounded catalogue and derived due queue are filtered in memory.
- [x] 10/4 · **Tested** · Measure analytics costs and avoid unnecessary full-history recalculation. Cold calculation measured on 10,000 synthetic attempts. Cache freshness is bounded by the next due time and minute boundary.
- [x] 10/5 · **Tested** · Make imports safe to repeat.
- [ ] 10/6 · **Implemented** · Handle missing or retired links gracefully. Retirement is tested. The UI offers title search for moved LeetCode links. Future external link availability cannot be guaranteed.
- [x] 10/7 · **Tested** · Recover interrupted timers without corrupting duration.
- [x] 10/8 · **Tested** · Store dates consistently and display them in the student’s time zone.
- [x] 10/9 · **Tested** · Show clear errors on server or database outages.
- [x] 10/10 · **Tested** · Measure bottlenecks before optimising. A local 10,000-attempt fixture measured about 2.18 s before and 0.14 s after the repeated-mistake scan change. No production load measurements.

### §11 · Project structure

Evidence for this section: Browser, HTTP, Operations.

- [x] 11/1 · **Tested** · Keep frontend and backend responsibilities clear. The directory tree in §11 is illustrative. D-009 records the architectural direction. The entry points are client/main.jsx and server/start.js.

### §12 · Suggested phase deliverables

Evidence for this section: HTTP, Browser, Learning, Catalogue, Operations.

Related decisions: D-010.

- [x] 12/1 · **Tested** · Phase 1 · Foundation, environment and errors, auth, ownership, basic layout and navigation.
- [x] 12/2 · **Tested** · Phase 2 · Catalogue models, seed, importer, browsing, filters, curated views and metadata validation.
- [x] 12/3 · **Tested** · Phase 3 · Timer states, active duration, outcomes and separate historical records for reattempts.
- [x] 12/4 · **Tested** · Phase 4 · Five prompts, personal storage, review and optional reveal.
- [x] 12/5 · **Tested** · Phase 5 · Document and test mastery, provisional status, topic/pattern weakness and recommendations.
- [x] 12/6 · **Tested** · Phase 6 · Adaptive scheduling, queues, actions, three-Medium brush-up and outcome tests.
- [x] 12/7 · **Tested** · Phase 7 · Goals, streaks, dashboard, analytics, stuck detection, YouTube search and paused-time check.
- [ ] 12/8 · **In progress** · Phase 8 · Unit, integration and end-to-end checks, isolation, security, responsive and accessible UI, operating instructions and deployment. Local tests passed. Target hosting and independent release review remain open.

### §13 · Acceptance checks (local SQLite build)

Evidence for this section: HTTP, Browser, Learning, Catalogue.

Related decisions: D-010.

- [x] 13/1 · **Tested** · Register two users.
- [x] 13/2 · **Tested** · Create distinct attempts and notes for both.
- [x] 13/3 · **Tested** · Verify neither can read or change the other’s records.
- [x] 13/4 · **Tested** · Verify direct API requests for the other user’s record are denied.
- [x] 13/5 · **Tested** · Import the seed twice and verify no duplicates.
- [x] 13/6 · **Tested** · Verify multiple topics and patterns per question.
- [x] 13/7 · **Tested** · Verify membership of Top 10, Top 30, Top 100 and full lists.
- [x] 13/8 · **Tested** · Verify invalid and duplicate import records are reported.
- [x] 13/9 · **Tested** · Retire a question and verify its attempt history survives.
- [x] 13/10 · **Tested** · Exclude countdown time.
- [x] 13/11 · **Tested** · Verify elapsed time increases while running.
- [x] 13/12 · **Tested** · Exclude a pause of known duration.
- [x] 13/13 · **Tested** · Resume, finish and verify active duration.
- [x] 13/14 · **Tested** · Recover safely after refresh or interruption.
- [x] 13/15 · **Tested** · Verify multiple pause/resume cycles.
- [x] 13/16 · **Tested** · Store both a first attempt and a reattempt.
- [x] 13/17 · **Tested** · Verify assistance affects independence scoring.
- [x] 13/18 · **Tested** · Save and edit all five intuition fields.
- [x] 13/19 · **Tested** · Verify note privacy.
- [x] 13/20 · **Tested** · Reveal old notes voluntarily during revision.
- [x] 13/21 · **Tested** · Withhold a confident score for insufficient evidence.
- [x] 13/22 · **Tested** · Check known inputs for all four mastery dimensions.
- [x] 13/23 · **Tested** · Check that 85 recommends progression while current practice stays accessible.
- [x] 13/24 · **Tested** · Check that 65 recommends targeted practice.
- [x] 13/25 · **Tested** · Give repeated failures more weight than one failure.
- [x] 13/26 · **Tested** · Increase the interval after strong independent recall.
- [x] 13/27 · **Tested** · Give assisted success a smaller increase or similar interval.
- [x] 13/28 · **Tested** · Schedule an earlier review after failure.
- [x] 13/29 · **Tested** · Prioritise repeated failures or the related concept.
- [x] 13/30 · **Tested** · Exclude skipped/postponed reviews from recall successes.
- [x] 13/31 · **Tested** · Provide at least three suitable Medium items when available.
- [x] 13/32 · **Tested** · Diversify brush-up patterns where possible.
- [x] 13/33 · **Tested** · Apply stuck thresholds to active time.
- [x] 13/34 · **Tested** · Keep the stuck warning silent during pause.
- [x] 13/35 · **Tested** · Keep the stuck prompt non-blocking.
- [x] 13/36 · **Tested** · Build YouTube search from the title and avoid unsupported verification claims.
- [x] 13/37 · **Tested** · Record help usage.
- [x] 13/38 · **Tested** · Calculate daily progress using the student’s local date.
- [x] 13/39 · **Tested** · Count only defined meaningful activity for streaks.
- [x] 13/40 · **Tested** · Recalculate progress when the goal changes.
- [x] 13/41 · **Tested** · Check desktop and mobile layouts.
- [x] 13/42 · **Tested** · Check keyboard navigation and focus.
- [x] 13/43 · **Tested** · Check loading, empty and error states.
- [x] 13/44 · **Tested** · Check pagination and large lists.
- [x] 13/45 · **Tested** · Check that no hash or secret reaches the frontend.

### §14 · First-release gates

Evidence for this section: HTTP, Browser, Learning, Catalogue, Operations.

Related decisions: D-010.

- [x] 14/1 · **Tested** · Secure multi-user registration and use.
- [x] 14/2 · **Tested** · Working topic and pattern tracking.
- [x] 14/3 · **Tested** · Correct per-topic Top 10/30/100 and all-question views.
- [x] 14/4 · **Tested** · Documented repeatable catalogue import.
- [x] 14/5 · **Tested** · Accurate countdown/pause/resume timer.
- [x] 14/6 · **Tested** · Persistent attempt and assistance history.
- [x] 14/7 · **Tested** · Four-dimensional provisional mastery.
- [x] 14/8 · **Tested** · Recommendations that keep progression open.
- [x] 14/9 · **Tested** · Adaptive review dates.
- [x] 14/10 · **Tested** · At least three brush-up Medium questions when available.
- [x] 14/11 · **Tested** · All five personal, private intuition prompts.
- [x] 14/12 · **Tested** · Optional stuck support.
- [x] 14/13 · **Tested** · Working weaknesses, goals and streaks.
- [x] 14/14 · **Tested** · Passing core acceptance tests. All 10 tests passed, including MongoDB HTTP integration and the SQLite browser flow.
- [x] 14/15 · **Tested** · Runnable setup, import and usage instructions.

### §16 · First usable release scope

Evidence for this section: HTTP, Browser, Learning, Catalogue.

Related decisions: D-010.

- [x] 16/1 · **Tested** · Multi-user authentication and isolation.
- [x] 16/2 · **Tested** · Curated catalogue with topic and pattern browsing.
- [x] 16/3 · **Tested** · Top 10/30/100 and full topic lists.
- [x] 16/4 · **Tested** · Countdown with pause/resume.
- [x] 16/5 · **Tested** · Attempt and assistance history.
- [x] 16/6 · **Tested** · Five-field notes.
- [x] 16/7 · **Tested** · Topic/pattern progress and provisional mastery.
- [x] 16/8 · **Tested** · Adaptive review queue.
- [x] 16/9 · **Tested** · Three-Medium brush-up given sufficient catalogue coverage.
- [x] 16/10 · **Tested** · Basic dashboard and actionable recommendations.

### §17 · Learning outcome

Evidence for this section: Browser, Learning.

Related decisions: D-001, D-005.

- [ ] 17/1 · **Implemented** · Demonstrate that students can explain observations, choose and justify a pattern, identify mistakes and recall the approach on later practice. The reflection and recall workflows exist. Learning gains need longitudinal student evidence.

### §§15–16 · Development workflow

Evidence comes from [the guide](PROJECT_OVERVIEW.md), [decision register](DECISIONS.md) and the [dated handover](SESSION_LOG.md).

- [x] 15/1 · **Tested** · Inspected existing code, Git history and living documents before implementation.
- [x] 15/2 · **Tested** · Built the foundation, practice and review workflows, then verified and hardened the local build.
- [x] 15/3 · **Tested** · Recorded actual build, HTTP, browser and benchmark results and the live MongoDB check.
- [x] 15/4 · **Tested** · Clean dependency installation, local startup and the SQLite learning loop passed.
- [x] 15/5 · **Tested** · Updated setup, configuration, schema responsibilities and workflow guidance.
- [x] 15/6 · **Tested** · D-012 through D-018 record implementation choices, rationale and limits.
- [ ] 15/7 · **Implemented** · Core safeguards have regression coverage. Production review and target database verification remain open.
- [x] 15/8 · **Tested** · Updated this tracker and the phase handover with evidence and deviations.
- [x] 16/11 · **Tested (scope)** · Reviewed later options against D-010. No mandatory scope deferral was approved.

### §§18–19 · Living documentation and handover

| ID | Status | Requirement and evidence | Verification and remaining limits |
| --- | --- | --- | --- |
| 18.1 | Tested | DECISIONS.md contains chronological decisions with provenance and alternatives. | D-009 retains its original rationale and links to D-012, which links back. |
| 18.2 | Tested | BUILD_STATUS.md contains the owner summary, implementation state, evidence and gaps. | Compared the item identities with the previous committed tracker. |
| 18.3 | Tested | SESSION_LOG.md records dated sessions. | Prior entries are preserved. |
| 18.4 | Tested | PROJECT_OVERVIEW.md documents actual architecture, commands, environment, tests and maintenance. | The local path passed. The MongoDB HTTP suite passed against localhost. |
| 18.5 | Tested | AGENTS.md and the four documents were used for startup and closeout. | This session exercised the read-before-change workflow. |
| 18.6 | Implemented | The guide documents the owner status command and report structure. | A separate status-only request has yet to be exercised. |
| 19/1 | Tested | Code, seed, tests and documentation saved in the workspace. | The repository contains the original seed and implementation at 38f62d3. Retrospace changes remain in the working tree. |
| 19/2 | Tested | SESSION_LOG.md records the executed checks for both adapters. | Hosted deployment remains unverified. |
| 19/3 | Tested | Tracker updated against actual repository and test state. | Unverified behaviours remain labelled. |
| 19/4 | Tested | Decisions recorded through D-023. | D-019 links to its visual replacement D-021. |
| 19/5 | Tested | Dated handover appended. | Includes changes, decisions, results, gaps and next step. |
| 19/6 | Implemented | Owner-facing summary accompanies the handover. | Later sessions provide their own reports. |
