import * as fs from 'fs';
import * as path from 'path';
import ExcelJS from 'exceljs';

const suites = ['Sizing', 'Risk', 'Validation', 'Kill switch', 'Desktop Chrome', 'Mobile Chrome', 'Deployment', 'Performance', 'Android', 'FastAPI'];
const prefixes = ['SIZ-', 'RISK-', 'VAL-', 'KILL-', '', '', 'DEPLOYMENT-', 'PERFORMANCE-', 'ANDROID-', 'FASTAPI-'];

function format(sheet: ExcelJS.Worksheet) {
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF18476B' } };
  header.height = 23;
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  sheet.autoFilter = { from: 'A1', to: { row: sheet.rowCount, column: sheet.columnCount } };
}

async function main() {
  const input = process.env.TEST_REPORTS_DIR || './test-reports/current';
  const output = process.env.CONSOLIDATED_REPORT_DIR || './consolidated-report';
  const book = new ExcelJS.Workbook();
  const summary = book.addWorksheet('Master Summary');
  summary.addRow(['Suite', 'Cases', 'Passed', 'Failed', 'Skipped', 'Pass rate', 'Result']);
  [26, 14, 14, 14, 14, 16, 22].forEach((width, i) => summary.getColumn(i + 1).width = width);
  const tabs = suites.map(name => book.addWorksheet(name));
  let audit = 'MISSING';
  let valid = process.env.UPSTREAM_SUCCESS !== 'false';
  for (const file of findExcelFiles(input)) {
    const source = new ExcelJS.Workbook();
    try {
      await source.xlsx.readFile(file);
      if (path.basename(file) === 'security-audit.xlsx') {
        if (audit !== 'MISSING') throw new Error('Duplicate dependency audit');
        const scan = book.addWorksheet('Dependency audit');
        source.getWorksheet('Summary')!.eachRow(row => {
          scan.addRow(row.values);
          if (row.getCell(1).text === 'Overall result') audit = row.getCell(2).text;
        });
        scan.getColumn(1).width = 42;
        scan.getColumn(2).width = 34;
        format(scan);
        const findings = book.addWorksheet('Findings');
        source.getWorksheet('Dependency Findings')!.eachRow(row => { findings.addRow(row.values); });
        findings.columns.forEach(col => col.width = 44);
        format(findings);
        continue;
      }
      const details = source.getWorksheet('Test Cases') || source.getWorksheet('Browser Test Cases') ||
        source.getWorksheet('All Test Cases');
      if (!details) throw new Error('Missing case details');
      details.eachRow((row, n) => {
        if (n === 1) return;
        const project = row.getCell(7).text;
        const index = details.name === 'Browser Test Cases'
          ? (project === 'chromium' ? 4 : project === 'Mobile Chrome' ? 5 : -1)
          : prefixes.findIndex(prefix => prefix && row.getCell(details.name === 'Test Cases' ? 3 : 1).text.startsWith(prefix));
        const tab = tabs[index];
        if (!tab) throw new Error('Unknown suite in row ' + n);
        if (!tab.rowCount) {
          tab.addRow(details.getRow(1).values);
          details.columns.forEach((col, i) => tab.getColumn(i + 1).width = Math.max(16, col.width || 20));
        }
        tab.addRow(row.values);
      });
    } catch (error) {
      valid = false;
      console.error(file, error);
    }
  }

  const totals = [0, 0, 0, 0];
  for (const tab of tabs) {
    const ids = new Set<string>();
    const counts = [0, 0, 0, 0];
    if (tab.rowCount) {
      const status = (tab.getRow(1).values as ExcelJS.CellValue[]).indexOf('Status');
      tab.eachRow((row, n) => {
        if (n === 1) return;
        ids.add(row.getCell(1).text);
        counts[0]++;
        const value = row.getCell(status).text;
        counts[value === 'Pass' ? 1 : value === 'Skip' ? 3 : 2]++;
      });
      format(tab);
    }
    const ok = counts[0] === 500 && counts[1] === 500 && ids.size === 500 && !ids.has('');
    valid &&= ok;
    counts.forEach((count, i) => totals[i] += count);
    summary.addRow([tab.name, ...counts, counts[0] ? counts[1] / counts[0] : 'N/A',
      ok ? 'PASS' : counts[0] ? 'FAIL' : 'MISSING']);
  }
  format(summary);
  valid &&= audit === 'PASS';
  summary.addRow(['All app tests', ...totals, totals[0] ? totals[1] / totals[0] : 'N/A']).font = { bold: true };
  summary.getColumn(6).numFmt = '0.00%';
  summary.addRow(['Dependency audit', null, null, null, null, null, audit]);
  summary.addRow(['Overall result', null, null, null, null, null, valid ? 'PASS' : 'FAIL']).font = { bold: true };
  fs.mkdirSync(output, { recursive: true });
  const target = path.join(output, 'OMNI-SYNC.xlsx');
  await book.xlsx.writeFile(target);
  console.log(target, { totals, audit, valid });
  if (!valid) process.exitCode = 1;
}

function findExcelFiles(dir: string): string[] {
  const files: string[] = [];
  
  function walk(currentDir: string) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.xlsx')) {
        files.push(fullPath);
      }
    }
  }
  
  if (fs.existsSync(dir)) {
    walk(dir);
  }
  
  return files;
}

main().catch(error => { console.error(error); process.exitCode = 1; });
