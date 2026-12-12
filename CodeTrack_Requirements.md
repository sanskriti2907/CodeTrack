# CodeTrack --- Product Requirements & Build Guide

**Working title:** CodeTrack\
**Product type:** Multi-user DSA learning, practice, mastery, and
revision platform\
**Primary users:** Students preparing for coding interviews, placements,
and technical assessments\
**Status:** Product requirements baseline; implementation decisions may
evolve

------------------------------------------------------------------------

## 1. Product vision

CodeTrack helps students build durable problem-solving skill. It should
do more than record whether a LeetCode problem was solved. It should
help each student:

-   Learn topics and problem-solving patterns in a structured way.
-   Practise questions at a suitable level.
-   Understand whether a solution was independent or required help.
-   Record the intuition behind a solution.
-   Find weak topics and patterns.
-   Revise at the right time using adaptive spaced repetition.
-   Measure progress without creating a hard barrier to learning.

**Product principle:** The requirements in this document define the
outcomes that must be delivered. They do not prescribe every
implementation detail. The development agents may choose better data
structures, libraries, layouts, APIs, algorithms, and workflows when
those choices meet the requirements. They may add useful features, but
must not remove or silently weaken a required feature.

## 2. Product goals

1.  Give each student a clear view of their DSA progress.
2.  Make topic and pattern-level weaknesses visible.
3.  Support deliberate practice, not only question counting.
4.  Use performance to decide what the student should revise next.
5.  Encourage students to record and revisit their own reasoning.
6.  Support multiple independent student accounts.
7.  Keep the question bank maintainable and legally/technically
    reliable.
8.  Keep the interface simple enough for daily use.

## 3. Non-goals and boundaries

-   CodeTrack is not an online code judge. It does not need to compile
    or execute submitted solutions in its first version.
-   CodeTrack does not need to scrape LeetCode pages or depend on
    undocumented LeetCode APIs.
-   CodeTrack must not claim that a student has mastered a topic from a
    very small sample.
-   A mastery score must guide learning, not lock the student out of
    topics.
-   The application must not expose one student's notes, attempts, or
    progress to another student.
-   The first release does not need social feeds, public leaderboards,
    or direct messaging.

These boundaries may change later if there is a clear product reason.

------------------------------------------------------------------------

## 4. Users and main user journey

### 4.1 User types

**Student** - Creates an account and signs in. - Selects or follows a
DSA learning path. - Browses topics, patterns, and questions. - Starts a
timed attempt. - Pauses the timer when taking a break. - Records the
result and assistance used. - Writes personal intuition notes. - Reviews
due questions and weak areas. - Views progress and recommendations.

**Administrator or question-bank maintainer** (can be a protected
internal role in the first release) - Adds, edits, imports, and retires
questions. - Maintains topic and pattern tags. - Checks question links
and collection membership. - Does not need access to private student
notes.

### 4.2 Main student journey

1.  Register or sign in.
2.  Open the dashboard and see today's goal, due revisions, current
    streak, and suggested next action.
3.  Open a topic.
4.  Choose a question from Top 10, Top 30, Top 100, or the full topic
    list.
5.  Read the problem on its source platform.
6.  Start the CodeTrack timer. The timer gives a short countdown before
    time begins.
7.  Pause and resume the timer if needed.
8.  Record the outcome and the level of help used.
9.  Add or update personal intuition notes.
10. CodeTrack updates topic/pattern progress and schedules revision.
11. The dashboard shows the next useful action.

The user must remain in control. They can open any topic or question
even when CodeTrack recommends a different one.

------------------------------------------------------------------------

## 5. Required feature set

The following features are mandatory. The exact user interface and
technical implementation are open to the development team, provided the
outcomes are met.

### 5.1 Accounts and multi-user support

The platform must support multiple students.

Requirements: - Users can register, sign in, and sign out. - Each
student's attempts, notes, goals, streak, progress, and revision
schedule are private to that student. - Every user-owned record must be
associated with the correct user account. - The backend must enforce
ownership checks. Hiding another student's data in the frontend is not
sufficient. - A user must not be able to access or modify another user's
data by changing an ID in an API request. - Authentication credentials
must be stored securely. Passwords must be hashed using a suitable
password-hashing library; never store plain-text passwords. - Protected
API routes must verify the authenticated user. - Include sensible
validation, error handling, and rate limiting for authentication
endpoints. - Support a protected admin or maintainer role for
question-bank management, if needed.

**Acceptance checks** - Two test accounts can use the platform at the
same time. - Each account sees only its own progress, attempts, notes,
goals, and revisions. - Requests that attempt cross-user access are
rejected by the backend. - Signing out prevents access to protected
pages and APIs.

### 5.2 Topic-wise tracking

Students must be able to browse DSA topics and see their progress.

Possible topics include: - Arrays - Strings - Hashing - Two Pointers -
Sliding Window - Binary Search - Sorting - Linked Lists - Stacks and
Queues - Recursion and Backtracking - Trees and Binary Search Trees -
Heaps and Priority Queues - Graphs - Greedy Algorithms - Dynamic
Programming - Tries - Bit Manipulation - Disjoint Set Union - Advanced
data structures

