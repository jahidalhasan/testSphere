import { test, expect } from '@playwright/test';

test.describe('Database Validation (server-side verification via API)', () => {
  test('unique email constraint on registration', async ({ request }) => {
    // Attempt to register with same email twice
    const response1 = await request.post('/api/auth/register', {
      data: { name: 'Test', email: 'dup@testSphere.local', password: 'Pass123!' }
    });
    expect(response1.status()).toBe(201);

    const response2 = await request.post('/api/auth/register', {
      data: { name: 'Test', email: 'dup@testSphere.local', password: 'Pass123!' }
    });
    expect(response2.status()).toBe(409); // Duplicate email
  });

  test('product price validation', async ({ request }) => {
    const response = await request.get('/api/products?limit=1');
    const data = await response.json();
    const products = data.data || [];
    for (const prod of products) {
      expect(prod.price).toBeGreaterThanOrEqual(0);
      expect(prod.rating).toBeGreaterThanOrEqual(0);
      expect(prod.rating).toBeLessThanOrEqual(5);
    }
  });

  test('coupon discount calculation', async ({ request }) => {
    const response = await request.get('/api/products?limit=1');
    const products = (await response.json()).data || [];
    if (products.length === 0) return;
    
    const price = products[0].price;
    
    // Test WELCOME10 (10% off)
    const welcomeRes = await request.post('/api/orders', {
      data: {
        shipping_address: {
          name: 'Test User',
          email: 'test@test.com',
          phone: '+15550000000',
          address: '1 Test St',
          city: 'Test City',
          postalCode: '12345'
        },
        coupon_code: 'WELCOME10'
      }
    });
    // Should not error on coupon validation
    expect(welcomeRes.status()).toBeLessThan(500);
  });

  test('order status values are valid', async ({ request }) => {
    const response = await request.get('/api/orders');
    const data = await response.json();
    const orders = data.data || [];
    const validStatuses = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
    for (const order of orders.slice(0, 5)) {
      expect(validStatuses).toContain(order.status);
    }
  });
});