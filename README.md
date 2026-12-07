# Playwright Enterprise Showcase

[![PR checks](https://github.com/zuhairradzi/playwright-enterprise-showcase/actions/workflows/pr.yml/badge.svg?branch=main)](https://github.com/zuhairradzi/playwright-enterprise-showcase/actions/workflows/pr.yml)
[![Nightly regression](https://github.com/zuhairradzi/playwright-enterprise-showcase/actions/workflows/nightly.yml/badge.svg?branch=main)](https://github.com/zuhairradzi/playwright-enterprise-showcase/actions/workflows/nightly.yml)
[![Allure report](https://img.shields.io/badge/Allure-report-orange)](https://zuhairradzi.github.io/playwright-enterprise-showcase/)
[![Playwright](https://img.shields.io/badge/Playwright-1.65.2-2EAD33)](https://playwright.dev)

## Purpose

A **small-scale, full-shape** test automation framework in Playwright + TypeScript.

A beginner "kickstart" project is one spec file with hard-coded URLs, passwords and sleeps, and no reports.
This repo shows what the same tests look like in an enterprise framework: every layer a mature team has,
each kept small enough to read in a minute (no file over ~150 lines), with a short **WHY** comment at the top.

It tests only public practice systems:

| Area   | System                                                        | What we test                             |
| ------ | ------------------------------------------------------------- | ---------------------------------------- |
| UI     | [Sauce Demo](https://www.saucedemo.com)                       | login, catalogue, cart, checkout         |
| API    | [Restful Booker](https://restful-booker.herokuapp.com)        | auth, booking CRUD, health               |
| Hybrid | [Restful Booker Platform](https://automationintesting.online) | rooms and contact messages, via UI + API |

House rules baked in: page objects never assert · test data from factories, never inline · every API call logged
as curl in the report · smoke under 3 minutes on every PR · secrets only from `.env` / CI secrets · a failing test
attaches screenshot, trace, video and console log · retries only for infrastructure failures.

Teaching with this repo? See the [Instructor Guide](INSTRUCTOR_GUIDE.md): setup before class, demo scripts,
what to point at in each file, student questions and troubleshooting.

## Architecture

```mermaid
flowchart TD
  CFG["config/<br/>ENV + .env + zod validation, reporters"] --> FIX
  TD["test-data/<br/>JSON + CSV per ENV"] --> DATA["data/<br/>loaders, factories"]
  FIX["fixtures/<br/>build pages + clients per test,<br/>Allure labels, retry policy, evidence"]
  FIX --> PAGES["pages/<br/>locators + actions, never assert"]
  FIX --> API["api/<br/>clients, zod contracts, curl logging"]
  DATA --> SPECS
  PAGES --> SPECS["tests/ (specs) + features/ (Gherkin)<br/>intent + assertions"]
  API --> SPECS
  SPECS --> REP["reports<br/>console summary, HTML, Allure, JUnit, traces"]
  REP --> CI[".github/workflows/<br/>PR smoke · nightly sharded regression · manual"]
```

Read it top to bottom: configuration decides **where** and **how**; fixtures hand each test fresh pages and clients;
specs only say **what** should happen; every run produces the same set of reports, locally and in CI.

## Quick start

Prerequisites: Node.js 24 LTS (see `.nvmrc`; minimum 22.22.1) and Git.

```powershell
npm ci
```

```powershell
npx playwright install
```

```powershell
Copy-Item .env.example .env
```

Then fill in `.env` with the demo credentials each practice site publishes. `npm ci` also installs the
pre-commit hook.

## Running the suites

### Locally

| Command                   | Runs                                                   |
| ------------------------- | ------------------------------------------------------ |
| `npm run test:smoke`      | `@smoke` on Chromium, API, hybrid and BDD: the PR gate |
| `npm run test:regression` | `@regression` on every project (3 browsers + API + …)  |
| `npm run test:ui`         | `@ui` on Chromium, Firefox and WebKit                  |
| `npm run test:api`        | `@api`, no browser                                     |
| `npm run test:hybrid`     | `@hybrid`: API + UI on the same system                 |
| `npm run test:bdd`        | `@bdd` Gherkin scenarios                               |
| `npm test`                | everything                                             |
| `npm run report`          | open the Playwright HTML report                        |
| `npm run report:allure`   | build and open the Allure report                       |
| `npm run lint`            | ESLint + Prettier check                                |
| `npm run format`          | Prettier: fix formatting everywhere                    |
| `npm run typecheck`       | strict TypeScript                                      |

Pick an environment with `ENV` (default `dev`):

```powershell
$env:ENV = "staging"; npm run test:smoke; Remove-Item Env:ENV
```

Values are read in this order, highest first: real environment variables (CI secrets) → `.env.<ENV>` → `.env` →
`config/environments.ts`. A missing or invalid setting fails before any browser opens, with a message saying what to fix.

Open a trace from a failed test (the path is printed with the failure, or click it in the HTML report):

```powershell
npx playwright show-trace test-results/<test-folder>/trace.zip
```

### In CI (GitHub Actions)

Every job runs in the official Playwright Docker image, so CI has exactly the browsers this version expects.

| Workflow      | When                                  | What                                                                                                |
| ------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `pr.yml`      | every push and pull request to `main` | cached install, lint, typecheck, `@smoke`; HTML report always, traces/screenshots/videos on failure |
| `nightly.yml` | 02:00 Malaysia time, or Run workflow  | `@regression` sharded over 3 machines; one merged HTML report + Allure with history on GitHub Pages |
| `manual.yml`  | Actions → Manual run → Run workflow   | choose environment, suite tag and browser from drop-downs                                           |

Published reports: [Allure](https://zuhairradzi.github.io/playwright-enterprise-showcase/) ·
[Playwright HTML](https://zuhairradzi.github.io/playwright-enterprise-showcase/playwright-report/).

One-time GitHub settings (repository → Settings):

1. **Secrets and variables → Actions → New repository secret**: `SAUCE_PASSWORD`, `BOOKER_USERNAME`,
   `BOOKER_PASSWORD`, `PLATFORM_ADMIN_USERNAME`, `PLATFORM_ADMIN_PASSWORD`.
2. **Pages → Source: GitHub Actions.**
3. **Actions → General:** allow actions created by GitHub; keep workflow permissions read-only.

## Folder-by-folder guide

| Folder / file                                                  | What lives there                                                                                                                             |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `config/`                                                      | `environments.ts` (URLs per ENV), `env.ts` (loads `.env`, validates with zod), `reporting.ts` (all reporters), `paths.ts`, `global-setup.ts` |
| `test-data/`                                                   | plain JSON/CSV a tester can edit; `env/<ENV>/` overrides (JSON merged, CSV replaced)                                                         |
| `data/`                                                        | typed loaders that validate `test-data/`; factories (`booking`, `customer`, `room`, `contact-message`) with defaults + overrides             |
| `fixtures/`                                                    | `test.extend`: `base` (Allure labels, retry analyzer), `evidence` (console log on failure), `ui`, `api`, `hybrid`                            |
| `pages/`                                                       | page objects for Sauce Demo, `components/` (header), `platform/` (hybrid site); `@step` actions, no assertions                               |
| `api/`                                                         | `base-api.client.ts` (report step, curl attachment, status + schema contract, gateway retry); clients + zod schemas per system               |
| `tests/setup/`                                                 | logs in once and saves the session for the UI projects                                                                                       |
| `tests/ui/`, `tests/api/`, `tests/hybrid/`                     | plain Playwright specs: intent + assertions only                                                                                             |
| `features/`                                                    | Gherkin `.feature` files (`ui/`, `api/`) and thin step definitions in `steps/` on the same fixtures                                          |
| `reporters/`                                                   | `summary.reporter.ts`: short end-of-run summary (also the GitHub job summary)                                                                |
| `utils/`                                                       | `curl.ts` (curl + secret masking), `step.ts` (`@step` decorator), `tags.ts`                                                                  |
| `.github/`                                                     | `workflows/` (PR, nightly, manual) and `actions/setup/` (shared Node + `npm ci`)                                                             |
| `.husky/`                                                      | pre-commit hook: lint-staged + typecheck                                                                                                     |
| `playwright.config.ts`                                         | projects (browsers, API, hybrid, BDD), retries, evidence settings                                                                            |
| `allurerc.mjs`                                                 | Allure report: name, failure categories, epic → feature → story tree, history file                                                           |
| `eslint.config.mjs`, `lint-staged.config.mjs`, `tsconfig.json` | lint rules, pre-commit file rules, strict TypeScript                                                                                         |
| `.env.example`                                                 | template for local secrets; the real `.env` is git-ignored                                                                                   |

Generated and git-ignored: `.features-gen/` (by `bddgen` in every test script), `.auth/` (saved session),
`test-results/`, `playwright-report/`, `blob-report/`, `allure-results/`, `allure-report/`, `allure-history/`, `reports/`.

## How the layers work together

- **UI login once.** The `setup` project logs in and saves the session; browser projects load it, so tests start on a
  logged-in page. Only the login tests start logged out.
- **API layer.** Specs ask for a client fixture (`bookingClient`) and never call `request.post` themselves. Each call
  becomes a report step with a curl attachment (passwords and tokens masked), and its status and response shape are
  checked against a zod schema. Clients check the contract; specs check the behaviour.
- **Hybrid.** On the Restful Booker Platform the API does fast setup and clean-up, the UI does the user journey:
  create a room via API → see it in the admin UI; send a message in the UI → find it via API. The admin login happens
  through the API and is handed to the browser as a cookie.
- **Data-driven.** One test per row of `users.json`, `products.csv` and `bookings.json`, with titles built from the data.
- **BDD.** `playwright-bdd` turns Gherkin into normal Playwright tests (`bdd-ui`, `bdd-api` projects). Steps reuse the
  same fixtures, so BDD and specs share one framework, one report and one pipeline. `.features-gen/` is git-ignored
  and regenerated by every test script; a step without a definition fails generation.
- **Reports.** One run feeds a console summary, the Playwright HTML report, Allure (automatic epic/feature/story/severity
  labels, environment, failure categories, history) and JUnit XML for CI.

## Code quality: formatting, linting, pre-commit

| Java world | Here                    | What it enforces                                                                                               |
| ---------- | ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| Spotless   | **Prettier**            | one code style; `npm run format` applies it, `npm run lint` checks it                                          |
| Checkstyle | **ESLint**              | no hard waits, no `.only`/`.skip`, no floating promises, no `process.env` in tests, specs import from fixtures |
| —          | **TypeScript (strict)** | typos in locators, data and config fail at `npm run typecheck`                                                 |

The **pre-commit hook** (`.husky/pre-commit`, installed by `npm ci`) runs on every `git commit`:
ESLint `--fix` and Prettier `--write` on the staged files only, then the full typecheck. Fixable issues are fixed and
re-staged; real errors block the commit. CI runs the same checks again, so `--no-verify` cannot sneak anything into `main`.

## Flaky-test policy

A flaky test is a bug: in the test, the product or the infrastructure. It is never silenced.

1. **Prevent.** Auto-waiting and web-first assertions only; `waitForTimeout` is a lint error. Unique data per test.
2. **No retries locally.** A failure fails at once, so you see it.
3. **One retry on CI, for infrastructure only.** `fixtures/retry-analyzer.ts` is the Playwright version of TestNG's
   `RetryAnalyzer`: when a test fails, the error is classified. Network errors (`net::ERR_…`, `ECONNRESET`, …),
   gateway errors (502/503/504) and a page that never loads are infrastructure, so the retry may run. An assertion
   failure or a test bug is not: the retry stops at once with "Retry refused by the flaky-test policy" and the first error.
   _Why:_ retrying real failures until they pass hides bugs behind a green "flaky" label.
4. **Retry the call, not the test, where possible.** The API client retries gateway errors per request (3 attempts),
   each attempt visible in the report.
5. **Make flakiness visible.** The console summary counts flaky tests, retried tests carry an "infrastructure retry"
   annotation, and Allure groups failures into categories (gateway errors, setup, contract, timeouts, assertions).
6. **Fix, don't pad.** A test that is flaky for non-infrastructure reasons gets its cause fixed (wait for the right
   state, make data unique). Never add sleeps or retries to make it pass.

## Parallel safety

Every test may run in any order, in any worker, at the same time as any other (`fullyParallel: true`). That holds because:

- **Fresh objects per test.** Pages, clients and the BDD `world` are test-scoped fixtures; nothing is shared between tests.
- **Unique data.** Factories add random parts (booking last names, room names, message subjects), so parallel tests,
  and other people using the same public sites, never collide.
- **Own data, own clean-up.** Each test creates what it needs through the API and deletes it in `afterEach` (or in
  fixture teardown), even when it fails.
- **Find your data by its unique key**, never by position or by counting everything ("the inbox has 3 messages" breaks
  as soon as another test or user sends one).
- **Shared state is read-only.** The saved login session is written once by the `setup` project before any UI test
  starts, then only read.
- **Module-level lists are safe.** A clean-up list in a spec file lives in one worker, and a worker runs one test at a time.
- **Proved, not assumed.** Suites were run with `--repeat-each` and 6 workers; the nightly runs sharded on 3 machines.

## Kickstart repo vs this repo

| Topic     | Kickstart repo                    | This repo                                                                |
| --------- | --------------------------------- | ------------------------------------------------------------------------ |
| Locators  | copied into every test, CSS/XPath | once per page object, by role, label or test id                          |
| Waits     | `waitForTimeout(3000)`            | auto-waiting + web-first assertions; sleeps are a lint error             |
| Data      | inline strings in the test        | JSON/CSV per environment, zod-validated, factories with unique values    |
| Config    | URLs hard-coded                   | one `ENV` switch, `.env` files, validated before any browser opens       |
| API       | raw `request.post` in tests       | typed clients, schema contracts, every call logged as curl               |
| BDD       | a separate Cucumber setup         | Gherkin on the same fixtures, report and pipeline                        |
| Reporting | terminal text                     | summary, HTML, Allure (labels, categories, history), JUnit, traces       |
| Parallel  | one test at a time, shared state  | fully parallel, sharded on CI, isolated data and clean-up                |
| CI/CD     | "works on my machine"             | PR smoke gate, nightly sharded regression, manual runs, reports on Pages |
| Secrets   | passwords typed into the test     | `.env` locally, GitHub Secrets in CI, masked in every report             |

## Licence

MIT © Zuhair Radzi
