import { ExcelTestReporter, type TestCase } from '../src/lib/test-utils/excel-reporter';

const category = process.env.HTTP_SUITE || 'performance';
const count = Number.parseInt(process.env.TEST_CASE_COUNT || '500', 10);
const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:3000';
const outputDir = process.env.REPORT_DIR || './test-reports';
const p95LimitMs = Number.parseInt(process.env.P95_LIMIT_MS || '2000', 10);
const routes = [
  '/',
  '/dashboard',
  '/dashboard/accounts',
  '/dashboard/orders',
  '/dashboard/execution',
  '/dashboard/risk',
  '/dashboard/analytics',
  '/dashboard/settings',
];

if (!['deployment', 'performance'].includes(category)) {
  throw new Error(`Unsupported HTTP_SUITE: ${category}`);
}
if (!Number.isInteger(count) || count < 1) {
  throw new Error('TEST_CASE_COUNT must be a positive integer');
}

async function run(): Promise<void> {
  const startedAt = Date.now();
  const results: TestCase[] = [];
  const concurrency = category === 'performance' ? 10 : 1;

  for (let offset = 0; offset < count; offset += concurrency) {
    const batch = Array.from({ length: Math.min(concurrency, count - offset) }, (_, slot) => offset + slot);
    const batchResults = await Promise.all(batch.map(executeRequest));
    results.push(...batchResults);
  }

  const durations = results.map(result => result.duration || 0).sort((a, b) => a - b);
  const p95 = durations[Math.min(durations.length - 1, Math.ceil(durations.length * 0.95) - 1)] || 0;
  const p95Pass = category !== 'performance' || p95 <= p95LimitMs;
  if (!p95Pass) {
    results.push(ExcelTestReporter.createTestCase({
      id: `${category.toUpperCase()}-P95-GATE`,
      category: category === 'performance' ? 'Performance' : 'Deployment Status',
      subCategory: 'Latency threshold',
      title: `P95 response time <= ${p95LimitMs} ms`,
      description: `P95 over ${count} HTTP requests to local app routes`,
      priority: 'High',
      type: category === 'performance' ? 'Performance' : 'Integration',
      status: 'Fail',
      expectedResult: `P95 <= ${p95LimitMs} ms`,
      actualResult: `P95 = ${p95} ms`,
      duration: p95,
      timestamp: new Date().toISOString(),
      tags: [category, 'p95', 'http'],
    }));
  }

  const reporter = new ExcelTestReporter();
  reporter.addTestCases(results);
  const reportPath = await reporter.generateReport(outputDir);
  const failed = results.filter(result => result.status === 'Fail').length;
  console.log(`${category}: ${results.length - failed}/${results.length} passed; p95=${p95}ms; elapsed=${Date.now() - startedAt}ms`);
  console.log(`Excel report: ${reportPath}`);
  if (failed > 0) process.exitCode = 1;
}

async function executeRequest(index: number): Promise<TestCase> {
  const route = routes[index % routes.length];
  const started = Date.now();
  const categoryName = category === 'performance' ? 'Performance' : 'Deployment Status';
  const tags = [category, 'http', route.replaceAll('/', '-').toLowerCase()];

  try {
    const response = await fetch(new URL(route, baseUrl), { redirect: 'follow' });
    const body = await response.text();
    const duration = Date.now() - started;
    const passed = (response.status === 200 || response.status === 307 || response.status === 308) && body.toLowerCase().includes('<html');
    return ExcelTestReporter.createTestCase({
      id: `${category.toUpperCase()}-${String(index + 1).padStart(4, '0')}`,
      category: categoryName,
      subCategory: route,
      title: `${category === 'performance' ? 'Load response' : 'Route availability'} ${index + 1}: ${route}`,
      description: `Real HTTP GET ${route} against ${baseUrl}`,
      priority: 'Medium',
      type: category === 'performance' ? 'Performance' : 'Integration',
      status: passed ? 'Pass' : 'Fail',
      expectedResult: 'HTTP 200 or an approved 307/308 redirect, with an HTML document',
      actualResult: `HTTP ${response.status}; HTML=${body.toLowerCase().includes('<html')}`,
      error: passed ? undefined : `Unexpected HTTP response for ${route}`,
      duration,
      timestamp: new Date().toISOString(),
      tags,
    });
  } catch (error) {
    return ExcelTestReporter.createTestCase({
      id: `${category.toUpperCase()}-${String(index + 1).padStart(4, '0')}`,
      category: categoryName,
      subCategory: route,
      title: `${category === 'performance' ? 'Load response' : 'Route availability'} ${index + 1}: ${route}`,
      description: `Real HTTP GET ${route} against ${baseUrl}`,
      priority: 'Critical',
      type: category === 'performance' ? 'Performance' : 'Integration',
      status: 'Fail',
      expectedResult: 'HTTP 200 or an approved 307/308 redirect, with an HTML document',
      actualResult: 'Request failed',
      error: error instanceof Error ? error.message : String(error),
      duration: Date.now() - started,
      timestamp: new Date().toISOString(),
      tags,
    });
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});