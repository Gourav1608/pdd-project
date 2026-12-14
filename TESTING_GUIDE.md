# OMNI-SYNC testing guide for developers

## Important status note

The current files under `src/lib/test-utils/` generate 500 **scenario records** per category, with placeholder expected/actual text and randomized simulated outcomes. They do not execute 500 distinct checks against the application's UI, API, database, broker integration, or Android app. The earlier Excel reports were generated from those simulated outcomes and must **not** be presented as evidence that 5,500 application tests passed.

The Jest suite currently checks the scenario generator and report machinery; it is not release acceptance testing. The Playwright suite also contains generated, generic steps and needs to be replaced with selectors and assertions that match the actual app. Treat these as draft test ideas until implemented and verified.

## What to show a developer

1. The source project and its product requirements.
2. The test case draft categories and the expected behavior each case should validate.
3. The actual test execution output (Jest/Playwright/API) only after each test is implemented against real app behavior.
4. An Excel report generated from real runner results, including test ID, steps/data, expected result, actual result, pass/fail, environment, and evidence/error.
5. Any blockers: MongoDB URI/service, broker sandbox credentials, auth, Android build and device/browser coverage.

Never change a failing result to Pass just to reach 100%. Record failures and fix the underlying application or test.

## Draft scenario categories

The generator currently has 500 placeholder scenarios in each category:

- Accounts
- Orders
- Mirroring Engine
- Kill Switch
- Analytics
- UI/UX
- API
- Security
- Performance
- Integration
- E2E

For real test planning, each case should have a unique requirement-based ID, preconditions, test data, repeatable steps, expected result, priority, execution status, and evidence. 500 cases per category is not a quality target on its own; meaningful coverage and reliable assertions matter more.

## Run the application on macOS

Requirements: Node.js 20 LTS recommended and a reachable MongoDB instance (local or managed).

```bash
cd omni-sync
npm ci
cp .env.example .env.local
# Edit .env.local: set MONGODB_URI to a MongoDB instance you are authorized to use.
npm run dev
```

Open <http://localhost:3000/>; it redirects to `/dashboard`. If MongoDB is not available, API-backed account/order data may fail even though the Next.js page itself loads. Never put broker credentials or production secrets into a public repository.

## Current scripts

- `npm run build` — Next.js production build and TypeScript validation.
- `npm test` — Jest suite (currently limited to generator/report-infrastructure checks; not 5,500 real product tests).
- `npm run test:all` — generates scenario rows and simulated results; **not** a real product test run.
- `npm run test:e2e` — Playwright draft; requires a production build and the E2E cases need app-specific assertions before using it as acceptance evidence.

## Suggested implementation order

1. Add unit tests for `src/lib/utils/sizing.ts` and `src/lib/utils/validation.ts` with fixed inputs and verified expected outputs.
2. Add API integration tests for accounts, orders, and kill-switch routes using a dedicated test database and deterministic fixtures.
3. Add UI tests for forms and critical dashboard states.
4. Replace generic Playwright scenarios with real flows using accessible roles/labels and assertions against observed results.
5. Run against a broker sandbox only; keep live trading disabled in CI.
6. Export actual runner results to Excel and attach the workbook as a GitHub Actions artifact.
7. Test a signed Android build on supported Android versions/devices before Play Store submission; web tests alone do not certify the Android package.
