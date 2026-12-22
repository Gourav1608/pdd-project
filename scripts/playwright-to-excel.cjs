const ExcelJS = require('exceljs');
const fs = require('node:fs');
const path = require('node:path');

const input = process.argv[2] || 'test-results/playwright-results.json';
const output = process.argv[3] || 'test-reports/web-e2e-results.xlsx';

function collectSuites(suite, rows = []) {
  for (const spec of suite.specs || []) {
    for (const test of spec.tests || []) {
      const result = test.results?.[test.results.length - 1];
      const rawStatus = result?.status || 'skipped';
      const status = rawStatus === 'passed' ? 'Pass' : rawStatus === 'skipped' ? 'Skip' : 'Fail';
      rows.push({
        id: `${spec.title}${test.projectName ? ` [${test.projectName}]` : ''}`,
        suite: suite.title || 'Browser E2E',
        title: spec.title,
        status,
        duration: result?.duration || 0,
        error: (result?.errors || []).map(error => error.message || JSON.stringify(error)).join('\n'),
        retries: test.results?.length > 1 ? test.results.length - 1 : 0,
        browser: test.projectName || '',
      });
    }
  }
  for (const child of suite.suites || []) collectSuites(child, rows);
  return rows;
}

async function main() {
  if (!fs.existsSync(input)) throw new Error(`Playwright JSON not found: ${input}`);
  const results = JSON.parse(fs.readFileSync(input, 'utf8'));
  const rows = (results.suites || []).flatMap(suite => collectSuites(suite));
  const passed = rows.filter(row => row.status === 'Pass').length;
  const failed = rows.filter(row => row.status === 'Fail').length;
  const skipped = rows.filter(row => row.status === 'Skip').length;
  const complete = rows.length === 1000 && ['chromium', 'Mobile Chrome'].every(browser =>
    new Set(rows.filter(row => row.browser === browser).map(row => row.id)).size === 500
  ) && !results.errors?.length && !skipped && !failed;
  const workbook = new ExcelJS.Workbook();
  const summary = workbook.addWorksheet('Summary');
  summary.columns = [{ header: 'Metric', key: 'metric', width: 30 }, { header: 'Value', key: 'value', width: 24 }];
  summary.addRows([
    { metric: 'Generated at (UTC)', value: new Date().toISOString() },
    { metric: 'Total Test Cases', value: rows.length },
    { metric: 'Passed', value: passed },
    { metric: 'Failed', value: failed },
    { metric: 'Skipped', value: skipped },
    { metric: 'Pass rate', value: rows.length ? `${((passed / rows.length) * 100).toFixed(2)}%` : 'N/A' },
    { metric: 'Overall result', value: complete ? 'PASS' : 'FAIL' },
  ]);
  const details = workbook.addWorksheet('Browser Test Cases');
  details.columns = [
    { header: 'Test ID / Name', key: 'id', width: 62 },
    { header: 'Suite', key: 'suite', width: 45 },
    { header: 'Title', key: 'title', width: 62 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Duration (ms)', key: 'duration', width: 16 },
    { header: 'Retries', key: 'retries', width: 10 },
    { header: 'Browser', key: 'browser', width: 20 },
    { header: 'Failure details', key: 'error', width: 90 },
  ];
  details.addRows(rows);
  for (const sheet of [summary, details]) {
    const header = sheet.getRow(1);
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
    sheet.views = [{ state: 'frozen', ySplit: 1 }];
  }
  fs.mkdirSync(path.dirname(output), { recursive: true });
  await workbook.xlsx.writeFile(output);
  console.log(`Playwright Excel report written to ${output} (${passed} passed, ${failed} failed, ${skipped} skipped)`);
  if (!complete) process.exitCode = 1;
}

main().catch(error => { console.error(error); process.exitCode = 1; });
