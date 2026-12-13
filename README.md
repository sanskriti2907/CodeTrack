# CodeTrack

[Live demo](https://code-track-blue.vercel.app/) · [GitHub repository](https://github.com/sanskriti2907/CodeTrack) · [Run locally](#run-locally-with-mongodb)

CodeTrack helps students preparing for coding interviews decide what to practise next. A solved problem can mean you worked it out yourself or followed an editorial. CodeTrack records that difference and uses it to schedule your next review.

## Try it with Two Sum

1. Create an account, open **Question bank** and search for **Two Sum**.
2. Open the problem on LeetCode. In CodeTrack, select **Start attempt**. After a three-second countdown, the timer tracks active solving time. Pause it, refresh the page and resume to see the saved state.
3. Choose **Solved** and **Small hint**, then select **Complete attempt**. Under **Reveal or write my notes**, record how you recognised the pattern. For example, “For each number, check whether I’ve already seen its complement.”
4. Check **Attempts** for the saved result. On a first attempt with a small hint, the problem comes back for review after one day. Open **Revision** when it’s due and try to recall the approach before revealing your notes.

| Start a practice session | See what’s due for review |
| --- | --- |
| ![Two Sum with the timer and hidden intuition notes](docs/screenshots/practice.png) | ![Overview recommending Two Sum after a solve with a small hint](docs/screenshots/overview.png) |

## Features

- **Question bank** — Filter 32 curated LeetCode problems by topic, pattern, difficulty, status or rank. Each problem links to the original statement.
- **Practice history** — Use the timer, enter a duration manually or log an untimed attempt. Record the outcome, help used and mistakes. Repeat attempts keep their own history.
- **Private notes** — Capture your first observation, chosen approach, why it works, a mistake and what to remember next time.
- **Progress** — Track daily goals, streaks and activity. Compare topics and patterns to spot repeated mistakes, slow attempts and reliance on hints.
- **Adaptive revision** — Review due problems or practise related questions from weak areas. Recommendations leave the full question bank open.

### How review timing works

Suppose a problem is on a three-day review interval. Solving it independently within the target time extends the interval to **seven days**. A small hint extends it to **four days**. An unsuccessful attempt or a solve using an editorial brings it back in **one day**.

Mastery combines accuracy (40%), independence (25%), time efficiency (20%) and retention (15%). A topic or pattern stays provisional until there are at least five distinct questions, including a Medium or Hard problem, and evidence for all four measures. The [scoring rules](server/learning.js) use [configurable weights and time targets](data/settings.json).

## Run locally with MongoDB

Use Node.js 22.13 or newer, npm and a running MongoDB instance. Node.js 24 was used for development.

```sh
git clone https://github.com/sanskriti2907/CodeTrack.git
cd CodeTrack
npm ci
```

Create a file named `.env` in the project root. For a local MongoDB server, use the following settings.

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/codetrack
NODE_ENV=development
```

For MongoDB Atlas, replace the URI with your connection string including the database name. Keep credentials in the ignored `.env` file. Leave `SQLITE_PATH` unset when using MongoDB.

```sh
npm start
```

Open [CodeTrack](http://127.0.0.1:3000). The start command builds the React client, imports the [question bank](data/questions.json) on first launch and serves the UI and API together. Check [API health](http://127.0.0.1:3000/api/health) for `{"status":"ready"}`. After editing the catalogue, run `npm run import` to validate and apply the changes.

For a quick local preview, leaving both database variables unset uses SQLite at `.local/codetrack.sqlite`. The Vercel deployment requires MongoDB. If a configured MongoDB connection fails, startup stops.

## Architecture

| Layer | Responsibility |
| --- | --- |
| [React 19 client](client/main.jsx) | Renders the dashboard, practice sessions and progress views. [The API client](client/api.js) sends requests to the same origin. esbuild bundles the JavaScript and CSS. |
| [Node.js and Express 5](server/app.js) | Validates requests, checks record ownership and handles attempts, notes and reviews. [Authentication](server/auth.js) uses salted scrypt password hashes and HTTP-only session cookies. |
| [Learning logic](server/learning.js) | Computes recommendations, review dates and progress from attempt history and review actions. |
| [MongoDB storage](server/store.js) | Uses the official Node.js driver. Students share the catalogue, while attempts, notes, reviews and sessions are indexed by owner. |

For example, pausing a timer sends the attempt version to `POST /api/attempts/:id`. If another tab already changed the attempt, the API returns `409 Conflict` so the older tab can reload without overwriting the newer state.

## Testing

```sh
npm test
```

This builds the client and runs the Node.js test suite. Check the skipped count. To include MongoDB integration, set `TEST_MONGODB_URI` in your shell before running the tests. The test command does not load `.env`.

```powershell
# PowerShell, with a local MongoDB test server running
$env:TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/codetrack_test'
npm test
```

Use a test server where the runner can create and drop a uniquely named temporary database.

- [API tests](tests/api.test.js) exercise registration, account isolation, validation, conflicting writes, saved notes and review scheduling against SQLite and, when configured, MongoDB.
- [Learning tests](tests/learning.test.js) check interval changes, scoring, streaks, time zones and pause handling.
- [Browser tests](tests/browser.test.js) use an isolated SQLite database and headless Chrome or Chromium. They cover lost connections, timer recovery, notes, revision, keyboard controls and mobile layouts. Set `CHROME_PATH` if the browser is installed outside the detected locations.

## Developing with Code0

I used the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) throughout development. I switched modes depending on whether I was exploring the project, reviewing a screen or running tests.

| Activity | How I used Code0 | Independent checks and results |
| --- | --- | --- |
| Understanding the codebase | Graph view made it easier to move between related files and decide where a change belonged. | Following a pause request from the [practice form](client/practice.jsx) to the [API](server/app.js) shows where elapsed time is saved. The browser test confirms that a paused attempt survives a reload. |
| Choosing a frontend design | I explored design suggestions, picked the ones that suited the app and implemented them in React. | The screenshots above show the result. The browser test checks that a student can finish an attempt and save notes on the same screen. |
| Debugging the sign-up screen | Code0 flagged an abrupt jump to the left when I selected **Create an account** and suggested checking the password suggestions. | I reviewed the form code and found that the password suggestions appeared during the transition. I removed the suggestions and repeated the sign-up flow. The button stayed horizontally aligned in my retest. |
| Testing the backend | I used Code0 to run the backend tests and reviewed the results. | The API suite passed its account isolation and conflicting update checks. It verified a `404` for another student’s attempt and a `409` for an outdated write. |

## Known limitations

- Students solve problems on LeetCode and report their own results. CodeTrack does not execute submissions or sync LeetCode history.
- The starter catalogue has 32 questions. Top 10, 30 and 100 filters can return fewer results depending on the topic.
- The form can still shift vertically when registration adds the name field and password length hint.
- Hosted checks have covered page loading, database readiness and unauthenticated API access. The complete signed-in practice flow has been tested locally and still needs verification on the deployed site.
