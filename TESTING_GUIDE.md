# OMNI-SYNC web testing

The workflow runs on pushes to main, develop and codex/web-excel-500, on pull requests targeting main or develop, and on manual dispatch. Open the run in GitHub Actions and download OMNI-SYNC-Master-Excel-Report for the summary, case details and audit. Individual jobs also upload Excel files.

## Coverage

Each suite has 500 cases, for 5,000 executions.

| Suite | What it checks |
| --- | --- |
| Android | Native instrumentation with Retrofit on API 34. Five status filters, ten pages and ten limits against a disposable API |
| FastAPI | 4 authentication, 96 pagination, 100 kill-switch and 300 risk schema checks |
| Sizing | Capital ratios and lot increments |
| Risk | Symbol and slippage rules |
| Validation | Account IDs, orders and pagination |
| Kill switch | Five reasons and input length boundaries |
| Desktop Chrome | Ten smoke flows and 490 account filter and search combinations |
| Mobile Chrome | The same scenarios under Pixel 5 emulation |
| Deployment | 500 HTTP requests across eight local routes |
| Performance | 500 requests with concurrency 10 and a 2,000 ms p95 limit |

Playwright mocks account, order and kill-switch responses. These tests exercise the web UI and its requests. Android uses a separate in-memory SQLite fixture on port 8011. The emulator checks network responses, filters, pagination, identifiers and quantities. Live brokers and external deployments are outside this workflow.

The separate production dependency audit blocks high and critical findings. Its count depends on installed packages. The master job requires 500 distinct passing cases per suite, a passing audit and successful upstream jobs. A failed p95 check adds a diagnostic row.

## Local verification

Use Node 22 and a fresh report directory for each run. Run these commands in PowerShell from the repository root.

```powershell
npm ci
npm run type-check
$env:TEST_REPORTS_DIR = "test-reports/run-$(Get-Date -Format yyyyMMddHHmmss)"
$env:JEST_EXCEL_REPORT = "$env:TEST_REPORTS_DIR/jest-results.xlsx"
npm run test:all
npx playwright install chromium
npm run test:e2e
node scripts/playwright-to-excel.cjs test-results/playwright-results.json "$env:TEST_REPORTS_DIR/web-e2e-results.xlsx"
npm audit --omit=dev --json > npm-audit.json
node scripts/audit-to-excel.cjs npm-audit.json "$env:TEST_REPORTS_DIR/security-audit.xlsx"
```

Start the production build with `npm run start` in another terminal. In the original terminal run the HTTP checks and compile the workbook.

```powershell
foreach ($suite in 'deployment','performance') {
  $env:HTTP_SUITE = $suite
  $env:REPORT_DIR = "$env:TEST_REPORTS_DIR/$suite"
  npx tsx scripts/run-http-suite.ts
}
# Include both workbooks from the mobile-excel-reports artifact before consolidation.
Copy-Item omni-sync-android/test-results/*.xlsx $env:TEST_REPORTS_DIR
npm run test:consolidate
```
