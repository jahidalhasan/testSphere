import { test, expect } from '@playwright/test';

test.describe('Responsive Testing', () => {
  const viewports = [
    { name: 'Mobile', width: 360, height: 640 },
    { name: 'Tablet', width: 768, height: 1024 },
    { name: 'Desktop', width: 1440, height: 900 },
  ];

  for (const vp of viewports) {
    test(`viewport: ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      // Page should load without horizontal overflow
      await expect(page).toHaveCSS('overflow-x', 'hidden');
      // Main content should be visible
      await expect(page.locator('.container-page')).toBeVisible();
    });
  }

  test('mobile navigation toggles', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');
    await page.click('text=Menu');
    await expect(page.locator('.nav-mobile')).toBeVisible();
  });

  test('desktop navigation visible', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('.nav-desktop')).toBeVisible();
  });

  test('no horizontal scroll at any viewport', async ({ page }) => {
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2); // allow 2px for borders
    }
  });
});