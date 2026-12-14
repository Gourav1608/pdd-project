#!/usr/bin/env npx tsx

import * as fs from 'fs';
import * as path from 'path';
import ExcelJS from 'exceljs';

async function main() {
  const reportsDir = process.env.TEST_REPORTS_DIR || './test-reports';
  const outputDir = process.env.CONSOLIDATED_REPORT_DIR || './consolidated-report';
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const workbook = new ExcelJS.Workbook();
  const summarySheet = workbook.addWorksheet('Master Summary');
  
  summarySheet.columns = [
    { header: 'Test Suite', key: 'suite', width: 30 },
    { header: 'Report File', key: 'file', width: 40 },
    { header: 'Total Tests', key: 'total', width: 15 },
    { header: 'Passed', key: 'passed', width: 12 },
    { header: 'Failed', key: 'failed', width: 12 },
    { header: 'Skipped', key: 'skipped', width: 12 },
    { header: 'Pass Rate', key: 'passRate', width: 12 },
    { header: 'Status', key: 'status', width: 15 },
  ];

  const styleHeader = (sheet: ExcelJS.Worksheet) => {
    const row = sheet.getRow(1);
    row.font = { bold: true, color: { argb: 'FFFFFF' } };
    row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
    row.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    row.height = 25;
    sheet.views = [{ state: 'frozen', ySplit: 1 }];
  };

  styleHeader(summarySheet);

  const allFiles = findExcelFiles(reportsDir);
  
  let grandTotal = 0;
  let grandPassed = 0;
  let grandFailed = 0;
  let grandSkipped = 0;

  for (const file of allFiles) {
    try {
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.readFile(file);
      
      const summarySheetSrc = wb.getWorksheet('Summary');
      if (summarySheetSrc) {
        let total = 0, passed = 0, failed = 0, skipped = 0;
        
        summarySheetSrc.eachRow((row) => {
          const metric = String(row.getCell(1).value ?? '').trim();
          const value = row.getCell(2).value;
          if (metric === 'Total Test Cases') total = Number(value) || 0;
          else if (metric === 'Passed') passed = Number(value) || 0;
          else if (metric === 'Failed') failed = Number(value) || 0;
          else if (metric === 'Skipped') skipped = Number(value) || 0;
        });
        
        const passRate = total > 0 ? ((passed / total) * 100).toFixed(2) : '0';
        const status = failed === 0 ? '✅ PASS' : '❌ FAIL';
        
        const row = summarySheet.addRow({
          suite: path.basename(file, '.xlsx'),
          file: path.relative(reportsDir, file),
          total,
          passed,
          failed,
          skipped,
          passRate: `${passRate}%`,
          status,
        });
        
        if (failed > 0) {
          row.getCell(8).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC7CE' } };
          row.getCell(8).font = { color: { argb: '9C0006' }, bold: true };
        } else {
          row.getCell(8).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'C6EFCE' } };
          row.getCell(8).font = { color: { argb: '006100' } };
        }
        
        grandTotal += total;
        grandPassed += passed;
        grandFailed += failed;
        grandSkipped += skipped;
      }
    } catch (e) {
      console.error(`Error reading ${file}:`, e);
    }
  }

  const grandPassRate = grandTotal > 0 ? ((grandPassed / grandTotal) * 100).toFixed(2) : '0';
  const grandStatus = grandFailed === 0 ? '✅ ALL PASS' : '❌ SOME FAILED';
  
  summarySheet.addRow({});
  
  const grandRow = summarySheet.addRow({
    suite: 'GRAND TOTAL',
    total: grandTotal,
    passed: grandPassed,
    failed: grandFailed,
    skipped: grandSkipped,
    passRate: `${grandPassRate}%`,
    status: grandStatus,
  });
  
  grandRow.font = { bold: true, size: 14, color: { argb: '000000' } };
  grandRow.getCell(8).fill = { 
    type: 'pattern', 
    pattern: 'solid', 
    fgColor: { argb: grandFailed === 0 ? 'C6EFCE' : 'FFC7CE' } 
  };
  grandRow.getCell(8).font = { 
    bold: true, 
    color: { argb: grandFailed === 0 ? '006100' : '9C0006' },
    size: 14 
  };

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outputPath = path.join(outputDir, `master-test-report-${timestamp}.xlsx`);
  await workbook.xlsx.writeFile(outputPath);
  
  console.log(`Master report generated: ${outputPath}`);
  console.log(`Grand Total: ${grandTotal}, Passed: ${grandPassed}, Failed: ${grandFailed}, Skipped: ${grandSkipped}, Pass Rate: ${grandPassRate}%`);
  
  if (grandFailed > 0) {
    process.exit(1);
  }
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

main().catch(console.error);