This is a starter taxonomy, not a fixed or complete list. The team may
improve it. Topics should be editable without changing application code.

For each topic, show useful measures such as: - Total questions
available. - Questions attempted. - Questions solved. - Questions solved
independently. - Questions solved with hints or an explanation. -
Average or median active solving time. - Current mastery estimate. -
Weak patterns or common mistakes. - Number of revisions due. - Last
practice date and next recommended action.

Do not count a question as independently solved if the student used a
full solution or editorial before solving it.

### 5.3 Pattern-wise tracking

Topic knowledge and pattern knowledge are different. A student may
understand Arrays but still struggle with Sliding Window or Prefix Sum.

Requirements: - A question can have multiple topic tags and multiple
pattern tags. - Track performance by pattern as well as by topic. - Show
patterns with repeated failures, slow solving times, or frequent use of
hints. - Allow a question to contribute to each of its relevant tags. -
Avoid duplicating the question record just because it has multiple
tags. - Provide a way to browse questions by pattern.

Examples of patterns: - Hash Map / Frequency Counting - Prefix Sum - Two
Pointers - Fixed-Size Sliding Window - Variable-Size Sliding Window -
Binary Search on a Sorted Array - Binary Search on the Answer - Fast and
Slow Pointers - Monotonic Stack - BFS - DFS - Topological Sort -
Union-Find - Backtracking - 1D Dynamic Programming - 2D Dynamic
Programming

The taxonomy may grow as the question bank grows.

### 5.4 Question bank and question collections

Students need access to questions grouped by topic and curated
collections.

Required views for each topic: - **Top 10** - **Top 30** - **Top 100** -
**All questions tagged with the topic**

Top 10, Top 30, and Top 100 refer to curated collection size or ranking.
They are not difficulty levels.

Requirements: - Store each question once. - A question may belong to
more than one topic and more than one pattern. - A question may be
included in more than one collection. - Show title, difficulty,
topic/pattern tags, source, and a working problem link. - Track whether
the student has not started, attempted, solved, or needs revision. -
Allow filters such as difficulty, pattern, status, and collection. -
Keep question metadata separate from each student's attempt history. -
Retiring or correcting a question must not delete historical attempts.

#### How to populate the LeetCode question bank

Do not make the application depend on scraping LeetCode or on
undocumented endpoints. Use a maintainable, source-aware question
catalogue.

Recommended initial approach: 1. Create a curated seed dataset in JSON
or CSV. 2. Give every question a stable internal ID. 3. Store the
platform name, external problem ID where available, title, URL,
difficulty, topics, patterns, and collection membership. 4. Import the
seed dataset through a repeatable script or protected admin import
function. 5. Validate required fields, duplicate external IDs/URLs, tag
names, and URL format during import. 6. Keep the seed file in version
control so changes can be reviewed and reproduced. 7. Add an admin
interface or import workflow later for maintaining the catalogue.

Potential data sources: - Manually curated question lists with verified
links. - Public datasets with a clear licence and source attribution. -
Officially supported APIs or feeds, if one becomes available and its
terms permit the intended use. - Admin-created questions.

Before using a third-party dataset, check its licence, attribution
rules, freshness, and permitted use. Do not copy paid or restricted
content. Prefer storing metadata and links rather than reproducing full
problem statements. The student can open the original problem on
LeetCode or another supported platform.

The application should still work if external metadata cannot be
refreshed. Keep question data in the CodeTrack database after a
successful import.

Suggested question fields: - Internal ID - Platform - External problem
ID (optional) - Title - Canonical problem URL - Difficulty: Easy,
Medium, Hard - Topic IDs - Pattern IDs - Collection memberships or rank
values - Active/retired status - Source and attribution metadata -
Created/updated timestamps

**Important:** Do not invent question titles, IDs, difficulties, or
URLs. Validate the seed data before release.

### 5.5 Timed question attempts

The timer must start only after a short countdown. It must support pause
and resume.

Expected flow: 1. Student selects **Start attempt**. 2. Show a short
configurable countdown, for example 3--2--1. 3. Start the timer only
after the countdown completes. 4. Show elapsed active time clearly. 5.
Student can pause the timer for a break. 6. While paused, elapsed
solving time must not increase. 7. Student can resume the timer. 8.
Student ends the attempt and records the result.

Requirements: - Store active solving duration, not just wall-clock
time. - Paused time must not be included in solving duration. - Support
multiple pause/resume cycles. - Handle refreshes or temporary loss of
connection without silently losing a valid attempt. The implementation
may use persisted start/pause events or another reliable method. -
Prevent accidental duplicate submissions. - Make it clear when the timer
is running or paused. - Allow a student to record an attempt without a
timer when necessary, but mark it as manually timed or untimed. - Do not
silently change a recorded duration.

The countdown duration can be configurable. The timer should not begin
during the countdown.

### 5.6 Attempt result and assistance tracking

After an attempt, collect enough information to assess performance.

