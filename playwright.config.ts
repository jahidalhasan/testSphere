import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './qa/automation/playwright/tests',
  timeout: 30000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: true,
  workers: process.env.CI ? 1 : 4,
  reporter: [
    ['list'],
    ['html', { outputFolder: './qa/automation/playwright/reports/html' }],
    ['json'],
    ['dot'],
    ['junit', { outputFile: './qa/automation/playwright/reports/junit/playwright.xml' }],
  ],
  use: {
    baseURL: 'http://localhost:5000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    headless: process.env.CI === 'true',
    locale: 'en-US',
    timezone: 'America/New_York',
    // Chromium as default CI browser
    // Firefox and WebKit available where supported
    actionTimeout: 10000,
    navigationTimeout: 30000,
  },

  projects: [
    {
      name: 'Chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'Firefox',
      use: {
        ...devices['Firefox Desktop'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'WebKit',
      use: {
        ...devices['Safari Technology Preview'],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],

});
