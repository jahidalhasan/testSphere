import { test, expect } from '@playwright/test';

test.describe('Admin', () => {
  test('admin login', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'admin@testSphere.local');
    await page.fill('[name="password"]', 'AdminPass123!');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Logged in');
    await expect(page).toHaveURL(/.*\/$/);
  });

  test('admin dashboard access', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await expect(page.locator('.container-page')).toBeVisible();
    await expect(page.locator('text=Total products')).toBeVisible();
  });

  test('admin product listing', async ({ page }) => {
    await page.goto('/admin/products');
    await expect(page.locator('.product-card')).toHaveCountGreaterThan(0);
  });

  test('admin unauthorized customer access', async ({ page, auth }) => {
    // Regular customer trying to access admin
    await page.goto('/admin/dashboard');
    // Should get 403 or redirect
    const url = page.url();
    expect(url).not.toContain('/admin') || await expect(page.locator('.Toastify__toast')).toContainText('Forbidden');
  });

  test('admin order management', async ({ page }) => {
    await page.goto('/admin/orders');
    await expect(page.locator('table')).toBeVisible() || await expect(page.locator('.orders-table')).toBeVisible();
  });
});