Suggested outcomes: - Solved independently - Solved with a small hint -
Solved with a major hint - Solved after viewing an editorial or video
explanation - Not solved - Abandoned

Suggested assistance levels: - No help - Small hint - Major hint -
Editorial or full solution - Video explanation - Other

Requirements: - Preserve every attempt as a separate historical
record. - Reattempting a question must create a new attempt; it must not
overwrite the first attempt. - Record active duration, outcome,
assistance level, attempt date, and whether it was a scheduled
revision. - Permit an optional reflection or mistake category. - Use
this history for mastery, revision, and analytics. - Let users correct
an accidental entry where appropriate, while retaining a safe audit
trail if practical.

### 5.7 Topic mastery score

Each topic should have a mastery estimate from 0 to 100 when enough
evidence exists.

A recommended initial model is:

`Mastery = 0.40 × Accuracy + 0.20 × Time Efficiency + 0.25 × Independence + 0.15 × Retention`

Each component is scored from 0 to 100.

Definitions: - **Accuracy:** How often the student solves attempted
questions successfully. - **Time efficiency:** How the student's active
solving time compares with configurable target times for the question
difficulty. - **Independence:** How much help the student needed. -
**Retention:** How well the student performs when they return to
questions after a delay.

Initial example time targets may be: - Easy: 15 minutes - Medium: 30
minutes - Hard: 45 minutes

These are starting values only. Keep them configurable and make the
calculation transparent. The team may choose a more robust scoring model
after testing, but it must preserve the four dimensions above or provide
a clear equivalent.

Suggested independence weights: - Independent: 100 - Small hint: 75 -
Major hint: 40 - Full solution/editorial/video before solving: 20 - Not
solved: 0

These values are initial product defaults, not universal measures of
ability. Make them configurable and document the final choice.

Scoring rules: - Do not show a confident mastery score after only one or
two attempts. - Mark the score as **provisional** until there is enough
evidence. A starting threshold could be five assessed attempts, but the
team may tune it. - Show the component scores or a short explanation so
the score is understandable. - Avoid allowing repeated easy questions
alone to create a misleading high score. - Distinguish unique questions
from total attempts. - Consider recency and revision performance. -
Recalculate the score when new attempts or revision results are
recorded.

Recommended guidance: - **80--100:** Recommend moving to the next topic
or a harder pattern. The student can still practise the current topic. -
**60--79:** Recommend more practice from Top 10 and the weak patterns. -
**Below 60:** Recommend strengthening fundamentals and practising Top 10
questions. - **Insufficient data:** Ask the student to complete more
representative questions. Do not display a misleading score.

Mastery is guidance, not a gate. Never block a student from opening a
topic or question because of a score.

### 5.8 Adaptive spaced-repetition revision engine

This is a core feature. The revision engine must adapt to each student's
performance.

Purpose: - Bring a question or topic back before the student is likely
to forget it. - Increase the interval after strong recall. - Reduce the
interval after a failed or weak recall. - Mix older questions with new
practice. - Prioritise weak topics and patterns.

A simple fixed schedule may be used as a fallback, but the main revision
behaviour must be adaptive.

#### Suggested starting behaviour

A possible initial schedule for a new item: - First review: 1 day after
learning - Second review: 3 days after a successful review - Third
review: 5--7 days after a successful review - Later reviews:
progressively longer intervals, such as 10, 20, and 30 days

These are example starting intervals, not mandatory constants. The
engine should adjust them based on performance.

#### Performance signals

Use signals such as: - Correct or incorrect result. - Whether the
student solved without help. - Active solving time. - Whether the
student remembered the approach. - Whether the student made the same
mistake again. - Time since the previous successful review. - Difficulty
and pattern of the question.

Suggested adaptive rules: - Correct and independent, with reasonable
time: increase the next interval. - Correct with a small hint: increase
the interval by a smaller amount or keep it similar. - Correct only
after a major hint or explanation: schedule a short-interval review. -
Incorrect or unable to solve: schedule a near-term review and recommend
revisiting the concept. - Repeated failure: prioritise the item and
related topic/pattern. - Repeated strong recall: allow longer intervals,
within a configurable maximum.

The team may use a recognised spaced-repetition algorithm or a
transparent custom model. Choose one, document it, and test it. Do not
create arbitrary date changes that cannot be explained.

#### Revision session requirements

-   Provide a **Due for revision** queue.
-   Show why each item is due, where useful.
-   Prioritise overdue items and weak topics.
-   Include at least three Medium questions from topics that need
    brush-up, when enough suitable questions are available.
-   The three Medium questions should test different patterns where
    possible.
-   If fewer than three suitable questions exist, show the available
    count and do not fabricate questions.
-   Avoid showing the same question repeatedly in one session unless the
    student needs an immediate retry.
-   Allow the student to complete, postpone, or skip a revision item,
    while recording the action.
-   A skipped or postponed item must not be treated as a successful
    review.
-   After each revision, update the next review date based on
    performance.
-   Provide a way to see upcoming revisions.

