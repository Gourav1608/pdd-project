import ExcelJS from 'exceljs';
import * as fs from 'fs';
import * as path from 'path';

export interface TestCase {
  id: string;
  category: string;
  subCategory: string;
  title: string;
  description: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  type: 'Unit' | 'Integration' | 'E2E' | 'API' | 'Performance' | 'Security';
  status: 'Pass' | 'Fail' | 'Skip' | 'Blocked';
  expectedResult: string;
  actualResult?: string;
  error?: string;
  duration?: number;
  timestamp: string;
  tags: string[];
}

export interface TestSuite {
  name: string;
  category: string;
  testCases: TestCase[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    blocked: number;
    passRate: number;
  };
}

export class ExcelTestReporter {
  private workbook: ExcelJS.Workbook;
  private testCases: TestCase[] = [];
  private startTime: Date;

  constructor() {
    this.workbook = new ExcelJS.Workbook();
    this.startTime = new Date();
  }

  addTestCase(testCase: TestCase) {
    this.testCases.push(testCase);
  }

  addTestCases(testCases: TestCase[]) {
    this.testCases.push(...testCases);
  }

  async generateReport(outputPath: string = './test-reports') {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dir = path.resolve(outputPath);
    
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const fileName = `test-report-${timestamp}.xlsx`;
    const filePath = path.join(dir, fileName);

    this.createSummarySheet();
    this.createDetailedSheets();
    this.createCategorySheets();
    this.createTrendsSheet();

    await this.workbook.xlsx.writeFile(filePath);
    console.log(`Excel report generated: ${filePath}`);

    return filePath;
  }

