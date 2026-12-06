# Playwright Enterprise Showcase

A **small-scale, full-shape** test automation framework built with Playwright and TypeScript.
Every layer a mature enterprise framework has is here, and each one is kept small enough to read in a minute.

It runs only against public practice systems:

| Area   | System                                                        |
| ------ | ------------------------------------------------------------- |
| UI     | [Sauce Demo](https://www.saucedemo.com)                       |
| API    | [Restful Booker](https://restful-booker.herokuapp.com)        |
| Hybrid | [Restful Booker Platform](https://automationintesting.online) |

> Status: **step 3 — data-driven tests from JSON and CSV.** Layers marked _(coming)_ arrive in later steps.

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
├── .github/workflows/      CI pipelines                              (coming)
├── config/
│   ├── environments.ts     non-secret settings per ENV (URLs)
│   ├── env.ts              loads .env, validates with zod, exports typed `env`
│   └── paths.ts            shared file paths (saved login session)
├── fixtures/
│   └── index.ts            test.extend: builds pages per test, attaches console log on failure
├── pages/                  page objects: locators + actions, never assert
│   ├── login.page.ts  inventory.page.ts  cart.page.ts  checkout.page.ts
│   └── components/
│       └── header.component.ts   cart icon, menu, logout (shared by every page)
├── api/                    API clients + zod response schemas                 (coming)
├── test-data/               raw data files a tester can edit without code
│   ├── users.json  products.csv  bookings.json
│   └── env/staging/        per-environment overrides (JSON merged, CSV replaced)
├── data/                   typed access to test data
│   ├── loaders/data-file.loader.ts   reads test-data/, applies ENV overrides, validates with zod
│   ├── users.ts  products.ts         typed models + lookups (passwords come from .env / CI)
│   └── factories/
│       ├── booking.factory.ts        defaults from bookings.json + your overrides
│       └── customer.factory.ts       valid checkout customer, override one field
├── utils/                  logger, curl formatter                             (coming)
├── features/               Gherkin features + step definitions (playwright-bdd) (coming)
├── tests/
│   ├── setup/auth.setup.ts logs in once, saves the session (storageState)
│   ├── ui/                 login (per user), catalogue (per product), cart, checkout
│   ├── api/                health check, create booking (per scenario)
│   └── hybrid/             API setup + UI check on the same system            (coming)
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
Copy-Item .env.example .env   # then fill in the demo credentials
```

## Running tests

| Command                   | What it runs                                 |
| ------------------------- | -------------------------------------------- |
| `npm run test:smoke`      | `@smoke` on Chromium + API: the fast PR gate |
| `npm run test:regression` | `@regression` on all browsers + API          |
| `npm run test:ui`         | `@ui` on Chromium, Firefox and WebKit        |
| `npm run test:api`        | `@api` only, no browser                      |
| `npm run test:hybrid`     | `@hybrid` (coming)                           |
| `npm run test:bdd`        | `@bdd` Gherkin scenarios (coming)            |
| `npm run report`          | open the Playwright HTML report              |
| `npm run report:allure`   | build and open the Allure report             |
| `npm run lint`            | ESLint + Prettier check                      |
| `npm run typecheck`       | TypeScript strict check                      |

### How a UI test gets its pages and login

1. The `setup` project runs `tests/setup/auth.setup.ts` once: it logs in and saves the session to `.auth/` (git-ignored).
2. The `chromium`, `firefox` and `webkit` projects depend on `setup` and load that session, so tests start on a logged-in page.
3. Specs ask for page objects as fixtures, for example `async ({ inventoryPage, header }) => …`, and never call `new`.
4. Page objects only act. Every `expect` lives in the spec, so a failure always points at the test that owns the expectation.

`tests/ui/login.spec.ts` is the only spec that starts logged out, because the login screen is what it tests.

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
| Failures     | red text in the terminal | screenshot, video, trace, console log, HTML + Allure  |
| Retries      | none, or everywhere      | only on CI, for infrastructure blips                  |
| Quality gate | none                     | ESLint, Prettier, strict TypeScript                   |

## Licence

MIT © Zuhair Radzi
