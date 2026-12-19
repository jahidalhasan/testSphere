import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { ensureReady } from './db';
import { dbAll, dbGet, dbRun } from '../services/db';

function hash(password: string): string {
  return bcrypt.hashSync(password, 10);
}

const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', description: 'Phones, laptops, headphones and more' },
  { name: 'Fashion', slug: 'fashion', description: 'Clothing, shoes and accessories' },
  { name: 'Home & Living', slug: 'home-living', description: 'Furniture, decor and kitchenware' },
  { name: 'Sports & Outdoors', slug: 'sports-outdoors', description: 'Fitness gear and outdoor equipment' },
  { name: 'Books & Media', slug: 'books-media', description: 'Books, movies and music' },
];
const PRODUCTS = [
  { name: 'Wireless Noise-Cancelling Headphones', category: 'Electronics', description: 'Premium over-ear headphones with active noise cancellation and 30-hour battery life.', price: 149.99, stock: 24, rating: 4.7, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', active: true },
  { name: 'Smartphone 128GB', category: 'Electronics', description: 'Unlocked smartphone with 6.1-inch OLED display and dual-camera system.', price: 599.00, stock: 15, rating: 4.5, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80', active: true },
  { name: 'Smartwatch Series 6', category: 'Electronics', description: 'Fitness-focused smartwatch with heart-rate monitoring and GPS.', price: 229.50, stock: 8, rating: 4.3, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80', active: true },
  { name: 'Mechanical Keyboard', category: 'Electronics', description: 'Tactile mechanical keyboard with RGB backlighting.', price: 89.00, stock: 0, rating: 4.6, image: 'https://images.unsplash.com/photo-1587829741301-dc798b93630f?w=500&q=80', active: true },
  { name: 'Portable Bluetooth Speaker', category: 'Electronics', description: 'Waterproof portable speaker with 20-hour playtime.', price: 49.99, stock: 32, rating: 4.4, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&q=80', active: true },
  { name: 'Organic Cotton T-Shirt', category: 'Fashion', description: 'Soft organic cotton t-shirt in classic fit.', price: 24.99, stock: 40, rating: 4.2, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80', active: true },
  { name: 'Slim Fit Jeans', category: 'Fashion', description: 'Comfort stretch slim-fit denim jeans.', price: 59.50, stock: 22, rating: 4.1, image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500&q=80', active: true },
  { name: 'Leather Backpack', category: 'Fashion', description: 'Genuine leather backpack with laptop compartment.', price: 79.00, stock: 6, rating: 4.5, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80', active: true },
  { name: 'Running Shoes', category: 'Sports & Outdoors', description: 'Lightweight running shoes with cushioned sole.', price: 85.00, stock: 18, rating: 4.4, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80', active: true },
  { name: 'Ceramic Dinnerware Set', category: 'Home & Living', description: '16-piece ceramic dinnerware set, microwave and dishwasher safe.', price: 45.00, stock: 12, rating: 4.3, image: 'https://images.unsplash.com/photo-1595480272477-74b8474299f8?w=500&q=80', active: true },
  { name: 'Aroma Diffuser', category: 'Home & Living', description: 'Ultrasonic essential oil diffuser with LED mood lighting.', price: 34.99, stock: 25, rating: 4.6, image: 'https://images.unsplash.com/photo-1616417608977-0b66f6ad055e?w=500&q=80', active: true },
  { name: 'Throw Blanket', category: 'Home & Living', description: 'Soft knit throw blanket for sofa or bed.', price: 29.99, stock: 30, rating: 4.2, image: 'https://images.unsplash.com/photo-1579457947148-478257388867?w=500&q=80', active: true },
  { name: 'Yoga Mat', category: 'Sports & Outdoors', description: 'Non-slip yoga mat with carrying strap.', price: 22.00, stock: 0, rating: 4.0, image: 'https://images.unsplash.com/photo-1544367567-0f28b003001b?w=500&q=80', active: true },
  { name: 'Dumbbell Set 20kg', category: 'Sports & Outdoors', description: 'Adjustable dumbbell set, 20kg total weight.', price: 65.00, stock: 9, rating: 4.5, image: 'https://images.unsplash.com/photo-1593574058838-c399e097da41?w=500&q=80', active: true },
  { name: 'Science Fiction Novel', category: 'Books & Media', description: 'Bestselling science fiction novel, paperback edition.', price: 14.99, stock: 50, rating: 4.1, image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&q=80', active: true },
  { name: 'Wireless Earbuds', category: 'Electronics', description: 'True wireless earbuds with charging case.', price: 69.00, stock: 14, rating: 4.3, image: 'https://images.unsplash.com/photo-1590658268037-6bf12265a8b9?w=500&q=80', active: true },
  { name: 'Desk Organizer', category: 'Home & Living', description: 'Mesh desk organizer for pens and stationery.', price: 18.50, stock: 40, rating: 3.9, image: 'https://images.unsplash.com/photo-1586520623929-c002797583cc?w=500&q=80', active: true },
  { name: 'Hiking Backpack', category: 'Sports & Outdoors', description: 'Water-resistant hiking backpack, 40L capacity.', price: 68.00, stock: 7, rating: 4.4, image: 'https://images.unsplash.com/photo-1547906712770-e8826c168b1b?w=500&q=80', active: true },
  { name: 'Coffee Maker', category: 'Home & Living', description: 'Programmable drip coffee maker with thermal carafe.', price: 54.99, stock: 11, rating: 4.5, image: 'https://images.unsplash.com/photo-1544787219-7f40ccb64c26?w=500&q=80', active: true },
  { name: 'Digital Camera', category: 'Electronics', description: 'Mirrorless digital camera with 16-50mm lens.', price: 449.00, stock: 3, rating: 4.6, image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80', active: true },
  { name: 'Running Socks (3 pairs)', category: 'Sports & Outdoors', description: 'Moisture-wicking athletic running socks.', price: 16.00, stock: 45, rating: 4.2, image: 'https://images.unsplash.com/photo-1544016613-c953270fbf09?w=500&q=80', active: true },
  { name: 'Leather Wallet', category: 'Fashion', description: 'Slim genuine leather bifold wallet.', price: 32.00, stock: 28, rating: 4.3, image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&q=80', active: true },
  { name: 'Table Lamp', category: 'Home & Living', description: 'Modern LED table lamp with touch control.', price: 38.00, stock: 16, rating: 4.4, image: 'https://images.unsplash.com/photo-1507482798817-fd38926c74c9?w=500&q=80', active: true },
];

const USERS = [
  { name: 'TestSphere Admin', email: 'admin@testSphere.local', password: 'AdminPass123!', role: 'admin' },
  { name: 'Demo Customer', email: 'customer@testSphere.local', password: 'CustomerPass123!', role: 'customer' },
  { name: 'Jane Doe', email: 'jane.doe@testSphere.local', password: 'CustomerPass123!', role: 'customer' },
];

const COUPONS = [
  { code: 'WELCOME10', discount_type: 'percent', discount_value: 10, min_purchase: 0, max_uses: 1000, used_count: 0, expires_at: null, is_active: true },
  { code: 'SAVE20', discount_type: 'percent', discount_value: 20, min_purchase: 100, max_uses: 500, used_count: 0, expires_at: null, is_active: true },
  { code: 'FIVEOFF', discount_type: 'fixed', discount_value: 5, min_purchase: 0, max_uses: 1000, used_count: 0, expires_at: null, is_active: true },
];

async function main(): Promise<void> {
  await ensureReady();

  for (const c of CATEGORIES) {
    dbRun('INSERT OR IGNORE INTO categories (id, name, slug, description) VALUES (?, ?, ?, ?)', [
      uuidv4(), c.name, c.slug, c.description,
    ]);
  }

  const categoryMap = new Map<string, string>();
  for (const row of dbAll('SELECT id, name FROM categories') as { id: string; name: string }[]) {
    categoryMap.set(row.name, row.id);
  }

  for (const u of USERS) {
    dbRun('INSERT OR IGNORE INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)', [
      uuidv4(), u.name, u.email.toLowerCase(), hash(u.password), u.role,
    ]);
  }

  for (const p of PRODUCTS) {
    dbRun(`INSERT OR IGNORE INTO products
      (id, category_id, name, description, price, stock_quantity, image_url, rating, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
      uuidv4(), categoryMap.get(p.category)!, p.name, p.description, p.price, p.stock, p.image, p.rating, p.active ? 1 : 0,
    ]);
  }

  for (const c of COUPONS) {
    dbRun(`INSERT OR IGNORE INTO coupons
      (id, code, discount_type, discount_value, min_purchase, max_uses, used_count, expires_at, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
      uuidv4(), c.code, c.discount_type, c.discount_value, c.min_purchase, c.max_uses, c.used_count, c.expires_at, c.is_active ? 1 : 0,
    ]);
  }

  const customerRow = dbGet("SELECT id FROM users WHERE email = ?", ['customer@testSphere.local']) as { id: string } | undefined;
  if (customerRow) {
    const productRows = dbAll('SELECT id, price FROM products WHERE is_active = 1 LIMIT 3') as { id: string; price: number }[];
    const orderId = uuidv4();
    const orderNumber = 'TS-20240001';
    let subtotal = 0;
    for (const pr of productRows) {
      subtotal += pr.price;
      dbRun(`INSERT INTO order_items (id, order_id, product_id, quantity, price) VALUES (?, ?, ?, ?, ?)`, [
        uuidv4(), orderId, pr.id, 1, pr.price,
      ]);
    }
    dbRun(`INSERT INTO orders
      (id, user_id, order_number, status, subtotal, discount, total, shipping_address)
      VALUES (?, ?, ?, 'delivered', ?, 0, ?, ?)`, [
      orderId, customerRow.id, orderNumber, subtotal, subtotal,
      JSON.stringify({ name: 'Demo Customer', email: 'customer@testSphere.local', address: '123 Demo Street', city: 'Demo City', postalCode: '12345' }),
    ]);
  }

  console.log('Database seeded successfully.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to seed database:', err);
  process.exit(1);
});


