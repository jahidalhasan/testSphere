import { test, expect } from '@playwright/test';

test.describe('Checkout', () => {
  test('successful checkout with valid data', async ({ page, auth }) => {
    await page.goto('/cart');
    await page.click('text=Proceed to checkout');
    
    await page.fill('[name="name"]', 'Test User');
    await page.fill('[name="email"]', 'testuser@testSphere.local');
    await page.fill('[name="phone"]', '+1 555 000 0000');
    await page.fill('[name="address"]', '123 Test Street');
    await page.fill('[name="city"]', 'Test City');
    await page.fill('[name="postalCode"]', '12345');
    
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Order placed');
    await expect(page.locator('[data-testid="order-number"]')).toBeVisible();
  });

  test('checkout validation - required fields', async ({ page, auth }) => {
    await page.goto('/checkout');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Name is required');
    await expect(page.locator('.Toastify__toast')).toContainText('Email is required');
    await expect(page.locator('.Toastify__toast')).toContainText('Phone is required');
    await expect(page.locator('.Toastify__toast')).toContainText('Address is required');
    await expect(page.locator('.Toastify__toast')).toContainText('City is required');
    await expect(page.locator('.Toastify__toast')).toContainText('Postal code is required');
  });

  test('checkout with invalid postal code', async ({ page, auth }) => {
    await page.goto('/checkout');
    await page.fill('[name="name"]', 'Test User');
    await page.fill('[name="email"]', 'test@test.com');
    await page.fill('[name="phone"]', '+1 555 000 0000');
    await page.fill('[name="address"]', '123 Test Street');
    await page.fill('[name="city"]', 'Test City');
    await page.fill('[name="postalCode"]', 'invalid');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Invalid postal code');
  });

  test('checkout coupon validation', async ({ page, auth }) => {
    await page.goto('/cart');
    await page.click('text=Proceed to checkout');
    await page.fill('[name="coupon_code"]', 'INVALID10');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Invalid or inactive coupon');
  });

  test('checkout empty cart redirect', async ({ page, auth }) => {
    // Clear cart first or navigate with empty cart
    await page.goto('/checkout');
    await expect(page.locator('.empty-state')).toBeVisible() || 
      await page.locator('text=Your cart is empty').toBeVisible();
  });
});
