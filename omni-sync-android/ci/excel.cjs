const ExcelJS = require('exceljs');
const fs = require('node:fs');
const results = JSON.parse(fs.readFileSync('test-results/mobile.json', 'utf8'));

async function report(name, rows) {
  const book = new ExcelJS.Workbook();
  const summary = book.addWorksheet('Summary');
  const sheet = book.addWorksheet('All Test Cases');
  const passed = rows.filter(row => row[1] === 'Pass').length;
  const skipped = rows.filter(row => row[1] === 'Skip').length;
  const distinct = new Set(rows.map(row => row[0])).size;
  const valid = distinct === 500 && rows.length === 500 && passed === 500;
  summary.addRows([['Suite', name], ['Generated UTC', new Date().toISOString()],
    ['Expected', 500], ['Total Test Cases', rows.length], ['Distinct cases', distinct],
    ['Passed', passed], ['Failed', rows.length - passed - skipped], ['Skipped', skipped],
    ['Overall result', valid ? 'PASS' : 'FAIL']]);
  summary.getColumn(1).width = 26;
  summary.getColumn(2).width = 32;
  sheet.addRow(['Case ID', 'Status', 'Duration (ms)', 'Failure details']);
  rows.forEach(([id, ...fields]) => sheet.addRow([name.toUpperCase() + '-' + id, ...fields]));
  [85, 15, 20, 90].forEach((width, i) => sheet.getColumn(i + 1).width = width);
  for (const tab of [summary, sheet]) {
    tab.getRow(1).font = { bold: true, color: {argb: 'FFFFFFFF'} };
    tab.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: {argb: 'FF18476B'} };
    tab.views = [{state: 'frozen', ySplit: 1}];
  }
  sheet.autoFilter = 'A1:D' + sheet.rowCount;
  if (name === 'Android') summary.addRow(['Timing', 'Runner reports suite time only']);
  await book.xlsx.writeFile('test-results/' + name + '.xlsx');
  console.log(name, {passed, skipped, distinct, total: rows.length});
  if (!valid) process.exitCode = 1;
}
Promise.all(Object.entries(results).map(([name, rows]) => report(name, rows)))
  .catch(err => { console.error(err); process.exitCode = 1; });
