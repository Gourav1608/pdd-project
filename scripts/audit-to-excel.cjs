const ExcelJS = require('exceljs');
const fs = require('node:fs');
const path = require('node:path');

const input = process.argv[2] || 'npm-audit.json';
const output = process.argv[3] || 'test-reports/security-audit.xlsx';

async function main() {
  let audit = {};
  if (fs.existsSync(input)) {
    const buffer = fs.readFileSync(input);
    const text = buffer[0] === 0xff && buffer[1] === 0xfe
      ? buffer.toString('utf16le', 2)
      : buffer.toString('utf8').replace(/^\uFEFF/, '');
    audit = JSON.parse(text);
  }
  if (audit.error || !audit.metadata?.vulnerabilities || !audit.vulnerabilities) {
    throw new Error('Missing or invalid npm audit results');
  }
  const vulnerabilities = audit.vulnerabilities || {};
  const entries = Object.entries(vulnerabilities);
  const counts = audit.metadata?.vulnerabilities || {};
  const blockingFindings = entries.filter(([, item]) => ['high', 'critical'].includes(String(item.severity).toLowerCase())).length;
  const totalChecks = Math.max(1, entries.length);
  const workbook = new ExcelJS.Workbook();
  const summary = workbook.addWorksheet('Summary');
  summary.columns = [{ header: 'Metric', key: 'metric', width: 34 }, { header: 'Value', key: 'value', width: 26 }];
  summary.addRows([
    { metric: 'Generated at (UTC)', value: new Date().toISOString() },
    { metric: 'Total Test Cases', value: totalChecks },
    { metric: 'Passed', value: totalChecks - blockingFindings },
    { metric: 'Failed', value: blockingFindings },
    { metric: 'Skipped', value: 0 },
    { metric: 'Scan', value: 'npm audit --omit=dev' },
    { metric: 'Total dependencies with findings', value: entries.length },
    { metric: 'Critical', value: counts.critical || 0 },
    { metric: 'High', value: counts.high || 0 },
    { metric: 'Moderate', value: counts.moderate || 0 },
    { metric: 'Low', value: counts.low || 0 },
    { metric: 'Overall result', value: (counts.critical || 0) + (counts.high || 0) === 0 ? 'PASS' : 'FAIL' },
  ]);
  const details = workbook.addWorksheet('Dependency Findings');
  details.columns = [
    { header: 'Package', key: 'package', width: 34 },
    { header: 'Severity', key: 'severity', width: 14 },
    { header: 'Installed range', key: 'range', width: 28 },
    { header: 'Direct dependency', key: 'direct', width: 18 },
    { header: 'Fix available', key: 'fixAvailable', width: 18 },
    { header: 'Advisories', key: 'advisories', width: 80 },
  ];
  if (entries.length) {
    details.addRows(entries.map(([name, item]) => ({
      package: name,
      severity: item.severity || 'unknown',
      range: item.range || '',
      direct: item.isDirect ? 'Yes' : 'No',
      fixAvailable: item.fixAvailable ? 'Yes' : 'No',
      advisories: (item.via || []).map(v => typeof v === 'string' ? v : `${v.title || 'Advisory'} (${v.url || 'no URL'})`).join('\n'),
    })));
  } else {
    details.addRow({ package: 'No dependency vulnerabilities reported' });
  }
  for (const sheet of [summary, details]) {
    const header = sheet.getRow(1);
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
    sheet.views = [{ state: 'frozen', ySplit: 1 }];
  }
  fs.mkdirSync(path.dirname(output), { recursive: true });
  await workbook.xlsx.writeFile(output);
  console.log(`Dependency audit Excel report written to ${output}`);
  if ((counts.critical || 0) > 0 || (counts.high || 0) > 0) process.exitCode = 1;
}

main().catch(error => { console.error(error); process.exitCode = 1; });