The remembered idea of revisiting material after about five days is
useful as a checkpoint, but it must not become a fixed rule for every
student. The adaptive engine should use the student's results.

### 5.9 Personal intuition notes

This feature is strongly recommended as a key part of CodeTrack and must
be included.

After a question attempt, prompt the student to record:

1.  **What was my initial observation?**
2.  **What approach did I choose?**
3.  **Why does this approach work?**
4.  **What mistake did I make?**
5.  **What should I remember next time?**

Requirements: - Notes must belong to the student and the question. -
Notes must support create, edit, and view. - Preserve useful history
when a student updates notes, if practical. - Notes should be available
when the student revisits the question. - Show notes during revision
before or after the student attempts the question, depending on the
chosen active-recall flow. - Encourage the student to think before
revealing saved notes. For example, show a prompt first and let the
student reveal their previous notes after trying to recall the
approach. - Support optional tags such as edge case, complexity,
implementation mistake, missed pattern, or key insight. - Do not expose
private notes to other students.

The notes should capture reasoning, not only the final algorithm. The
goal is to help the student rebuild the intuition later.

### 5.10 Stuck detection and explanation support

CodeTrack should help when a student spends much longer than expected on
a question.

Initial example thresholds: - Easy: warn after about 20 minutes. -
Medium: warn after about 40 minutes. - Hard: warn after about 60
minutes.

These values are configurable and should be tested. The system should
compare active time, not paused time.

When the threshold is reached: - Show a calm, non-blocking prompt. -
Suggest that the student review the examples, constraints, or a hint. -
Provide a **Find explanation on YouTube** action. - Do not force the
student to watch a video. - Let the student continue solving. - Record
whether they used a hint, editorial, or video explanation. - Use that
assistance information in independence and revision calculations.

The YouTube action can open a search URL built from the question title
and useful terms such as `intuition`, `approach`, or
`solution explanation`. Prefer a search link over embedding or copying a
video. Do not claim that a result is verified unless the application
actually verifies it.

### 5.11 Weakness detection

Identify topics and patterns that need more work.

Use evidence such as: - Repeated unsuccessful attempts. - Low
independent-solve rate. - Slow active solving time. - Repeated use of
hints. - Failed revision attempts. - Repeated mistakes or missed edge
cases.

Requirements: - Show the weak topic or pattern and explain the reason. -
Recommend a specific next action, such as reviewing a concept,
practising Top 10, or completing a short revision set. - Avoid labelling
a topic weak from one isolated failure. - Update recommendations as new
attempts arrive. - Allow the student to ignore a recommendation and
continue elsewhere.

### 5.12 Daily goals and streaks

Daily goals: - Let a student set a manageable target, such as a number
of questions, active practice minutes, or revision items. - Show
progress toward today's goal. - Allow the student to change the goal. -
Count completed work using clear rules. - Do not encourage meaningless
question volume over quality.

Streaks: - Track consecutive days with meaningful learning activity. -
Define what counts as activity. For example, completing a question
attempt with a recorded outcome or completing a revision. - Use the
student's local date/time zone for day boundaries. - Handle
daylight-saving changes and time-zone changes safely. - Do not count
simply opening the application as a practice day. - Present streaks as
encouragement, not punishment.

### 5.13 Dashboard and analytics

The dashboard should answer: - What should I do today? - Which revisions
are due? - Which topics are improving? - Which topics or patterns need
work? - Am I solving more independently? - Am I retaining what I
learned?

Useful dashboard elements: - Today's goal and progress. - Current
streak. - Due and overdue revisions. - Recommended next topic or
question set. - Topic mastery overview, with provisional status where
needed. - Weak topic/pattern summary. - Recent attempts. - Active
practice time over time. - Independent-solve rate over time. - Revision
success over time.

Charts are optional if the same information is clear in a simpler
layout. Do not add charts that do not support a learning decision.

------------------------------------------------------------------------

## 6. User experience and accessibility

-   Use clear labels and simple navigation.
-   Make timer state obvious: countdown, running, paused, or completed.
-   Use confirmation for destructive actions.
-   Provide useful empty states for a new account with no attempts.
-   Show loading, success, and error states.
-   Make layouts usable on desktop and mobile.
-   Support keyboard navigation and visible focus states.
-   Use accessible colour contrast and do not rely on colour alone to
    show status.
-   Keep recommendations concise and actionable.
-   Do not overwhelm a student with every metric on one screen.

Suggested main navigation: - Dashboard - Topics - Question Bank -
Revision - Analytics - Notes - Account / Settings

The team may improve this navigation if all required journeys remain
easy to find.

------------------------------------------------------------------------

## 7. Data model guidance

The following is a conceptual starting point, not a strict schema. The
team may combine or split collections when justified.

### 7.1 User

Possible fields: - Display name - Email (unique) - Password hash or
external authentication identity - Role - Time zone - Daily goal
settings - Created and updated timestamps

### 7.2 Topic

Possible fields: - Name - Description - Slug - Parent topic (optional) -
Active status - Display order

### 7.3 Pattern

Possible fields: - Name - Description - Related topics - Active status

