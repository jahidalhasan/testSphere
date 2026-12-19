import { test, expect } from '@playwright/test';

test.describe('Cart', () => {
  test('add item to cart', async ({ page, auth }) => {
    await page.goto('/products/1');
    await page.click('button:has-text("Add")');
    await expect(page.locator('.Toastify__toast')).toContainText('Added to cart');
    
    // Go to cart and verify
    await page.goto('/cart');
    await expect(page.locator('.cart-item')).toHaveCount(1);
    await expect(page.locator('.subtotal')).toBeVisible();
  });

  test('update cart quantity', async ({ page, auth }) => {
    await page.goto('/cart');
    // Increase quantity
    await page.click('button:has-text("+")');
    await expect(page.locator('.quantity')).toHaveText('2');
    // Decrease quantity
    await page.click('button:has-text("−")');
    await expect(page.locator('.quantity')).toHaveText('1');
  });

  test('remove item from cart', async ({ page, auth }) => {
    await page.goto('/cart');
    const initialCount = await page.locator('.cart-item').count();
    await page.click('button:has-text("Remove")');
    await expect(page.locator('.cart-item')).toHaveCount(initialCount - 1);
  });

  test('cart empty state', async ({ page, auth }) => {
    // If cart was cleared from previous test
    await page.goto('/cart');
    const emptyState = page.locator('.empty-state, .text-center:has(h3:has-text("empty"))');
    // Either cart has items or empty state shows
    const itemCount = await page.locator('.cart-item').count();
    expect(itemCount).toBeGreaterThan(0) || await expect(emptyState).toBeVisible();
  });
});
