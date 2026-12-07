# Instructor Guide

This guide is for me, Zuhair, as the trainer. It is not for students.
It says how to set up, run and show this repo in class, and what to say.
Everything here points at files that really exist in this repo.

Contents:

1. [Purpose](#1-purpose)
2. [Laptop setup before class](#2-laptop-setup-before-class)
3. [How to run the tests](#3-how-to-run-the-tests)
4. [How to show the results](#4-how-to-show-the-results)
5. [Component guide](#5-component-guide)
6. [Demo scripts](#6-demo-scripts)
7. [Live-demo safety](#7-live-demo-safety)
8. [Likely student questions](#8-likely-student-questions)
9. [Troubleshooting](#9-troubleshooting)

---

## 1. Purpose

My students build a **Kickstart** project in class: one spec file, hard-coded URL and password,
maybe a `waitForTimeout(3000)`, and no report. That is the right way to start.

This repo shows **where that project goes** in a company. It tests the same kind of things
(login, cart, a booking API), but with every layer a real team adds:
config per environment, page objects, fixtures, test data files, API clients, BDD, reports, CI and quality gates.
Each file is small (under ~150 lines) and starts with a **WHY** comment, so a beginner can read it in one minute.

The message to students is simple:

> "You do not need all of this on day one. But this is what you will see in your first job.
> Every layer here solves a problem the Kickstart version has."

**When to show it**

| Moment                      | Length      | What to use                                                                          |
| --------------------------- | ----------- | ------------------------------------------------------------------------------------ |
| End of every class (P1–P5)  | 3–5 minutes | one "where this goes" moment ([section 6c](#c-one-where-this-goes-moment-per-class)) |
| A class with spare time     | 5 minutes   | the "Kickstart vs Enterprise" demo ([6a](#a-5-minute-kickstart-vs-enterprise-demo))  |
| End of P5 (end of the path) | 15 minutes  | the full walkthrough ([6b](#b-15-minute-full-walkthrough-end-of-p5))                 |

---

## 2. Laptop setup before class

Do this once on the teaching laptop, then the smoke run before every class.

**1. Clone the repo**

```powershell
git clone https://github.com/zuhairradzi/playwright-enterprise-showcase.git
```

```powershell
cd playwright-enterprise-showcase
```

**2. Check Node.** The repo wants Node 24 (`.nvmrc`), minimum 22.22.1 (`package.json` → `engines`).

```powershell
node --version
```

Expected: `v24.x.x`. If not, install Node 24 LTS from nodejs.org, or with nvm-windows: `nvm install 24` then `nvm use 24`.

**3. Install the locked dependencies.** `npm ci` installs exactly what `package-lock.json` says, and also installs the pre-commit hook.

```powershell
npm ci
```

**4. Install the browsers** (Chromium, Firefox, WebKit for this Playwright version).

```powershell
npx playwright install
```

**5. Create `.env` from the template.** `.env` is git-ignored. Only `.env.example` is committed.

```powershell
Copy-Item .env.example .env
```

Open `.env` and fill in the demo credentials. Each practice site shows them on its own page:
Sauce Demo on its login page, Restful Booker in its API docs, the Restful Booker Platform on its home page.
Leave `ENV=dev`.

**6. One-minute smoke run** to confirm everything is green:

```powershell
npm run test:smoke
```

Expected: the summary at the end says `PASSED`, about 12 tests, 0 failed, in well under a minute of test time.

**If a practice site is down**

These are free public sites. Sometimes one is slow or down (Restful Booker on Heroku is the usual one).

- Open the site in a browser. If it does not load, it is not my laptop.
- Run only the parts that do not need it. Sauce Demo down → `npm run test:api`. Restful Booker down → `npm run test:ui`.
- Gateway errors (502/503/504) are retried by the API client up to 3 times, so a short hiccup usually passes by itself.
- If the class depends on it, use the backup report and trace ([section 7](#7-live-demo-safety)) and say:
  "This is real life. Test environments go down. That is why we keep evidence."

---

## 3. How to run the tests

Every `test:*` script (except `test:hybrid`, which has no Gherkin) first runs `bddgen`, which turns the `.feature` files
into Playwright tests in `.features-gen/`. Times below are from my laptop on home Wi-Fi; they move with the practice sites.

| Script                    | What it runs                                                     | Rough time            | When I use it in class                                   |
| ------------------------- | ---------------------------------------------------------------- | --------------------- | -------------------------------------------------------- |
| `npm run test:smoke`      | `@smoke` on Chromium + API + hybrid + BDD projects (the PR gate) | ~20 s (12 tests)      | 10 minutes before class; live as "this runs on every PR" |
| `npm run test:api`        | `@api`: Restful Booker, no browser                               | ~15 s (18 tests)      | API class: "no browser, so it is fast"                   |
| `npm run test:ui`         | `@ui` on Chromium, Firefox and WebKit                            | ~1–1.5 min (61 tests) | showing 3 browsers in the list output                    |
| `npm run test:hybrid`     | `@hybrid`: API + UI on automationintesting.online                | ~15 s (2 tests)       | API + UI together                                        |
| `npm run test:bdd`        | `@bdd`: the Gherkin scenarios in `features/`                     | ~15–20 s (15 tests)   | BDD question, or comparing with plain specs              |
| `npm run test:regression` | `@regression`: everything, all projects                          | ~1.5 min (81 tests)   | before a 15-minute walkthrough, to have fresh reports    |
| `npm test`                | every test (same set as regression today)                        | same as regression    | rarely; I prefer a tag                                   |
| `npm run report`          | opens the last Playwright HTML report                            | seconds               | after every live run                                     |
| `npm run report:allure`   | builds and opens the Allure report                               | ~10 seconds           | reporting class, managers' view                          |
| `npm run lint`            | ESLint + Prettier check                                          | ~10 seconds           | quality gates: "CI runs this first"                      |
| `npm run typecheck`       | strict TypeScript, no output files                               | ~5 seconds            | quality gates                                            |
| `npm run format`          | Prettier fixes formatting in every file                          | seconds               | after editing live                                       |
| `npm run bdd:gen`         | only `bddgen` (regenerates `.features-gen/`)                     | seconds               | before `npx playwright test` or UI mode with BDD         |

**Other ways to run** (run `npm run bdd:gen` once first if you use `npx playwright` directly):

Run one test file. The `setup` project (saved login) runs first by itself, because the browser projects depend on it.

```powershell
npx playwright test tests/ui/cart.spec.ts --project=chromium
```

Run by tag:

```powershell
npx playwright test --grep @smoke
```

Headed, so students see the browser:

```powershell
npx playwright test tests/ui/checkout.spec.ts --project=chromium --headed
```

UI mode (my favourite for class: test tree, watch mode, time-travel through each step):

```powershell
npx playwright test --ui
```

Debug mode (Playwright Inspector, step one action at a time):

```powershell
npx playwright test tests/ui/login.spec.ts --project=chromium --debug
```

A single browser:

```powershell
npx playwright test --grep @ui --project=firefox
```

The same suite against another environment (`dev` or `staging`, from `config/environments.ts`):

```powershell
$env:ENV = "staging"; npm run test:smoke; Remove-Item Env:ENV
```

Any npm script also takes extra Playwright options after `--`, for example `npm run test:smoke -- --headed`.

---

## 4. How to show the results

**Playwright HTML report**

```powershell
npm run report
```

It opens in the browser. Point at: the filter by project (chromium, api, hybrid, bdd-ui…), the tags on each test,
and inside one test the named steps (`LoginPage.login`, `POST /booking`). An API test has a `curl` attachment:
copy it, paste it in a terminal, and the same request runs again. Passwords and tokens are masked.

**A trace in the trace viewer**

Locally a trace is kept only for a failed test. For a demo I record one on purpose:

```powershell
npx playwright test tests/ui/checkout.spec.ts --project=chromium --trace on
```

Then `npm run report`, open the test, click the trace. Or open the file directly:

```powershell
npx playwright show-trace test-results/<test-folder>/trace.zip
```

What to point at in the trace viewer:

- **Actions** (left): every click and fill, with how long it took and the locator used.
- **Before / After** snapshots (top tabs): the page just before and just after the action. "This is time travel."
- **Network**: every request the page made. Good for "the button worked but the API returned 500".
- **Console**: browser errors. Our framework also attaches the console log to every failed test.
- **Source**: the exact line of test code for the selected action.

**Allure report**

```powershell
npm run report:allure
```

This builds `allure-report/` from `allure-results/` and opens it. Point at: the **Behaviors** tree
(epic → feature → story, set by `fixtures/base.fixtures.ts`), **severity** (`@smoke` tests are critical),
the **environment** box (ENV, URLs, commit, Playwright version), **Categories** for failures
(gateway errors, missing secret, contract broken, assertion failed; defined in `allurerc.mjs`), and the **trend** after a few runs.

**GitHub Actions and published reports**

- All runs: https://github.com/zuhairradzi/playwright-enterprise-showcase/actions
- Click a run → the **summary page** shows the console summary from `reporters/summary.reporter.ts`.
- Scroll down to **Artifacts**: `playwright-report` (always) and `failure-evidence` (traces, screenshots, videos, only when something failed).
- The nightly run publishes to GitHub Pages (after its first successful run):
  - Allure: https://zuhairradzi.github.io/playwright-enterprise-showcase/
  - Playwright HTML: https://zuhairradzi.github.io/playwright-enterprise-showcase/playwright-report/
- The badges at the top of `README.md` show PR checks and nightly status at a glance.

---

## 5. Component guide

For each layer: what it is, why companies do it, which file to open, what to point at,
and the Kickstart version it replaces.

### Config & environments

- **What it is:** one place that says which URLs to test and where secrets come from. Switch `ENV` and the whole suite points somewhere else.
- **Why companies do it:** the same tests must run on dev, staging and UAT without editing code.
- **Open:** `config/environments.ts`, then `config/env.ts`, then `.env.example`.
- **Point at:** the `environments` object (URLs per ENV, no secrets); in `env.ts` the zod schema and the `secret()` function with its clear "Missing secret" message; in `.env.example` the empty values.
- **Kickstart version:** `await page.goto('https://www.saucedemo.com')` and the password typed into the test.

### Fixtures

- **What it is:** a test asks for what it needs (`{ loginPage, cartPage }`) and Playwright builds a fresh one for every test.
- **Why companies do it:** no `new` and no shared state in tests, so tests can run in parallel safely.
- **Open:** `fixtures/ui.fixtures.ts`, then `fixtures/base.fixtures.ts`.
- **Point at:** `withEvidence.extend<UiFixtures>({...})`, each fixture is one line; the chain `base` → `evidence` → `ui` / `api` / `hybrid`; in `base` the auto fixtures that add Allure labels and the retry policy to every test.
- **Kickstart version:** `const loginPage = new LoginPage(page)` at the top of every test, or no page object at all.

### Page objects & components

- **What it is:** one class per screen, holding its locators and actions. A component is a part shown on many screens (the header).
- **Why companies do it:** when the UI changes, you fix one file, not forty tests.
- **Open:** `pages/login.page.ts`, then `pages/components/header.component.ts`.
- **Point at:** locators by test id and role (`getByTestId('username')`, `getByRole('button', { name: 'Login' })`); `@step` on actions so they appear by name in reports; and **no `expect` anywhere**: page objects never assert, the test does.
- **Kickstart version:** `page.locator('#user-name')` copied into every test.

### Auth storageState

- **What it is:** log in once per run, save the browser session to a file, and start every UI test already logged in.
- **Why companies do it:** logging in through the UI in every test is slow and makes every test fail when only login is broken.
- **Open:** `tests/setup/auth.setup.ts`, then `playwright.config.ts` (`uiProject` function).
- **Point at:** `page.context().storageState({ path: STANDARD_USER_STATE })`; `dependencies: ['setup']` in the config; in `tests/ui/login.spec.ts` the line `test.use({ storageState: { cookies: [], origins: [] } })`, because the login test must start logged out. `.auth/` is git-ignored: a session is a secret.
- **Kickstart version:** every test starts with the same 3 login lines.

### Test data & factories

- **What it is:** test data lives in JSON/CSV files a tester can edit; factories build valid objects with unique values.
- **Why companies do it:** add a row, get a new test, no code change; unique data means parallel tests never clash.
- **Open:** `test-data/users.json`, then `tests/ui/login.spec.ts`, then `data/factories/customer.factory.ts`.
- **Point at:** in `users.json` one entry per user, with `"tags": ["@smoke"]` on the standard user; the `for` loop in the spec, one test per user; `customerFactory.build({ postalCode: '' })` overrides only the field the test is about; `randomUUID()` for uniqueness. `test-data/env/staging/` overrides data per environment.
- **Kickstart version:** `'standard_user'` and `'John'` written inline in the test.

### API clients & schema validation

- **What it is:** a typed client per API. Every call is a report step, logged as curl, and checked against a contract (status + zod schema).
- **Why companies do it:** when the API breaks its promise, you get a clear error saying what and where, not a strange failure 20 lines later.
- **Open:** `api/base-api.client.ts`, then `api/restful-booker/schemas.ts`, then `tests/api/booking-crud.spec.ts`.
- **Point at:** the WHY comment at the top (3 numbered points); `sendForJson(call, status, schema)`; `GATEWAY_ERRORS` and `MAX_ATTEMPTS` (retry the call, not the test); in the spec only business checks, and `guestBookingClient` (no token) to prove the API refuses.
- **Kickstart version:** `await request.post('https://…/booking', { data: {...} })` inside the test, and `expect(res.status()).toBe(200)` only.

### Hybrid tests

- **What it is:** one test uses the API and the UI of the same system: API for fast setup and clean-up, UI for what the user really sees.
- **Why companies do it:** UI-only setup is slow and flaky; API-only tests never see the screen.
- **Open:** `tests/hybrid/rooms.spec.ts`, then `tests/hybrid/contact-message.spec.ts`.
- **Point at:** `roomClient.create(roomFactory.build(...))` → `adminRoomsPage.open()` → `expect(row).toBeVisible()`; the `afterEach` that deletes the room through the API even when the test fails; in the contact test `expect.poll`, waiting for the message to arrive without a sleep. In `fixtures/hybrid.fixtures.ts`: the admin logs in through the API and the token is given to the browser as a cookie.
- **Kickstart version:** click through 5 admin screens to create a room, and never delete it.

### BDD features & steps

- **What it is:** scenarios in plain-English Gherkin (`Given / When / Then`), turned into normal Playwright tests by `playwright-bdd`.
- **Why companies do it:** business analysts and product owners can read and review the scenarios.
- **Open:** `features/ui/login.feature`, then `features/steps/ui/login.steps.ts`, then `playwright.config.ts` (`bdd-ui`, `bdd-api`).
- **Point at:** `Scenario Outline` + `Examples`, and `@smoke` on one Examples block only; each step is one line calling the **same** page objects and fixtures as the plain specs (`import { expect, test } from '../../../fixtures/ui.fixtures'`). `.features-gen/` is generated on every run and git-ignored.
- **Kickstart version:** a separate Cucumber project with its own runner, its own report and its own copy of the locators.

### Reporting

- **What it is:** one run produces a console summary, an HTML report, an Allure report, JUnit XML, and evidence on failure.
- **Why companies do it:** different readers need different reports: the tester, the team lead, the manager, the CI server.
- **Open:** `config/reporting.ts`, then `allurerc.mjs`, then `reporters/summary.reporter.ts`.
- **Point at:** the WHY comment listing who reads which report; `environmentInfo`; in `allurerc.mjs` the `categories`; in the summary reporter `SMOKE_BUDGET_MS` (smoke must stay under 3 minutes). In `playwright.config.ts` → `use`: `trace`, `screenshot`, `video` on failure.
- **Kickstart version:** green or red text in the terminal, and a screenshot only if you remember.

### CI workflows

- **What it is:** GitHub Actions run the tests on every push, every night and on demand, inside the official Playwright Docker image.
- **Why companies do it:** "works on my machine" is not a release decision; CI is the same machine for everyone.
- **Open:** `.github/workflows/pr.yml`, then `.github/workflows/nightly.yml`, then `.github/workflows/manual.yml`.
- **Point at:** in `pr.yml` lint → typecheck → smoke, and secrets read from `${{ secrets.… }}`; in `nightly.yml` the `matrix: shard: [1, 2, 3]`, the `report` job that merges reports, and the `publish` job to Pages; in `manual.yml` the drop-down `inputs` (env, tag, browser).
- **Kickstart version:** running `npx playwright test` on my laptop before telling the team "it's fine".

### Quality gates

- **What it is:** automatic checks before code is saved to Git: lint, formatting and type checks, plus a strict retry policy.
- **Why companies do it:** bad habits (a sleep, a forgotten `.only`, a typo in a locator) are blocked by the tools, not found in review.
- **Open:** `eslint.config.mjs`, then `.husky/pre-commit`, then `fixtures/retry-analyzer.ts`.
- **Point at:** `'playwright/no-wait-for-timeout': 'error'`; the 2 lines of the pre-commit hook (`npx lint-staged`, `npm run typecheck`); `INFRASTRUCTURE_ERRORS` in the retry analyzer: only network and gateway errors may be retried, an assertion failure never.
- **Kickstart version:** no lint, no hook, and `retries: 3` so red tests turn green by luck.

---

## 6. Demo scripts

### a) 5-minute "Kickstart vs Enterprise" demo

Before: VS Code open on the repo, font zoomed, terminal ready, `npm run test:smoke` already run once today.

| Stop | What I click                                                           | What I say                                                                                                                                              | Takeaway                                   |
| ---- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| 1    | `README.md` → "Kickstart repo vs this repo" table (Markdown preview)   | "Today you wrote the Kickstart version. This is the same kind of test in a company. Each row is a habit."                                               | Same tests, different habits.              |
| 2    | `config/environments.ts`, then `.env.example`                          | "No URL and no password in the tests. One switch, `ENV`, points everything at dev or staging. Secrets live in `.env`, and `.env` never goes to GitHub." | Config and secrets live outside the tests. |
| 3    | `pages/login.page.ts`, then `tests/ui/cart.spec.ts`                    | "The page object knows **how** to click. The test says **what** should happen. If the login button changes, I fix one line here, not forty tests."      | Page objects: change once, fix everywhere. |
| 4    | `test-data/users.json`, then `tests/ui/login.spec.ts` (the `for` loop) | "Each user in this JSON file becomes a test. A tester adds a user without touching code."                                                               | Data outside the code; one row, one test.  |
| 5    | `tests/hybrid/rooms.spec.ts`                                           | "The API creates the room in milliseconds. The UI checks what the admin really sees. Then the API cleans up, even if the test fails."                   | API for speed, UI for truth.               |
| 6    | Terminal: `npm run report`; then the Actions tab on GitHub             | "Every run gives evidence: steps, curl commands, screenshots, traces. And GitHub runs the smoke tests on every change, by itself."                      | Evidence and automation, not "trust me".   |

### b) 15-minute full walkthrough (end of P5)

Before class: run `npm run test:regression` so the HTML and Allure reports are fresh, and record one trace
(`npx playwright test tests/ui/checkout.spec.ts --project=chromium --trace on`).

| Minute | Do                                                                                                         | Say                                                                                                        |
| ------ | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 0–1    | `README.md`: Mermaid architecture diagram                                                                  | "Read it top to bottom: config says where, fixtures build things, tests say what, reports tell the story." |
| 1–3    | `config/environments.ts`, `config/env.ts` (`secret()`), `.env.example`                                     | "If a secret is missing, the test fails with instructions, before any browser opens."                      |
| 3–5    | `pages/login.page.ts`, `fixtures/ui.fixtures.ts`, `tests/ui/cart.spec.ts`                                  | "Page objects never assert. Fixtures give each test fresh objects. That is why tests run in parallel."     |
| 5–6    | `tests/setup/auth.setup.ts` + `dependencies: ['setup']` in `playwright.config.ts`                          | "Log in once, reuse the session. Only the login test logs in through the screen."                          |
| 6–7    | `test-data/users.json`, `data/factories/customer.factory.ts`                                               | "Data in files, unique values from factories."                                                             |
| 7–9    | `api/base-api.client.ts`, `tests/api/booking-crud.spec.ts`                                                 | "Every API call is a step, a curl command and a contract check."                                           |
| 9–10   | `tests/hybrid/rooms.spec.ts`                                                                               | "API + UI on the same system, with clean-up."                                                              |
| 10–11  | `features/ui/login.feature` next to `features/steps/ui/login.steps.ts`                                     | "BDD is a readable layer on the same framework, not a second framework."                                   |
| 11–13  | `npm run report` → a test with steps; the trace viewer; `npm run report:allure` → Behaviors and Categories | "The tester reads the trace. The manager reads Allure."                                                    |
| 13–14  | GitHub: Actions tab → PR checks run → summary and Artifacts; the Allure page on GitHub Pages               | "Smoke on every PR, full regression every night on 3 machines."                                            |
| 14–15  | `eslint.config.mjs` (`no-wait-for-timeout`) and `fixtures/retry-analyzer.ts`                               | "The tools block bad habits. Retries only for the network, never to hide a bug."                           |

Close with: "You do not have to build all of this. Learn one layer at a time. Start with page objects."

### c) One "where this goes" moment per class

I mapped these to the usual order of the Playwright path. Swap them if a class covers different topics.

| Class                       | Open this file                                                     | Say this                                                                                                                | Ask students                                                                                     |
| --------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| P1 (first test, locators)   | `pages/login.page.ts`                                              | "Your locators from today, in a company, live in one class like this. `getByRole` and `getByTestId`, never long XPath." | "If the Login button changes its text, how many files would you edit in your project? And here?" |
| P2 (page objects, fixtures) | `fixtures/ui.fixtures.ts` + `tests/ui/cart.spec.ts`                | "No `new LoginPage(page)` in the test. The test just asks for `loginPage`."                                             | "Why is it dangerous if two tests share the same page object?"                                   |
| P3 (test data, config)      | `test-data/users.json` + `config/environments.ts` + `.env.example` | "Data and URLs live outside the test. Secrets never go to GitHub."                                                      | "Your manager says: run the same tests on staging tomorrow. What do you change?"                 |
| P4 (API testing)            | `tests/hybrid/rooms.spec.ts`                                       | "API to create, UI to check, API to clean up."                                                                          | "Which is faster to create 10 rooms: the API or the UI? Which one does the customer see?"        |
| P5 (reports, CI)            | `.github/workflows/pr.yml` + the Actions tab                       | "Every push runs lint, typecheck and smoke on GitHub, with reports as artifacts."                                       | "A test passes on your laptop but fails in CI. What would you check first?"                      |

### d) "Watch it grow" demo with the git tags

Each tag is one step of the build. Checking out a tag shows the repo exactly as it was then.
Start from a clean tree (`git status` shows nothing to commit). Git says "detached HEAD": that is normal, I am only looking.

```powershell
git status
```

| Tag              | Command                         | What changed                                                                                                       | Open this                    |
| ---------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| pw-b1-skeleton   | `git checkout pw-b1-skeleton`   | `package.json`, `playwright.config.ts`, `config/env.ts` + `environments.ts`, `.env.example`, two first smoke specs | `config/environments.ts`     |
| pw-b2-pom        | `git checkout pw-b2-pom`        | `pages/` (login, inventory, cart, checkout, header component), fixtures, the login setup project                   | `pages/login.page.ts`        |
| pw-b3-data       | `git checkout pw-b3-data`       | `test-data/` JSON + CSV (also per ENV), loaders, factories, data-driven specs                                      | `test-data/users.json`       |
| pw-b4-api-hybrid | `git checkout pw-b4-api-hybrid` | `api/` clients + zod schemas, `tests/api/`, `tests/hybrid/`, `pages/platform/`, curl logging                       | `api/base-api.client.ts`     |
| pw-b5-bdd        | `git checkout pw-b5-bdd`        | `features/` (`.feature` files + steps), `bdd-ui` and `bdd-api` projects                                            | `features/ui/login.feature`  |
| pw-b6-reporting  | `git checkout pw-b6-reporting`  | `config/reporting.ts`, `allurerc.mjs`, summary reporter, `@step` decorator, Allure labels                          | `config/reporting.ts`        |
| pw-b7-ci         | `git checkout pw-b7-ci`         | `.github/workflows/` (PR, nightly sharded, manual), README badges                                                  | `.github/workflows/pr.yml`   |
| pw-b8-quality    | `git checkout pw-b8-quality`    | pre-commit hook, lint-staged, retry analyzer, full README                                                          | `fixtures/retry-analyzer.ts` |

To show exactly what one step added:

```powershell
git diff --stat pw-b3-data pw-b4-api-hybrid
```

Old tags use older dependencies, so this demo is for **reading files**, not running tests.
If I want to run tests at an old tag, run `npm ci` there first.

**At the end, always go back:**

```powershell
git checkout main
```

```powershell
npm ci
```

---

## 7. Live-demo safety

- **10 minutes before class:** `npm run test:smoke`. Green = go. Red = look at the summary; if it is a practice site, switch to the backup.
- **Keep a backup report and trace** outside the repo, made on a good day:

  ```powershell
  npx playwright test tests/ui/checkout.spec.ts --project=chromium --trace on
  ```

  ```powershell
  Copy-Item -Recurse playwright-report $HOME\pw-demo-backup\playwright-report
  ```

  ```powershell
  npm run report:allure
  ```

  ```powershell
  Copy-Item -Recurse allure-report $HOME\pw-demo-backup\allure-report
  ```

  Open the backups without internet:

  ```powershell
  npx playwright show-report $HOME\pw-demo-backup\playwright-report
  ```

  ```powershell
  npx allure open $HOME\pw-demo-backup\allure-report
  ```

  The published Allure page on GitHub Pages is a second backup, if the internet works but a practice site does not.

- **Before screen sharing:** close `.env` and any `.env.*` tab in VS Code, close `.auth/`, and do not open the GitHub **Settings → Secrets** page.
  In VS Code, collapse the file explorer if `.env` is visible. Never run `Get-Content .env` on screen.
- **Make it readable:** VS Code `Ctrl` + `=` to zoom (or set `editor.fontSize` to 20+), terminal font 18+,
  Markdown preview for README tables (`Ctrl` + `Shift` + `V`). Close notifications and other apps.
- **Know the time box.** If something breaks live, say one sentence ("this is why we keep reports"), switch to the backup, move on.

---

## 8. Likely student questions

**"Do I need all this for my first job?"**
No. You need clean page objects, good locators, no sleeps, and Git. The rest you learn on the job. This repo shows you the map, so nothing surprises you.

**"BDD or plain specs?"**
Use BDD when business people really read the scenarios. If only testers read them, plain specs are simpler.
This repo has both on the same framework, so you can see that choosing one is not a big decision.

**"Why API + UI together?"**
The API is fast and exact for setup and clean-up. The UI shows what the customer sees.
Together: fast tests that still check the real screen.

**"Why do tests run on 3 browsers?"**
Customers use Chrome, Firefox and Safari (WebKit). A page can work in one and break in another.
The PR check runs only Chromium to stay fast; the nightly run checks all three.

**"Why not just add retries when a test is flaky?"**
A retry can hide a real bug. Here, only network and gateway errors get a retry (`fixtures/retry-analyzer.ts`). An assertion failure fails at once.

**"Why is the password not in the code?"**
Code goes to GitHub, and many people can read it. Secrets stay in `.env` on your laptop and in GitHub Secrets for CI.

**"Why so many small files?"**
Each file has one job. When something breaks, you know which file to open.

**"How long did this take to build?"**
[PLACEHOLDER: my honest answer]. It was built in 9 steps, one per git tag, so you can see it grow (`git checkout pw-b1-skeleton`).

**"Is Playwright better than Selenium?"**
Both are used in companies. Playwright has auto-waiting, traces and API testing built in. Selenium is older and very common in banks. Learn one well; the ideas (page objects, data, CI) are the same.

---

## 9. Troubleshooting

| Symptom                                                                                | Cause                                                                                                                               | Fix                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Executable doesn't exist at …ms-playwright…`                                          | Browsers not installed for this Playwright version                                                                                  | `npx playwright install`                                                                                                                                                                               |
| `Missing secret SAUCE_PASSWORD…` (or another name)                                     | `.env` missing or the value is empty                                                                                                | `Copy-Item .env.example .env`, then fill in the values                                                                                                                                                 |
| `Unknown ENV "…"` or `Invalid test configuration`                                      | `ENV` set to something other than `dev` / `staging`, or a bad URL override                                                          | Check `ENV` in `.env` and in the terminal: `Remove-Item Env:ENV`                                                                                                                                       |
| Many tests fail with timeouts, `net::ERR_…` or `returned 502/503/504`                  | Practice site slow or down, or bad Wi-Fi                                                                                            | Open the site in a browser; run only the parts that work (`test:api` or `test:ui`); use the backup report                                                                                              |
| UI tests land on the login page / "Products" not found                                 | Saved session in `.auth/` is stale (e.g. setup skipped with `--no-deps` or in UI mode)                                              | Delete `.auth/` and run again without `--no-deps`; in UI mode run the `setup` project first                                                                                                            |
| BDD scenarios missing from the run, or an error about `.features-gen` / a missing step | `.features-gen/` not generated after editing a `.feature` file, or running `npx playwright test` directly                           | `npm run bdd:gen` (all `test:*` scripts do it for you); a "missing step" error means a step has no definition yet                                                                                      |
| `npm run report` says the port is in use                                               | An old report server is still open                                                                                                  | Close the other terminal, or `npx playwright show-report --port 9400`                                                                                                                                  |
| `npx playwright install` or tests fail only on office/campus Wi-Fi                     | Proxy or firewall blocks downloads or the practice sites                                                                            | Use a phone hotspot, or set `$env:HTTPS_PROXY` to the proxy address                                                                                                                                    |
| `allure: command not found` / `'allure' is not recognized`                             | Typed `allure` directly; it is installed in the project, not globally                                                               | Use `npm run report:allure` or `npx allure …` (Allure 3 needs no Java)                                                                                                                                 |
| `npm ci` fails with an engine error                                                    | Node older than 22.22.1                                                                                                             | Install Node 24 (`.nvmrc`)                                                                                                                                                                             |
| `git commit` is blocked                                                                | Pre-commit hook found a lint or type error                                                                                          | Read the message, fix it, commit again (the hook runs on staged files)                                                                                                                                 |
| CI red but local green                                                                 | Missing GitHub Secrets; or a case-sensitive file name (Linux in CI); or a flaky site at that moment; or lint/format not run locally | Open the run → failed step. "Missing secret" → Settings → Secrets and variables → Actions. Otherwise download `failure-evidence`, open the trace, and run `npm run lint` + `npm run typecheck` locally |
| CI says Playwright version mismatch                                                    | `@playwright/test` in `package.json` updated without the Docker image tag                                                           | Keep `mcr.microsoft.com/playwright:v<version>-noble` in the 3 workflows equal to the `package.json` version                                                                                            |
