# OMNI-SYNC testing guide for developers

## Current test scope and limitations

This repository is a Next.js web app. The CI workflow now runs real deterministic checks and uploads Excel reports based on actual test outcomes; failures are not converted to passes.

The current locally verified suites are:

- **Sizing unit:** 500 deterministic cases against `calculateChildQuantity`.
- **Risk/API unit:** 500 deterministic cases against `validateOrderRisk`.
- **Input validation:** 500 deterministic cases against the Zod schemas.
- **Web/mobile browser smoke:** 10 browser assertions across Chromium desktop and mobile emulation (20 executions total).
- **Deployment status:** 500 real HTTP requests over the app's public routes.
- **HTTP performance:** 500 real HTTP requests, with an explicit P95 threshold.
- **Dependency audit:** `npm audit --omit=dev`; high/critical findings fail the job and are included in an Excel report.

Selenium is not configured; browser coverage uses the repository's existing Playwright setup. This codebase contains no Android Gradle project, APK/AAB, or Appium test suite, so **native Android/Appium tests are not included or reported as passing**. A Play Store listing or installable test APK, application ID, and device-level test cases are needed to add that suite.

The older files in `src/lib/test-utils/test-generators.ts` still describe draft scenarios and are not used by the GitHub Actions workflow. Do not present older Excel workbooks generated from simulated results as verified app-test reports.

## GitHub Actions reports

On push or pull request to `main`/`develop`, `.github/workflows/comprehensive-test.yml` runs type-checking, unit/API/validation tests, browser E2E, deployment/performance checks, and dependency auditing. Each supported suite uploads an Excel artifact; a final job compiles a master summary workbook. Download reports from the completed workflow's **Artifacts** section.

An all-green run is a goal, not a pre-set result. If a real assertion, build, latency threshold, or dependency scan fails, the workflow reports the failure and uploads available diagnostic reports.

## Run locally

Requirements: Node.js 20+ and a reachable MongoDB instance for database-backed behavior.

```bash
npm ci
cp .env.example .env.local
# Set MONGODB_URI to a MongoDB instance you are authorized to use.
npm run type-check
npm run test:all
npm run build
npm run test:e2e
```

`npm run test:e2e` builds the app and runs the Chromium desktop and mobile-browser smoke tests. Playwright browsers may need installation once with `npx playwright install chromium`.

For deployment/performance HTTP suites, start the production server in another terminal (`npm run start` after `npm run build`), then run:

```bash
$env:BASE_URL='http://localhost:3000' # PowerShell
$env:HTTP_SUITE='deployment'
$env:TEST_CASE_COUNT='500'
npx tsx scripts/run-http-suite.ts
```

Set `HTTP_SUITE=performance` to run the performance threshold suite. Reports are written under `test-reports/`.

## Android test prerequisite

Before adding Appium coverage, provide an installable signed/debug APK or an Android project that can build one, the package/application ID, and the intended Android version/device matrix. Do not label mobile-browser emulation as native Android app testing.

## Security and production readiness

The dependency audit currently reports **4 high and 3 critical production dependency findings** (npm audit, local run). The security job therefore correctly fails until those dependencies are upgraded and retested. Some advisories require major version upgrades; review compatibility and do not use `npm audit fix --force` blindly. Keep broker credentials and production secrets out of Git; use GitHub Actions secrets for CI.
