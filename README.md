# Playwright Enterprise Showcase

[![PR checks](https://github.com/zuhairradzi/playwright-enterprise-showcase/actions/workflows/pr.yml/badge.svg?branch=main)](https://github.com/zuhairradzi/playwright-enterprise-showcase/actions/workflows/pr.yml)
[![Nightly regression](https://github.com/zuhairradzi/playwright-enterprise-showcase/actions/workflows/nightly.yml/badge.svg?branch=main)](https://github.com/zuhairradzi/playwright-enterprise-showcase/actions/workflows/nightly.yml)
[![Allure report](https://img.shields.io/badge/Allure-report-orange)](https://zuhairradzi.github.io/playwright-enterprise-showcase/)
[![Playwright](https://img.shields.io/badge/Playwright-1.65.2-2EAD33)](https://playwright.dev)

A **small-scale, full-shape** test automation framework built with Playwright and TypeScript.
Every layer a mature enterprise framework has is here, and each one is kept small enough to read in a minute.

It runs only against public practice systems:

| Area   | System                                                        |
| ------ | ------------------------------------------------------------- |
| UI     | [Sauce Demo](https://www.saucedemo.com)                       |
| API    | [Restful Booker](https://restful-booker.herokuapp.com)        |
| Hybrid | [Restful Booker Platform](https://automationintesting.online) |

> Status: **step 7 — CI with GitHub Actions.**

## Architecture

```mermaid
flowchart TD
  CFG["config/<br/>environments + .env + zod validation"] --> FIX["fixtures/<br/>wire pages, clients and data into tests"]
  FIX --> PAGES["pages/ + components/<br/>UI actions only, never assert"]
  FIX --> API["api/<br/>API clients + zod schemas"]
  FIX --> DATA["data/ + test-data/<br/>JSON + CSV, loaders, factories"]
  PAGES --> SPECS["tests/ + features/<br/>specs and Gherkin: intent + assertions"]
  API --> SPECS
  DATA --> SPECS
  SPECS --> REP["reports<br/>Playwright HTML, Allure, trace, screenshot, video"]
  REP --> CI[".github/workflows/<br/>smoke on every PR, regression nightly"]
```

## Folder structure

```text
playwright-enterprise-showcase/
├── .github/
│   ├── actions/setup/      shared CI setup: Node from .nvmrc, npm cache, npm ci
│   └── workflows/          pr.yml (gate), nightly.yml (sharded regression), manual.yml
├── config/
│   ├── environments.ts     non-secret settings per ENV (URLs)
│   ├── env.ts              loads .env, validates with zod, exports typed `env`
│   ├── paths.ts            shared file paths (saved login session)
│   ├── reporting.ts        reporters: console, HTML, JUnit, Allure (+ environment info)
│   └── global-setup.ts     clears old Allure results before a run
├── reporters/
│   └── summary.reporter.ts short end-of-run summary (also the GitHub job summary)
├── allurerc.mjs            Allure 3 report: name, categories, epic/feature/story tree
├── fixtures/               test.extend: specs ask for pages and clients, never call `new`
│   ├── base.fixtures.ts          root of all fixtures: Allure epic/feature/story/severity
│   ├── evidence.fixtures.ts      attaches the browser console when a test fails
│   ├── ui.fixtures.ts            Sauce Demo page objects
│   ├── api.fixtures.ts           Restful Booker clients (with and without a token)
│   └── hybrid.fixtures.ts        platform pages + clients, admin login via the API
├── pages/                  page objects: locators + actions, never assert
│   ├── login.page.ts  inventory.page.ts  cart.page.ts  checkout.page.ts
│   ├── components/
│   │   └── header.component.ts   cart icon, menu, logout (shared by every page)
│   └── platform/           Restful Booker Platform: home (contact form), admin rooms
├── api/                    API clients on Playwright's APIRequestContext
│   ├── base-api.client.ts  every call: report step + curl attachment + status/schema check
│   ├── restful-booker/     auth, booking CRUD, health + zod schemas
│   └── platform/           admin login, rooms, messages + zod schemas
├── test-data/               raw data files a tester can edit without code
│   ├── users.json  products.csv  bookings.json
│   └── env/staging/        per-environment overrides (JSON merged, CSV replaced)
├── data/                   typed access to test data
│   ├── loaders/data-file.loader.ts   reads test-data/, applies ENV overrides, validates with zod
│   ├── users.ts  products.ts         typed models + lookups (passwords come from .env / CI)
│   └── factories/
│       ├── booking.factory.ts        defaults from bookings.json + your overrides
│       ├── customer.factory.ts       valid checkout customer, override one field
│       ├── room.factory.ts           unique platform room
│       └── contact-message.factory.ts  valid contact-form message, unique subject
├── utils/
│   ├── curl.ts             request -> curl command, secrets masked
│   ├── step.ts             @step decorator: page-object actions become report steps
│   └── tags.ts             appends data-file tags to a test title
├── features/               BDD with playwright-bdd
│   ├── ui/                 login.feature, cart.feature   (Scenario Outline + Examples, tags)
│   ├── api/                booking.feature
│   └── steps/              step definitions: thin calls to the SAME fixtures, pages and clients
├── .features-gen/          generated by `bddgen` on every run, git-ignored        (generated)
├── tests/
│   ├── setup/auth.setup.ts logs in once, saves the session (storageState)
│   ├── ui/                 login (per user), catalogue (per product), cart, checkout
│   ├── api/                health check, auth, booking CRUD, create booking (per scenario)
│   └── hybrid/             room: API -> UI; contact message: UI -> API
├── .env.example            template for local secrets (the real .env is git-ignored)
├── eslint.config.mjs       lint rules: no hard waits, no .only, no missing await
├── playwright.config.ts    browsers, retries, evidence, reporters
└── tsconfig.json           strict TypeScript
```

## Prerequisites

- Node.js 24 LTS (see `.nvmrc`; minimum 22.18)
- Git

## Setup

```powershell
npm ci
npx playwright install
Copy-Item .env.example .env   # then fill in the demo credentials (published on each practice site)
```

## Running tests

| Command                   | What it runs                                   |
| ------------------------- | ---------------------------------------------- |
| `npm run test:smoke`      | `@smoke` on Chromium, API, hybrid and BDD      |
| `npm run test:regression` | `@regression` on all projects                  |
| `npm run test:ui`         | `@ui` on Chromium, Firefox and WebKit          |
| `npm run test:api`        | `@api` only, no browser                        |
| `npm run test:hybrid`     | `@hybrid`: API + UI on the same system         |
| `npm run test:bdd`        | `@bdd` Gherkin scenarios (UI + API)            |
| `npm run bdd:gen`         | only regenerate `.features-gen/` from features |
| `npm run report`          | open the Playwright HTML report                |
| `npm run report:allure`   | build and open the Allure report               |
| `npm run lint`            | ESLint + Prettier check                        |
| `npm run typecheck`       | TypeScript strict check                        |

Tags are written in the test title, for example
`Booking CRUD @api @regression › a new booking can be read back unchanged @smoke`,
so they appear in every report and `--grep` finds them.

### How a UI test gets its pages and login

1. The `setup` project runs `tests/setup/auth.setup.ts` once: it logs in and saves the session to `.auth/` (git-ignored).
2. The `chromium`, `firefox` and `webkit` projects depend on `setup` and load that session, so tests start on a logged-in page.
3. Specs ask for page objects as fixtures, for example `async ({ inventoryPage, header }) => …`, and never call `new`.
4. Page objects only act. Every `expect` lives in the spec, so a failure always points at the test that owns the expectation.

`tests/ui/login.spec.ts` is the only spec that starts logged out, because the login screen is what it tests.

### The API layer

Specs never call `request.post(...)` themselves. They ask for a client fixture:

```ts
test('PUT replaces the whole booking', async ({ bookingClient }) => {
  await bookingClient.update(bookingId, replacement);
  expect(await bookingClient.get(bookingId)).toEqual(replacement);
});
```

Every call goes through `api/base-api.client.ts`, which:

1. shows it as a step in the report (`PUT /booking/42`),
2. attaches the request as a **curl command** plus the response, with passwords and tokens masked as `***`,
3. checks the **contract**: the expected status and a zod schema. A broken contract fails with the field path,
   for example `POST /booking returned a body that breaks its schema: → at booking.totalprice`,
4. retries **only** gateway errors (502/503/504) from the public sites' proxy, up to 3 attempts, each one in the report.
   Any other status, 500 included, comes back at once: it may be a real bug.

Clients check the contract; specs check the behaviour. `guestBookingClient` has no token, so a spec can prove the API refuses changes.

### Hybrid tests

The Restful Booker Platform has a UI and an API on the same system, so each test uses both:

| Test                                    | Arrange / act         | Check                                          | Clean up                      |
| --------------------------------------- | --------------------- | ---------------------------------------------- | ----------------------------- |
| a room created through the API appears… | API creates a room    | UI: admin room list shows it                   | API deletes it in `afterEach` |
| a message sent through the UI is stored | UI sends contact form | UI thank-you heading, then API: message stored | API deletes it in `afterEach` |

The admin pages need a login. The fixture logs in through the API and gives the token to the browser as a cookie,
so no test fills in the admin login form just to get started.

### Data-driven tests

One test per data row, with readable titles taken from the data:

| Spec                         | Data                      | Example title                                                |
| ---------------------------- | ------------------------- | ------------------------------------------------------------ |
| `tests/ui/login.spec.ts`     | `test-data/users.json`    | `locked-out user (locked_out_user) is refused with an error` |
| `tests/ui/catalog.spec.ts`   | `test-data/products.csv`  | `"Sauce Labs Backpack" is listed at $29.99`                  |
| `tests/api/bookings.spec.ts` | `test-data/bookings.json` | `a stay without deposit is saved exactly as sent`            |

Add a row, get a test. A typo in a data file fails before any test runs, naming the file and the field.

Per-environment data lives in `test-data/env/<ENV>/` (see `test-data/README.md`). Compare:

```powershell
npx playwright test --project=chromium --list
```

```powershell
$env:ENV = "staging"; npx playwright test --project=chromium --list; Remove-Item Env:ENV
```

### BDD with playwright-bdd

Gherkin is a second way to WRITE a test, not a second framework:

```gherkin
@bdd @ui @regression
Feature: Cart
  Background:
    Given I am logged in as the "standard" user

  Scenario Outline: adding <products> shows <count> on the cart badge
    When I add "<products>" to the cart
    Then the cart badge shows "<count>"

    @smoke
    Examples: one product
      | products | count |
      | backpack | 1     |
```

| Shared              | How                                                                                                                                                                                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **One framework**   | Steps call `createBdd(test)` with the same `test` the specs use (`fixtures/ui.fixtures.ts`, `fixtures/api.fixtures.ts`), so they get the same page objects, API clients, factories, secrets and evidence. Every fixture file is rooted on `playwright-bdd`'s `test`, which is `@playwright/test` plus a few lazy BDD fixtures. |
| **One report**      | `bddgen` turns each scenario into an ordinary Playwright test. The projects `bdd-ui` and `bdd-api` sit in `playwright.config.ts` next to `chromium`, `api` and `hybrid`, so they share the reporters, retries, trace, screenshot and video settings, and appear in the same HTML and Allure reports.                           |
| **One CI pipeline** | The same npm scripts run both styles: `npm run test:smoke` includes the BDD `@smoke` rows, and Gherkin tags work with the same `--grep`. The CI workflow (next step) only calls these scripts.                                                                                                                                 |

Tags: tag a Feature, a Scenario, or a single `Examples` block. In `cart.feature` only the one-product row is `@smoke`.

**Generated files are git-ignored and regenerated on purpose.** Every test script runs `bddgen` first, which writes `.features-gen/`.
That folder is not committed because:

- it is derived from `features/`, like a build output: committing it would mean two copies that can drift apart,
- it changes whenever a feature changes, which would double every diff and cause merge conflicts in code nobody wrote,
- regenerating takes about a second, and it is a quality gate: a step with no definition fails `bddgen` before any browser starts, and prints the code snippet to add.

If you run `npx playwright test` directly, run `npm run bdd:gen` first (the npm scripts do this for you).

### Reports

One run feeds every report. All report folders are git-ignored and rebuilt on each run.

| Report          | For                     | Where                                | Open it                 |
| --------------- | ----------------------- | ------------------------------------ | ----------------------- |
| Console summary | whoever ran the tests   | end of the terminal output           | printed automatically   |
| Playwright HTML | debugging one failure   | `playwright-report/`                 | `npm run report`        |
| Allure          | the team, trends, risk  | `allure-results/` → `allure-report/` | `npm run report:allure` |
| JUnit XML       | CI annotations and tabs | `reports/junit.xml`                  | read by the CI server   |
| Trace           | step-by-step replay     | `test-results/<test>/trace.zip`      | see below               |

What a report shows for each test:

- **Steps**: page-object actions via the `@step` decorator (`InventoryPage.addToCart('Sauce Labs Backpack')`),
  API calls (`POST /booking`), Gherkin steps, and every `expect`.
- **Attachments**: each API request as curl plus its response (secrets masked); on failure a screenshot, video,
  trace and the browser console log.
- **Allure labels**, set automatically in `fixtures/base.fixtures.ts`: epic = the system (Sauce Demo shop,
  Restful Booker, Hotel platform), feature = the describe or Gherkin Feature, story = the inner describe or test,
  severity = `critical` for `@smoke`, otherwise `normal`.
- **Allure environment**: ENV, base URLs, local or CI, git commit, Node, Playwright and OS.
- **Allure categories** (`allurerc.mjs`): gateway errors, missing secret/config/data, API contract broken,
  test timeouts, failed assertions (possible product bug), test code errors.

Open the reports locally:

```powershell
npm run report
```

```powershell
npm run report:allure
```

Open a trace, either from the HTML report (click a failed test, then the trace) or directly:

```powershell
npx playwright show-trace test-results/<test-folder>/trace.zip
```

Every failure prints its trace path in the console. Traces are kept for failed tests only (locally on any failure, on CI on the first retry).

### Continuous integration (GitHub Actions)

Every job runs inside the official Playwright Docker image (`mcr.microsoft.com/playwright:v1.65.2-noble`),
so CI has exactly the browsers this Playwright version expects. Credentials come from GitHub Secrets only.

| Workflow      | When                                  | What                                                                                                                                                                                                        |
| ------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pr.yml`      | every push and pull request to `main` | `npm ci` (cached), lint, typecheck, `@smoke` on Chromium. Uploads the HTML report; traces, screenshots and videos only when something failed.                                                               |
| `nightly.yml` | 02:00 Malaysia time, or by hand       | `@regression` on all browsers + API + hybrid + BDD, split over 3 machines (`--shard=1/3` …). Merges the shards into one HTML report and one Allure report with history, and publishes both to GitHub Pages. |
| `manual.yml`  | Actions → Manual run → Run workflow   | Pick environment (`dev`/`staging`), suite tag and browser from drop-downs.                                                                                                                                  |

Published reports: [Allure](https://zuhairradzi.github.io/playwright-enterprise-showcase/) ·
[Playwright HTML](https://zuhairradzi.github.io/playwright-enterprise-showcase/playwright-report/).

**How sharding and merging work:** on CI the `blob` reporter is on (see `config/reporting.ts`). Each shard uploads
its blob report and Allure results; a final job runs `npx playwright merge-reports --reporter html` and
`allure generate`. Allure history (trends, new and flaky failures) is one file, `history/history.jsonl`, that the
nightly run downloads from the last published report before generating the next one.

**One-time GitHub settings** (repository → Settings):

1. **Secrets and variables → Actions → New repository secret**, one per name:
   `SAUCE_PASSWORD`, `BOOKER_USERNAME`, `BOOKER_PASSWORD`, `PLATFORM_ADMIN_USERNAME`, `PLATFORM_ADMIN_PASSWORD`.
   The values are the demo credentials published on each practice site.
2. **Pages → Build and deployment → Source: GitHub Actions.**
3. **Actions → General → Actions permissions:** allow actions created by GitHub (the workflows use only `actions/*`).
   Leave **Workflow permissions** at "Read repository contents": each workflow asks for the extra rights it needs.

### Choosing an environment

`ENV` picks the environment (`dev` by default). Values are read in this order, highest first:
real environment variables (CI secrets) → `.env.<ENV>` → `.env` → `config/environments.ts`.

```powershell
$env:ENV = "staging"; npm run test:smoke
```

## Kickstart vs this repo

| Topic        | Kickstart project        | This repo                                             |
| ------------ | ------------------------ | ----------------------------------------------------- |
| Structure    | one spec file            | layers: config, fixtures, pages, API, data, specs     |
| URLs         | hard-coded in the test   | per environment, chosen with `ENV`                    |
| Secrets      | typed into the test      | `.env` locally, CI secrets in the pipeline            |
| Config check | crashes mid-test         | validated with zod before any browser opens           |
| Waits        | `waitForTimeout(3000)`   | auto-waiting + web-first assertions; lint bans sleeps |
| Suites       | run everything           | tags: smoke / regression / ui / api / hybrid / bdd    |
| Browsers     | Chromium                 | Chromium, Firefox, WebKit + a browserless API project |
| Locators     | copied into every test   | once, in a page object; found by role or test id      |
| Login        | typed in every test      | once per run, reused via saved session (storageState) |
| Data-driven  | copy-paste the test      | loop over JSON/CSV rows, one titled test per row      |
| Test data    | inline strings           | files per ENV, validated; factories with overrides    |
| API calls    | `request.post` in tests  | typed clients, zod contract checks, curl in report    |
| UI + API     | everything through UI    | API for setup/clean-up, UI for the journey (hybrid)   |
| Clean-up     | leftover data            | each test deletes what it created, via the API        |
| Failures     | red text in the terminal | screenshot, video, trace, console log, HTML + Allure  |
| Reports      | scrolling terminal text  | summary, HTML, Allure (labels, categories), JUnit XML |
| Retries      | none, or everywhere      | CI only; gateway errors retried per call, not test    |
| BDD          | separate Cucumber setup  | Gherkin on the same fixtures, report and pipeline     |
| Quality gate | none                     | ESLint, Prettier, strict TypeScript                   |
| CI           | "works on my machine"    | PR gate, nightly sharded regression, manual runs      |

## Licence

MIT © Zuhair Radzi
