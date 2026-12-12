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

- **Recorded** 2026-12-13 · **Status** Accepted · **Authority** Requirements baseline (historical approver unidentified).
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

## Owner approval and open choices

No proposal currently requires owner approval. The team may choose and document ordinary implementation defaults under §15. The authentication mechanism, seed format, scoring parameters, scheduler, and hosting arrangement are still open. Escalate a material product, security, cost or data consequence when the team cannot resolve it safely. Deferring mandatory scope requires agreement on the revised release plan.
