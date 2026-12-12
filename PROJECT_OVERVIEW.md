# CodeTrack project overview

CodeTrack is a planned DSA practice platform for students preparing for interviews and assessments. A student should be able to choose a question, time an attempt, record help and reasoning, and return for a review selected from their own performance.

**Current state · 2026-12-13** — This workspace contains the specification and project handover documents. There is no runnable application. For feature-by-feature progress, read [BUILD_STATUS.md](BUILD_STATUS.md). For the reasons behind project choices, read [DECISIONS.md](DECISIONS.md). For the last completed work and where to resume, read [SESSION_LOG.md](SESSION_LOG.md).

## Intended architecture

| Part | Responsibility in the requirements | Implementation today |
| --- | --- | --- |
| Student frontend | React is the expected frontend. Students browse topics, attempt questions, take notes, and review progress. | No client entry point or UI. |
| Backend API | Node.js with Express is expected. The server authenticates the student, enforces ownership, validates input, and handles catalogue, attempt, mastery and revision logic. | No server entry point, routes or services. |
| Database | MongoDB is expected. A shared catalogue links questions to topics, patterns and collections. Private attempts, notes, goals and review schedules belong to individual users. | No database configuration, schema, indexes or seed data. |

Section 8 gives the MERN direction. Dependency versions, styling, database library, authentication mechanism, and project layout remain open. Section 11 shows an example directory tree.

## Local setup and commands

| Operation | What can be done in this workspace |
| --- | --- |
| Read the project | Open this folder in a Markdown viewer or editor. In PowerShell, run `Get-Content -Encoding utf8 BUILD_STATUS.md` for the tracker. |
| Install dependencies | No package manifest or lockfile exists. No install command is defined. |
| Configure the environment | No environment variables are defined and no `.env.example` exists. Link the example here when configuration lands. Keep actual credentials out of it. |
| Start the frontend or backend | No entry points, start scripts, or local service addresses exist. |
| Run application tests or a production build | No test runner, tests, or build scripts exist. The first runnable slice should supply its exact commands here. |

## Question-bank workflow

No import or update command exists. The intended workflow is to verify source and permitted use, curate real question metadata and canonical links, then validate and import the records repeatably. Re-importing must preserve one question per identity. Retiring a question must preserve students’ attempts. The catalogue should remain available when external metadata cannot be refreshed. The seed format and import entry point are open. See [requirements §5.4](CodeTrack_Requirements.md).

## Development and handover

1. Start with [AGENTS.md](AGENTS.md) and [the requirements](CodeTrack_Requirements.md). Read the build summary, latest relevant session, and decisions. Compare them with the files for the task.
2. Build one coherent change and run its relevant checks. Record the actual results, including failures or checks that could not run.
3. Update the tracker, append decisions and a dated session entry, and revise this guide when architecture, commands or workflows change. To change an accepted decision, mark it superseded and add a linked replacement.
4. Ask **“Give me the CodeTrack project status.”** The agent checks the documents against the workspace and reports stage, working features, work in progress, remaining work, recent decisions, problems and one next step.