### 7.4 Question

Possible fields: - Internal ID - Platform - External problem ID -
Title - URL - Difficulty - Topic references - Pattern references -
Collection membership/rank - Source/attribution - Active status

### 7.5 Attempt

Possible fields: - User reference - Question reference - Start and end
timestamps - Active duration - Pause duration or pause events -
Outcome - Assistance level - Revision-attempt flag - Mistake category -
Optional reflection - Created timestamp

### 7.6 UserQuestionProgress

Possible fields: - User reference - Question reference - First attempted
date - Last attempted date - Total attempts - Best result - Last
result - Current repetition state

This may be derived from attempts instead of stored. If stored, keep it
consistent.

### 7.7 UserTopicProgress and UserPatternProgress

Possible fields: - User reference - Topic or pattern reference - Mastery
estimate - Component scores - Evidence count - Last activity date - Next
recommended action

These values may be calculated on demand or cached. Document how they
stay up to date.

### 7.8 RevisionSchedule

Possible fields: - User reference - Question or topic reference - Due
date - Current interval - Repetition state - Last review result - Review
count - Scheduling algorithm/version

### 7.9 UserQuestionNote

Possible fields: - User reference - Question reference - Initial
observation - Chosen approach - Why it works - Mistake made - What to
remember - Optional tags - Created and updated timestamps

### 7.10 DailyActivity

Possible fields: - User reference - Local activity date - Questions
completed - Revisions completed - Active practice minutes - Goal
progress

The final design must use appropriate indexes and uniqueness
constraints. For example, user email should be unique, and user-owned
records should be indexed by user and relevant date/reference fields.

------------------------------------------------------------------------

## 8. Technical direction

The project is expected to use the MERN stack unless the team has a
strong reason to change a component.

Suggested baseline: - **Frontend:** React - **Styling:** Tailwind CSS or
an equivalent maintainable styling system - **Backend:** Node.js and
Express - **Database:** MongoDB with Mongoose or a suitable MongoDB data
layer - **Authentication:** Secure session or token-based
authentication - **Testing:** Unit and integration tests for core logic
and APIs

The implementation team may select supporting libraries for routing,
validation, forms, charts, date handling, logging, and testing.

### 8.1 Suggested backend service boundaries

Keep important business logic separate from route handlers: -
Authentication and authorisation - Question catalogue and import -
Attempt/timer recording - Mastery calculation - Revision scheduling -
Weakness detection - Daily goals and streaks - Analytics

Avoid putting all business logic in large controllers.

### 8.2 API design guidance

The exact routes may change. The backend must provide equivalent
capabilities.

Possible route groups: - `/api/auth` --- registration, login, logout,
current user - `/api/topics` --- topic list, topic details, topic
progress - `/api/patterns` --- pattern list and progress -
`/api/questions` --- question search, filters, and details -
`/api/attempts` --- create attempt and view attempt history -
`/api/notes` --- create, update, and retrieve personal notes -
`/api/revisions` --- due queue, upcoming queue, complete/postpone/skip -
`/api/progress` --- mastery and topic/pattern progress - `/api/goals`
--- daily goal settings and progress - `/api/analytics` --- dashboard
and trend data - `/api/admin/questions` --- protected question-bank
maintenance/import

All user-specific endpoints must derive the user identity from the
authenticated session/token. Do not trust a user ID supplied by the
browser as proof of ownership.

------------------------------------------------------------------------

## 9. Data integrity, security, and privacy

-   Validate all input on the backend.
-   Enforce authentication and authorisation on protected endpoints.
-   Hash passwords using a suitable password-hashing algorithm and
    library.
-   Do not return password hashes or secrets in API responses.
-   Keep secrets in environment variables; provide an example
    environment file without real credentials.
-   Configure CORS for the intended frontend origin.
-   Use secure cookie settings if cookie-based authentication is
    selected.
-   Protect against common web risks, including injection, cross-site
    scripting, cross-site request forgery where relevant, and
    brute-force login attempts.
-   Use database indexes for common queries.
-   Avoid storing unnecessary personal data.
-   Keep private notes and student analytics private.
-   Log important server errors without logging passwords, tokens, or
    private note content.
-   Provide a clear approach for account deletion and user-data removal,
    even if the UI is added later.

------------------------------------------------------------------------

## 10. Reliability and performance

-   Common dashboard and topic views should load without unnecessary
    repeated database queries.
-   Use pagination for large question and attempt lists.
-   Add indexes for question tags, difficulty, user references, and due
    dates as appropriate.
-   Avoid recalculating all historical analytics on every page request
    if a cached or incremental approach is more suitable.
-   Make imports repeatable and safe to run more than once.
-   Handle missing or retired external question links gracefully.
-   Handle timer refreshes and interrupted sessions without corrupting
    attempt duration.
-   Use consistent date storage, preferably UTC timestamps, and display
    dates in the student's time zone.
-   Show clear errors when the server or database is unavailable.

Do not optimise prematurely. Measure first, then improve bottlenecks.

------------------------------------------------------------------------

## 11. Suggested project structure

