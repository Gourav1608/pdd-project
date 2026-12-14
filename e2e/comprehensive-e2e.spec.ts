import { test, expect, type Page } from '@playwright/test';

const emptyAccounts = { success: true, data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };
const emptyOrders = { success: true, data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } };
let clientErrors: string[] = [];

async function mockDashboardApis(page: Page) {
  await page.route('**/api/accounts**', route => route.fulfill({ json: emptyAccounts }));
  await page.route('**/api/orders**', route => route.fulfill({ json: emptyOrders }));
  await page.route('**/api/kill-switch**', route => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname.endsWith('/history')) return route.fulfill({ json: { success: true, data: [] } });
    if (pathname.endsWith('/stats')) return route.fulfill({ json: { success: true, data: { totalActivations: 0 } } });
    if (pathname.endsWith('/status')) return route.fulfill({ json: { success: true, data: { active: false, totalActivations: 0 } } });
    return route.fulfill({ json: { success: true, data: { active: false, totalActivations: 0 } } });
  });
}

test.describe('OMNI-SYNC browser smoke tests', () => {
  test.beforeEach(async ({ page }) => {
    clientErrors = [];
    page.on('pageerror', error => clientErrors.push(error.message));
    await mockDashboardApis(page);
  });

  test.afterEach(() => {
    expect(clientErrors, 'browser should not throw client-side exceptions').toEqual([]);
  });

  test('home route redirects to dashboard', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page).toHaveTitle(/OMNI-SYNC/);
  });

  test('dashboard displays its simulation notice', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByText('Simulation Mode Active')).toBeVisible();
  });

  const dashboardRoutes = [
    ['/dashboard/accounts', 'Accounts'],
    ['/dashboard/orders', 'Orders'],
    ['/dashboard/execution', 'Execution Feed'],
    ['/dashboard/risk', 'Risk & Kill Switch'],
    ['/dashboard/analytics', 'Analytics'],
    ['/dashboard/settings', 'Settings'],
  ] as const;

  for (const [route, heading] of dashboardRoutes) {
    test(`${route} renders the ${heading} screen`, async ({ page }) => {
      await page.goto(route);
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    });
  }

  test('sidebar navigation opens Accounts from the dashboard', async ({ page }) => {
    await page.goto('/dashboard');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Accounts' }).click();
    await expect(page).toHaveURL(/\/dashboard\/accounts$/);
    await expect(page.getByRole('heading', { name: 'Accounts', exact: true })).toBeVisible();
  });

  test('mobile sidebar can be opened', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/dashboard');
    const closeButton = page.getByRole('button', { name: 'Close sidebar' });
    if (await closeButton.isVisible()) await closeButton.click();
    await page.getByRole('button', { name: 'Open sidebar' }).click();
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Accounts' })).toBeVisible();
  });
});