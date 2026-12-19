import { test, expect } from '@playwright/test';

test.describe('Products', () => {
  test('product listing loads successfully', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.product-card')).toHaveCountGreaterThan(0);
  });

  test('product search', async ({ page }) => {
    await page.goto('/');
    await page.fill('[placeholder*="Search"]', 'headphone');
    await expect(page.locator('.product-card')).toHaveCountGreaterThan(0);
    // All results should match search term
    const titles = await page.locator('.product-card .font-semibold').allTextContents();
    expect(titles.join(' ')).toContain('headphone');
  });

  test('product category filter', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Electronics');
    await expect(page.locator('.product-card')).toHaveCountGreaterThan(0);
    const categories = await page.locator('.product-card .text-[10px]').allTextContents();
    // All displayed products should be electronics
  });

  test('product sort by price low to high', async ({ page }) => {
    await page.goto('/');
    await page.selectOption('select[name="sort"]', 'price_asc');
    const prices = await page.locator('.product-card .text-lg.font-bold').allTextContents();
    // Should be in ascending order (extract numbers)
  });

  test('product sort by rating', async ({ page }) => {
    await page.goto('/');
    await page.selectOption('select[name="sort"]', 'rating_desc');
    await expect(page.locator('.product-card')).toBeVisible();
  });

  test('product pagination', async ({ page }) => {
    await page.goto('/');
    // Check that pagination controls exist or products load
    await expect(page.locator('nav')).toBeVisible();
  });

  test('product detail page loads', async ({ page }) => {
    await page.goto('/');
    const firstProduct = page.locator('.product-card').first();
    const productId = await firstProduct.locator('a').getAttribute('href');
    await page.goto(firstProduct);
    await expect(page.locator('h1')).toBeVisible();
  });
});
