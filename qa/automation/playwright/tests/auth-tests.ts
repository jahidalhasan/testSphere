import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('successful registration', async ({ page }) => {
    await page.goto('/register');
    await page.fill('[name="name"]', 'Test User');
    await page.fill('[name="email"]', 'testuser@testSphere.local');
    await page.fill('[name="password"]', 'TestUserPass123!');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/$/);
    await expect(page.locator('.Toastify__toast')).toContainText('Account created');
  });

  test('duplicate registration', async ({ page }) => {
    await page.goto('/register');
    await page.fill('[name="name"]', 'Test User');
    await page.fill('[name="email"]', 'testuser@testSphere.local');
    await page.fill('[name="password"]', 'TestUserPass123!');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Email already registered');
    await expect(page.locator('.Toastify__toast')).toHaveAttribute('role', 'alert');
  });

  test('successful login', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'customer@testSphere.local');
    await page.fill('[name="password"]', 'CustomerPass123!');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Logged in');
    await expect(page).toHaveURL(/.*\/$/);
  });

  test('invalid login', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'customer@testSphere.local');
    await page.fill('[name="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Invalid credentials');
    await expect(page.locator('.Toastify__toast')).toHaveAttribute('role', 'alert');
  });

  test('logout', async ({ page, authContext }) => {
    // First login
    await page.goto('/login');
    await page.fill('[name="email"]', 'customer@testSphere.local');
    await page.fill('[name="password"]', 'CustomerPass123!');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Logged in');

    // Click logout
    await page.click('text=Sign out');
    await expect(page.locator('.Toastify__toast')).toContainText('Logged out');
    // Should be able to login again with same creds
    await page.fill('[name="email"]', 'customer@testSphere.local');
    await page.fill('[name="password"]', 'CustomerPass123!');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Logged in');
  });

  test('protected route access without token', async ({ page }) => {
    await page.goto('/orders');
    // Should redirect to login or show auth required
    const url = page.url();
    expect(url).toContain('/login') || expect(page.locator('.Toastify__toast')).toContainText('Authentication required');
  });

  test('password visibility toggle', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'customer@testSphere.local');
    // Toggle password visibility
    await page.click('button:has-text("Show")');
    await page.fill('[name="password"]', 'CustomerPass123!');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Logged in');
    
    // Toggle off and test with wrong password
    await page.click('button:has-text("Hide")');
    await page.fill('[name="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    await expect(page.locator('.Toastify__toast')).toContainText('Invalid credentials');
  });
});
