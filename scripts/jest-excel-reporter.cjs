const ExcelJS = require('exceljs');
const fs = require('node:fs');
const path = require('node:path');

class JestExcelReporter {
  async onRunComplete(_contexts, results) {
    const output = process.env.JEST_EXCEL_REPORT || path.join('test-reports', 'jest-results.xlsx');
    fs.mkdirSync(path.dirname(output), { recursive: true });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'OMNI-SYNC GitHub Actions';
    workbook.created = new Date();

    const summary = workbook.addWorksheet('Summary');
    summary.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 22 },
    ];
    const cases = (results.testResults || []).flatMap((file) =>
      (file.testResults || []).map((test) => ({
        id: test.fullName || test.title,
        suite: path.relative(process.cwd(), file.name || file.testFilePath || 'unknown-suite'),
        title: test.title,
        status: test.status === 'passed' ? 'Pass' : test.status === 'pending' ? 'Skip' : 'Fail',
        durationMs: test.duration || 0,
        error: (test.failureMessages || []).join('\n'),
      })),
    );
    const passed = cases.filter((test) => test.status === 'Pass').length;
    const failed = cases.filter((test) => test.status === 'Fail').length;
    const skipped = cases.filter((test) => test.status === 'Skip').length;
    summary.addRows([
      { metric: 'Generated at (UTC)', value: new Date().toISOString() },
      { metric: 'Total Test Cases', value: cases.length },
      { metric: 'Passed', value: passed },
      { metric: 'Failed', value: failed },
      { metric: 'Skipped', value: skipped },
      { metric: 'Pass rate', value: cases.length ? `${((passed / cases.length) * 100).toFixed(2)}%` : 'N/A' },
      { metric: 'Overall result', value: passed === 2000 && cases.length === 2000 && !results.numRuntimeErrorTestSuites ? 'PASS' : 'FAIL' },
    ]);

    const details = workbook.addWorksheet('Test Cases');
    details.columns = [
      { header: 'Test ID / Name', key: 'id', width: 65 },
      { header: 'Suite', key: 'suite', width: 42 },
      { header: 'Title', key: 'title', width: 62 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Duration (ms)', key: 'durationMs', width: 16 },
      { header: 'Failure details', key: 'error', width: 90 },
    ];
    details.addRows(cases);

    for (const sheet of [summary, details]) {
      const header = sheet.getRow(1);
      header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
      header.alignment = { vertical: 'middle', wrapText: true };
      sheet.views = [{ state: 'frozen', ySplit: 1 }];
      sheet.autoFilter = { from: 'A1', to: `${String.fromCharCode(64 + sheet.columnCount)}1` };
    }

    for (let rowNumber = 2; rowNumber <= details.rowCount; rowNumber += 1) {
      const row = details.getRow(rowNumber);
      const status = row.getCell(4).value;
      if (status === 'Pass') row.getCell(4).font = { color: { argb: 'FF166534' } };
      if (status === 'Fail') row.getCell(4).font = { color: { argb: 'FFB91C1C', bold: true } };
    }

    await workbook.xlsx.writeFile(output);
    console.log(`Actual Jest results written to ${output}`);
  }
}

module.exports = JestExcelReporter;