This is a suggestion, not a required exact layout.

``` text
codetrack/
  client/
    src/
      components/
      pages/
      features/
        auth/
        dashboard/
        topics/
        patterns/
        questions/
        attempts/
        revisions/
        notes/
        analytics/
      hooks/
      services/
      context/
      utils/
  server/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
      validators/
      utils/
      app.js
      server.js
    scripts/
      importQuestions.js
  data/
    questions/
    topics/
    patterns/
  tests/
  README.md
  .env.example
```

The team may use a feature-first, layered, or other clean structure.
Keep frontend and backend responsibilities clear.

------------------------------------------------------------------------

## 12. Suggested implementation phases

Build in small, testable phases. Do not attempt every feature in one
large code-generation step.

### Phase 1 --- Project foundation

-   Set up frontend, backend, database connection, environment
    configuration, and error handling.
-   Implement registration, login, logout, and protected routes.
-   Establish user ownership rules.
-   Add basic layout and navigation.

### Phase 2 --- Topics and question catalogue

-   Add topic and pattern models.
-   Create the question seed dataset and import script.
-   Implement question browsing, topic filtering, pattern filtering,
    difficulty filtering, and Top 10/30/100 views.
-   Validate links and imported metadata.

### Phase 3 --- Attempts and timer

-   Implement the countdown, running, pause, resume, and completion
    states.
-   Record active solving duration.
-   Record outcomes and assistance level.
-   Preserve attempt history.

### Phase 4 --- Personal notes

-   Add the five intuition prompts.
-   Save notes per user and question.
-   Show notes during question review.
-   Add active-recall behaviour so students can try to remember before
    revealing old notes.

### Phase 5 --- Mastery and weakness analysis

-   Implement the documented mastery calculation.
-   Mark low-evidence scores as provisional.
-   Add topic and pattern progress.
-   Add weakness detection and actionable recommendations.
-   Test scoring with known input cases.

### Phase 6 --- Adaptive revision

-   Implement the selected spaced-repetition algorithm.
-   Build due and upcoming revision queues.
-   Add complete, postpone, and skip actions.
-   Add the minimum three-Medium-question brush-up session when enough
    questions exist.
-   Test success, partial success, failure, and repeated failure.

### Phase 7 --- Goals, streaks, dashboard, and stuck support

-   Add daily goals and meaningful-activity streaks.
-   Add the dashboard and analytics.
-   Add stuck-time prompts and the YouTube search action.
-   Verify that paused time does not trigger stuck warnings.

### Phase 8 --- Hardening and release

-   Run unit, integration, and end-to-end tests.
-   Test two or more users with separate data.
-   Review security and authorisation.
-   Check responsive layout and accessibility.
-   Document setup, environment variables, data import, architecture,
    and known limitations.
-   Deploy using a suitable hosting setup.

The team may reorder phases when dependencies allow, but should keep the
core dependencies intact.

------------------------------------------------------------------------

## 13. Testing and acceptance criteria

A feature is not complete because its screen exists. Test its behaviour.

### Accounts and isolation

-   Register two users.
-   Create different attempts and notes for each.
-   Confirm that neither user can read or change the other's records.
-   Try direct API requests with another user's record ID; access must
    be denied.

### Question bank

-   Import the seed dataset twice; it must not create duplicates.
-   Confirm each question can have multiple topics and patterns.
-   Confirm Top 10/30/100 and full topic lists show the correct
    questions.
-   Confirm invalid or duplicate records are reported during import.
-   Confirm retired questions do not erase attempt history.

### Timer

-   Confirm countdown time is not included in solving duration.
-   Confirm running time increases.
-   Pause for a known period; confirm paused time is excluded.
-   Resume and complete; confirm active duration is correct.
-   Refresh or interrupt the page; confirm the attempt is handled
    safely.
-   Confirm multiple pause/resume cycles work.

### Attempts and notes

-   Submit a first attempt and then a reattempt; both records must
    remain.
-   Confirm assistance level affects independence scoring.
-   Confirm the five intuition fields can be saved and edited.
-   Confirm notes are private to their owner.
-   Confirm old notes can be revealed during revision without forcing
    the student to reveal them.

### Mastery and weakness

-   Confirm no confident score is shown with insufficient evidence.
-   Test known accuracy, time, independence, and retention values.
-   Confirm a score of 85 recommends progression but does not block
    current-topic practice.
-   Confirm a score of 65 recommends more targeted practice.
-   Confirm repeated failures affect weakness recommendations more than
    one isolated failure.

### Adaptive revision

-   Strong independent recall must increase the next interval.
-   A partially assisted result must produce a smaller increase or
    similar interval.
-   A failed review must bring the item back sooner.
-   Repeated failures must prioritise the item or related concept.
-   Skipping or postponing must not count as successful recall.
-   When enough questions exist, a brush-up session must include at
    least three Medium questions from topics needing work.
-   The questions should cover different patterns where possible.

### Stuck detection

