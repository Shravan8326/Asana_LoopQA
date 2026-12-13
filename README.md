# Asana Kanban – Data-Driven Playwright Tests

![Playwright tests](https://github.com/Shravan8326/Asana_LoopQA/actions/workflows/playwright.yml/badge.svg)

Playwright + TypeScript tests for the [Asana-like demo app](https://create-asana-like-pr-39y5.bolt.host/).
Every scenario lives in **one JSON file**. A single test body runs once per row, so a new scenario
is a new JSON row and needs no new code.

## What is tested

Each test logs in, opens a project, checks that a task is in the expected column, and checks the
task's tags.

| ID   | Project            | Task                          | Column      | Tags                   |
| ---- | ------------------ | ----------------------------- | ----------- | ---------------------- |
| TC-1 | Web Application    | Implement user authentication | To Do       | Feature, High Priority |
| TC-2 | Web Application    | Fix navigation bug            | To Do       | Bug                    |
| TC-3 | Web Application    | Design system updates         | In Progress | Design                 |
| TC-4 | Mobile Application | Push notification system      | To Do       | Feature                |
| TC-5 | Mobile Application | Offline mode                  | In Progress | Feature, High Priority |
| TC-6 | Mobile Application | App icon design               | Done        | Design                 |

## Quick start

Requires Node.js 20 or later.

```bash
npm install
npx playwright install
npm test                 # all 6 cases on Chromium, Firefox and WebKit
npm run test:chromium    # Chromium only
npm run test:headed      # watch it run
npm run report           # open the HTML report
```

## Project structure

```
data/board-cases.json        The scenarios (the only file to edit to add a case)
src/data/boardCases.ts       Loads the JSON and validates every row before any test runs
src/pages/LoginPage.ts       Login form
src/pages/BoardPage.ts       Sidebar, columns, cards and tags
src/fixtures.ts              `boardPage` fixture: logs in, then hands the test a ready board
src/config/env.ts            Base URL and credentials (environment variables with demo defaults)
tests/board.spec.ts          One loop that turns each JSON row into a test
playwright.config.ts         Browsers, retries, reporters, traces
.github/workflows/           CI: type-check, lint, format check, tests, HTML report artifact
```

## How it works

1. `loadBoardCases()` reads `data/board-cases.json` and checks every row: required fields, a known
   column name, non-empty tags, unique IDs. A bad row fails straight away with a message that
   names it.
2. `board.spec.ts` groups rows by project and creates one test per row. The test title is built
   from the data, so the report reads like the spec.
3. The `boardPage` fixture logs in fresh for every test, as the brief requires, and waits until
   the board is shown.
4. Each test opens the project and finds the card **inside the expected column**. A card that is on
   the board but in a different column fails the test.
5. Tags are compared as an **exact, ordered list**, so a missing tag and an unexpected extra tag
   both fail.

## Adding a scenario

Add a row to `data/board-cases.json`:

```json
{
  "id": "TC-7",
  "project": "Web Application",
  "task": "API integration",
  "column": "Review",
  "tags": ["Feature", "High Priority"]
}
```

No code changes are needed.

## Configuration

Defaults are the public demo values from the assignment. Override them with environment variables
or a `.env` file (see `.env.example`):

| Variable       | Purpose                       |
| -------------- | ----------------------------- |
| `BASE_URL`     | App URL                       |
| `APP_USERNAME` | Login username                |
| `APP_PASSWORD` | Login password                |
| `CASES_FILE`   | Run a different scenario file |

Run one project's cases by tag:

```bash
npx playwright test --grep @mobile-application
```

## Design decisions

- **JSON plus validation instead of a TS array:** the data stays separate from the code, and a typo
  is reported clearly instead of showing up as a locator timeout.
- **Page objects plus a fixture:** locators live in one place, and the test reads as three steps.
- **User-facing locators scoped by structure:** the app has no `data-testid` attributes, so the
  tests find elements by role and heading text, not by Tailwind utility classes that change with
  styling. With test IDs this would be simpler and more robust.
- **No fixed waits:** every wait is a web-first assertion that retries until the UI is ready. ESLint
  enforces this (`playwright/no-wait-for-timeout`).
- **Fresh login per test:** this follows the brief. For a large suite I would log in once and reuse
  the session with `storageState`.
- **TypeScript pinned to 5.9:** the newest TypeScript is not yet supported by `typescript-eslint`,
  so the project uses the latest version the whole toolchain supports.
