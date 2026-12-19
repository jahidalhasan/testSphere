import { test, expect } from '@playwright/test';
import { stringify } from 'csv-stringify/sync';

test.describe('Global setup', () => {
  test('record demo credentials for tests', async ({}) => {
    // Demo credentials are documented in PROJECT_PROGRESS.md and README.md
    // Tests use these credentials - no real personal information
    const adminCreds = { email: 'admin@testSphere.local', password: 'AdminPass123!' };
    const customerCreds = { email: 'customer@testSphere.local', password: 'CustomerPass123!' };
    console.log('Demo credentials:', adminCreds, customerCreds);
  });
});