-   Confirm thresholds use active time.
-   Confirm a paused timer does not trigger a warning.
-   Confirm the prompt is non-blocking.
-   Confirm the YouTube action uses the question title and does not
    claim a video is verified.
-   Confirm help usage is recorded.

### Goals and streaks

-   Confirm daily progress uses the student's local date.
-   Confirm only defined meaningful activity counts toward a streak.
-   Confirm changing the daily goal updates progress correctly.

### General quality

-   Check mobile and desktop layouts.
-   Check keyboard navigation and focus states.
-   Check loading, empty, and error states.
-   Check pagination and large lists.
-   Check that secrets and password hashes are never sent to the
    frontend.

------------------------------------------------------------------------

## 14. Definition of done

The first release is ready when:

-   Multiple students can register and use the platform securely.
-   Topic and pattern tracking work.
-   Each topic supports Top 10, Top 30, Top 100, and all tagged
    questions.
-   The question bank can be populated through a documented, repeatable
    import process.
-   The timer has a countdown, pause, and resume, and records active
    time correctly.
-   Attempts and assistance levels are stored as history.
-   Topic mastery uses the required performance dimensions and marks
    low-evidence scores as provisional.
-   Mastery recommendations never hard-lock progression.
-   Adaptive spaced repetition schedules reviews from student
    performance.
-   Revision sessions can provide at least three suitable Medium
    questions for topics needing brush-up when enough questions exist.
-   Personal intuition notes include all five prompts and are private to
    each student.
-   Stuck detection offers optional explanation support.
-   Weakness detection, daily goals, and streak tracking work.
-   Core acceptance tests pass.
-   Setup, import, and usage instructions are documented.

------------------------------------------------------------------------

## 15. Guidance for CLI coding agents

The agents are responsible for implementation. They may think
independently and improve the design.

### Required working approach

1.  Inspect the existing repository before changing files.
2.  Identify the current stack, conventions, and working features.
3.  Propose a short implementation plan with dependencies.
4.  Implement one phase or coherent feature at a time.
5.  Run relevant tests after each meaningful change.
6.  Review existing code before replacing it.
7.  Keep the application runnable throughout development.
8.  Update documentation when commands, environment variables, schemas,
    or behaviour change.
9.  Report files changed, decisions made, tests run, and known
    limitations.
10. Do not claim a test passed unless it was actually run and passed.

### Independent decision-making

-   Treat this document as the required product outcome, not a rigid
    code template.
-   Choose sensible libraries and patterns that fit the repository.
-   Improve the data model when it reduces duplication or improves
    correctness.
-   Add useful features when they do not distract from or weaken
    required features.
-   If a requirement is ambiguous, choose a reasonable default, document
    the choice, and continue where safe.
-   If two requirements conflict, preserve data integrity, user privacy,
    and the core learning outcomes; explain the conflict.
-   Ask for clarification only when a decision has a material product,
    security, cost, or data consequence that cannot be resolved safely.
-   Do not silently omit a requirement. Track it as implemented, in
    progress, blocked, or deferred with a reason.

### Avoid

-   Building the whole application in one unreviewed code-generation
    pass.
-   Hardcoding user IDs or student progress.
-   Storing all business logic in frontend components.
-   Trusting frontend-only access control.
-   Duplicating question records for each topic.
-   Overwriting attempt history on reattempt.
-   Starting the timer before the countdown ends.
-   Counting paused time as solving time.
-   Using a fixed revision schedule as the only scheduling logic.
-   Showing a misleading mastery score with too little evidence.
-   Hard-locking topics based on mastery.
-   Scraping LeetCode or relying on undocumented endpoints without a
    verified, permitted basis.
-   Adding fake sample questions or fabricated analytics to production
    data.

### Required progress reporting

Maintain a simple implementation checklist in the repository, such as
`BUILD_STATUS.md`.

For each requirement, record: - Status: Not started / In progress /
Implemented / Tested / Blocked - Relevant files or modules - Tests or
manual checks performed - Important design decisions - Remaining
limitations

At the end of each phase, provide a concise report: - What was built. -
How it works. - What tests were run and their results. - What remains. -
Any decisions that differ from this document and why.

------------------------------------------------------------------------

## 16. Suggested initial release scope

To reduce delivery risk, prioritise a complete learning loop over a
large number of unfinished screens.

**Must work in the first usable release:** - Multi-user authentication
and data isolation. - Curated question bank and topic/pattern
browsing. - Top 10/30/100 and all-topic question views. - Countdown
timer with pause/resume. - Attempt history and assistance tracking. -
Five-field personal intuition notes. - Topic/pattern progress and
provisional mastery. - Adaptive revision queue. - Three-Medium-question
brush-up behaviour when the data supports it. - Basic dashboard and
actionable recommendations.

**Can follow after the core loop is stable:** - Advanced analytics and
visualisations. - More sophisticated weakness explanations. - Admin
dashboard polish. - Additional question platforms. - Export/import of
personal notes. - Optional reminders and notifications. - More advanced
learning-path recommendations.

Do not defer a mandatory requirement without documenting the reason and
agreeing on a revised release plan.

------------------------------------------------------------------------