  private createSummarySheet() {
    const sheet = this.workbook.addWorksheet('Summary');
    
    const total = this.testCases.length;
    const passed = this.testCases.filter(t => t.status === 'Pass').length;
    const failed = this.testCases.filter(t => t.status === 'Fail').length;
    const skipped = this.testCases.filter(t => t.status === 'Skip').length;
    const blocked = this.testCases.filter(t => t.status === 'Blocked').length;
    const passRate = total > 0 ? ((passed / total) * 100).toFixed(2) : '0';

    sheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 },
    ];

    sheet.addRows([
      { metric: 'Report Generated', value: new Date().toLocaleString() },
      { metric: 'Test Execution Start', value: this.startTime.toLocaleString() },
      { metric: 'Test Execution End', value: new Date().toLocaleString() },
      { metric: 'Total Duration (ms)', value: Date.now() - this.startTime.getTime() },
      { metric: '', value: '' },
      { metric: 'Total Test Cases', value: total },
      { metric: 'Passed', value: passed },
      { metric: 'Failed', value: failed },
      { metric: 'Skipped', value: skipped },
      { metric: 'Blocked', value: blocked },
      { metric: 'Pass Rate (%)', value: passRate },
      { metric: '', value: '' },
      { metric: 'By Category', value: '' },
    ]);

    const categories = [...new Set(this.testCases.map(t => t.category))];
    categories.forEach(cat => {
      const catCases = this.testCases.filter(t => t.category === cat);
      const catPassed = catCases.filter(t => t.status === 'Pass').length;
      const catTotal = catCases.length;
      sheet.addRow({
        metric: `  ${cat}`,
        value: `${catPassed}/${catTotal} (${catTotal > 0 ? ((catPassed / catTotal) * 100).toFixed(2) : 0}%)`,
      });
    });

    sheet.addRow({ metric: '', value: '' });
    sheet.addRow({ metric: 'By Priority', value: '' });
    
    const priorities: TestCase['priority'][] = ['Critical', 'High', 'Medium', 'Low'];
    priorities.forEach(priority => {
      const priCases = this.testCases.filter(t => t.priority === priority);
      const priPassed = priCases.filter(t => t.status === 'Pass').length;
      const priTotal = priCases.length;
      sheet.addRow({
        metric: `  ${priority}`,
        value: `${priPassed}/${priTotal} (${priTotal > 0 ? ((priPassed / priTotal) * 100).toFixed(2) : 0}%)`,
      });
    });

    sheet.addRow({ metric: '', value: '' });
    sheet.addRow({ metric: 'By Type', value: '' });
    
    const types: TestCase['type'][] = ['Unit', 'Integration', 'E2E', 'API', 'Performance', 'Security'];
    types.forEach(type => {
      const typeCases = this.testCases.filter(t => t.type === type);
      const typePassed = typeCases.filter(t => t.status === 'Pass').length;
      const typeTotal = typeCases.length;
      sheet.addRow({
        metric: `  ${type}`,
        value: `${typePassed}/${typeTotal} (${typeTotal > 0 ? ((typePassed / typeTotal) * 100).toFixed(2) : 0}%)`,
      });
    });

    this.styleHeaderRow(sheet, 1);
  }

  private createDetailedSheets() {
    const sheet = this.workbook.addWorksheet('All Test Cases');
    
    sheet.columns = [
      { header: 'ID', key: 'id', width: 15 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Sub-Category', key: 'subCategory', width: 20 },
      { header: 'Title', key: 'title', width: 50 },
      { header: 'Description', key: 'description', width: 60 },
      { header: 'Priority', key: 'priority', width: 12 },
      { header: 'Type', key: 'type', width: 15 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Expected Result', key: 'expectedResult', width: 50 },
      { header: 'Actual Result', key: 'actualResult', width: 50 },
      { header: 'Error', key: 'error', width: 50 },
      { header: 'Duration (ms)', key: 'duration', width: 15 },
      { header: 'Timestamp', key: 'timestamp', width: 22 },
      { header: 'Tags', key: 'tags', width: 30 },
    ];

    this.testCases.forEach(tc => {
      sheet.addRow({
        ...tc,
        tags: tc.tags.join(', '),
      });
    });

    this.styleHeaderRow(sheet, 1);
    this.applyStatusColors(sheet, 'status', 8);
  }

  private createCategorySheets() {
    const categories = [...new Set(this.testCases.map(t => t.category))];
    
    categories.forEach(category => {
      const sanitizedName = category.replace(/[*?:\\\/\[\]]/g, '-').substring(0, 31);
      const sheet = this.workbook.addWorksheet(sanitizedName);
      const catCases = this.testCases.filter(t => t.category === category);
      
      sheet.columns = [
        { header: 'ID', key: 'id', width: 15 },
        { header: 'Sub-Category', key: 'subCategory', width: 20 },
        { header: 'Title', key: 'title', width: 50 },
        { header: 'Priority', key: 'priority', width: 12 },
        { header: 'Type', key: 'type', width: 15 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Expected Result', key: 'expectedResult', width: 50 },
        { header: 'Actual Result', key: 'actualResult', width: 50 },
        { header: 'Error', key: 'error', width: 50 },
        { header: 'Duration (ms)', key: 'duration', width: 15 },
      ];

      catCases.forEach(tc => sheet.addRow(tc));
      this.styleHeaderRow(sheet, 1);
      this.applyStatusColors(sheet, 'status', 6);
    });
  }

  private createTrendsSheet() {
    const sheet = this.workbook.addWorksheet('Trends & Metrics');
    
    sheet.columns = [
      { header: 'Metric', key: 'metric', width: 40 },
      { header: 'Value', key: 'value', width: 30 },
    ];

    const total = this.testCases.length;
    const passed = this.testCases.filter(t => t.status === 'Pass').length;
    const failed = this.testCases.filter(t => t.status === 'Fail').length;
    
    const avgDuration = this.testCases.reduce((sum, t) => sum + (t.duration || 0), 0) / total;
    const maxDuration = Math.max(...this.testCases.map(t => t.duration || 0));
    const minDuration = Math.min(...this.testCases.map(t => t.duration || 0));

    const criticalFailed = this.testCases.filter(t => t.priority === 'Critical' && t.status === 'Fail').length;
    const highFailed = this.testCases.filter(t => t.priority === 'High' && t.status === 'Fail').length;

    sheet.addRows([
      { metric: 'Overall Pass Rate', value: `${((passed / total) * 100).toFixed(2)}%` },
      { metric: 'Critical Tests Pass Rate', value: this.getPassRate('Critical') },
      { metric: 'High Priority Tests Pass Rate', value: this.getPassRate('High') },
      { metric: 'Average Test Duration (ms)', value: avgDuration.toFixed(2) },
      { metric: 'Max Test Duration (ms)', value: maxDuration },
      { metric: 'Min Test Duration (ms)', value: minDuration },
      { metric: 'Critical Failures', value: criticalFailed },
      { metric: 'High Priority Failures', value: highFailed },
      { metric: 'Flaky Tests (if any)', value: 'N/A - Single Run' },
      { metric: 'Test Coverage Target', value: '80%+' },
      { metric: 'Production Ready', value: failed === 0 && criticalFailed === 0 ? 'YES' : 'NO' },
    ]);

    this.styleHeaderRow(sheet, 1);
  }

  private getPassRate(priority: TestCase['priority']): string {
    const cases = this.testCases.filter(t => t.priority === priority);
    if (cases.length === 0) return 'N/A';
    const passed = cases.filter(t => t.status === 'Pass').length;
    return `${((passed / cases.length) * 100).toFixed(2)}%`;
  }

  private styleHeaderRow(sheet: ExcelJS.Worksheet, rowNum: number) {
    const row = sheet.getRow(rowNum);
    row.font = { bold: true, color: { argb: 'FFFFFF' } };
    row.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '4472C4' },
    };
    row.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    row.height = 25;
    
    sheet.views = [{ state: 'frozen', ySplit: 1 }];
  }

  private applyStatusColors(sheet: ExcelJS.Worksheet, statusCol: string, statusColIndex: number) {
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const statusCell = row.getCell(statusColIndex);
      const status = statusCell.value as string;
      
      switch (status) {
        case 'Pass':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'C6EFCE' } };
          statusCell.font = { color: { argb: '006100' } };
          break;
        case 'Fail':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC7CE' } };
          statusCell.font = { color: { argb: '9C0006' } };
          break;
        case 'Skip':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEB9C' } };
          statusCell.font = { color: { argb: '9C6500' } };
          break;
        case 'Blocked':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC7CE' } };
          statusCell.font = { color: { argb: '9C0006' }, bold: true };
          break;
      }
    });
  }

  static createTestCase(overrides: Partial<TestCase>): TestCase {
    return {
      id: `TC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      category: 'General',
      subCategory: 'General',
      title: 'Test Case',
      description: 'Test case description',
      priority: 'Medium',
      type: 'Unit',
      status: 'Pass',
      expectedResult: 'Expected behavior',
      actualResult: 'Actual behavior',
      duration: 0,
      timestamp: new Date().toISOString(),
      tags: [],
      ...overrides,
    };
  }
}

export const excelReporter = new ExcelTestReporter();