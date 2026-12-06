# Playwright Enterprise Showcase

A **small-scale, full-shape** test automation framework built with Playwright and TypeScript.
Every layer a mature enterprise framework has is here, and each one is kept small enough to read in a minute.

It runs only against public practice systems:

| Area   | System                                                        |
| ------ | ------------------------------------------------------------- |
| UI     | [Sauce Demo](https://www.saucedemo.com)                       |
| API    | [Restful Booker](https://restful-booker.herokuapp.com)        |
| Hybrid | [Restful Booker Platform](https://automationintesting.online) |

> Status: **step 1 — skeleton, config and environments.** Layers marked _(coming)_ arrive in later steps.

## Architecture

```mermaid
flowchart TD
  CFG["config/<br/>environments + .env + zod validation"] --> FIX["fixtures/<br/>wire pages, clients and data into tests"]
  FIX --> PAGES["pages/ + components/<br/>UI actions only, never assert"]
  FIX --> API["api/<br/>API clients + zod schemas"]
  FIX --> DATA["data/<br/>builders + CSV test data"]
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
│   └── env.ts              loads .env, validates with zod, exports typed `env`
├── fixtures/               custom fixtures: one place to build pages/clients  (coming)
├── pages/                  page objects: locators + actions, no assertions    (coming)
│   └── components/         reusable UI pieces (header, cart badge)            (coming)
├── api/                    API clients + zod response schemas                 (coming)
├── data/                   test-data builders + CSV files                     (coming)
├── utils/                  logger, curl formatter                             (coming)
├── features/               Gherkin features + step definitions (playwright-bdd) (coming)
├── tests/
│   ├── api/smoke/          API health check
│   ├── ui/smoke/           UI login page check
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
| Failures     | red text in the terminal | screenshot, video, trace, HTML + Allure reports       |
| Retries      | none, or everywhere      | only on CI, for infrastructure blips                  |
| Quality gate | none                     | ESLint, Prettier, strict TypeScript                   |

## Licence

MIT © Zuhair Radzi