## 17. Final product rule

CodeTrack should help students become better at solving problems
independently.

A high question count is not the same as mastery. A fast solution is not
always a strong solution. A student who can explain the observation,
choose a suitable pattern, justify the approach, identify mistakes, and
recall the method later is making meaningful progress.

Build the product around that outcome.

---

## 18. Project decision history and development handover

This is a mandatory project requirement. A student or project owner must be able to understand the current state of CodeTrack without reading source code or searching through the repository.

Maintain the following living documents in the repository root:

### 18.1 `DECISIONS.md` — Architecture and product decision register

Record every meaningful product, architecture, data, security, and implementation decision.

For each decision, include:
- Decision ID (for example, `D-001`).
- Date.
- Status: Proposed / Accepted / Rejected / Superseded.
- Decision statement.
- Context and problem being solved.
- Options considered.
- Chosen option and reason.
- Consequences and trade-offs.
- Related requirements, modules, or files.
- Who or what approved it (for example, project owner or implementation agent).

Do not record every trivial coding choice. Record decisions that affect behaviour, architecture, data, dependencies, security, user experience, or future work.

Never silently rewrite an old decision. If a decision changes, mark the old entry as Superseded and add a new entry that links to it. This preserves the history and explains why the project changed direction.

### 18.2 `BUILD_STATUS.md` — Requirement completion tracker

Maintain one checklist entry for every requirement in this document.

For each item, record:
- Status: Not started / In progress / Implemented / Tested / Blocked.
- Short description of what exists.
- Relevant file paths or modules.
- Tests performed and their results.
- Known gaps or limitations.

Use **Tested** only when relevant tests or documented manual checks have actually passed. Do not mark a feature as complete only because its UI or initial code exists.

Include a short summary at the top:
- Overall project stage.
- Last updated date.
- Current active phase.
- Current task.
- Main blockers.
- Next recommended task.

### 18.3 `SESSION_LOG.md` — Work completed in each development session

Add a dated entry after each meaningful Codex work session. Keep entries concise and useful for handover.

Each entry should include:
- Session date.
- Goal of the session.
- Work completed.
- Important files created or changed.
- Tests run and actual results.
- Decisions added to `DECISIONS.md` (include decision IDs).
- Issues found or work left incomplete.
- Exact recommended next step.

Do not claim work was completed if it was only planned or partially implemented. Separate completed work from attempted or unfinished work.

### 18.4 `PROJECT_OVERVIEW.md` — Quick project guide

Keep a short, readable overview for the project owner. It should explain:
- What CodeTrack does.
- Current technology stack.
- How to install dependencies and run the application locally.
- Required environment variables, with links to `.env.example` (never include real secrets).
- Main frontend and backend entry points.
- How to run tests.
- How to import or update the question bank.
- Links to `BUILD_STATUS.md`, `DECISIONS.md`, and `SESSION_LOG.md`.

Update this guide when setup commands, architecture, or important workflows change.

### 18.5 Required agent behaviour

At the start of a new task or session:
1. Read `AGENTS.md` and `CodeTrack_Requirements.md`.
2. Read the current summary in `BUILD_STATUS.md`.
3. Read the latest relevant entries in `SESSION_LOG.md`.
4. Check `DECISIONS.md` before changing an established design.
5. Inspect the relevant source files rather than assuming the documentation is always correct.

Before finishing a task or session:
1. Update `BUILD_STATUS.md` to reflect the actual implementation and test state.
2. Add meaningful new decisions to `DECISIONS.md`.
3. Add a dated handover entry to `SESSION_LOG.md`.
4. Update `PROJECT_OVERVIEW.md` if setup or project workflows changed.
5. Report the same summary to the user in the terminal response.

If the code and documentation disagree, do not hide the mismatch. Inspect the implementation, identify the correct current state, and update the documentation. If the correct behaviour is unclear, record it as an open question instead of guessing.

### 18.6 Project-owner status command

The owner should be able to ask the agent:

`Give me the CodeTrack project status.`

The response must be based on the living project documents and a quick check of the relevant repository state. It should use this format:

- **Project stage:** Current phase and overall progress.
- **Working now:** Features that are implemented and verified.
- **In progress:** Features currently being built.
- **Not started:** Important remaining requirements.
- **Recent decisions:** Latest accepted decisions, with IDs and short reasons.
- **Problems:** Failed tests, blockers, and known limitations.
- **Next step:** One clear recommended task.

The response must distinguish implemented code from tested behaviour. It must not claim that a feature works solely because a file, component, or endpoint exists.

---

## 19. Updated definition of done for development sessions

A meaningful development task or phase is not complete until:
- The relevant code changes are saved.
- Relevant tests have been run, with actual results recorded.
- `BUILD_STATUS.md` reflects the real state.
- New meaningful decisions are recorded in `DECISIONS.md`.
- A dated handover is added to `SESSION_LOG.md`.
- The user receives a concise summary of what changed, what works, what remains, and what should happen next.

The purpose of this process is to make the project understandable and resumable without requiring the owner to inspect the entire repository.
