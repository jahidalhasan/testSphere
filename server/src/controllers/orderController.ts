import { Request, Response } from 'express';
import { dbAll, dbGet, dbRun, dbExec } from '../services/db';
import { AuthenticatedRequest } from '../middleware/auth';

export interface Order {
  id: string;
  order_number: string;
  status: string;
  subtotal: number;
  discount: number;
  total: number;
  shipping_address: string;
  created_at: string;
}

function generateOrderNumber(): string {
  const date = new Date();
  const yyyymmdd = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `TS-${yyyymmdd}${random}`;
}

export function createOrder(req: AuthenticatedRequest, res: Response): void {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  const { shipping_address, coupon_code } = req.body as {
    shipping_address: Record<string, any>;
    coupon_code?: string;
  };

  if (!shipping_address || typeof shipping_address !== 'object') {
    res.status(400).json({ success: false, error: 'shipping_address is required' });
    return;
  }

  const cartItems = dbAll(
    `SELECT ci.id, ci.product_id, ci.quantity, p.price, p.stock_quantity
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ?`,
    [userId]
  ) as { id: string; product_id: string; quantity: number; price: number; stock_quantity: number }[];

  if (cartItems.length === 0) {
    res.status(400).json({ success: false, error: 'Cart is empty' });
    return;
  }

  // Validate stock and compute subtotal server-side (never trust client totals)
  let subtotal = 0;
  for (const item of cartItems) {
    if (item.quantity > item.stock_quantity) {
      res.status(400).json({ success: false, error: `Insufficient stock for product ${item.product_id}` });
      return;
    }
    subtotal += item.price * item.quantity;
  }

  // Coupon validation (server-side)
  let discount = 0;
  if (coupon_code) {
    const coupon = dbGet('SELECT * FROM coupons WHERE code = ? AND is_active = 1', [coupon_code]) as {
      id: string;
      discount_type: string;
      discount_value: number;
      min_purchase: number;
      max_uses: number;
      used_count: number;
      expires_at: string | null;
    } | undefined;
    if (!coupon) {
      res.status(400).json({ success: false, error: 'Invalid or inactive coupon' });
      return;
    }
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      res.status(400).json({ success: false, error: 'Coupon expired' });
      return;
    }
    if (coupon.used_count >= coupon.max_uses && coupon.max_uses > 0) {
      res.status(400).json({ success: false, error: 'Coupon usage limit reached' });
      return;
    }
    if (subtotal < coupon.min_purchase) {
      res.status(400).json({ success: false, error: `Minimum purchase of ${coupon.min_purchase} required for this coupon` });
      return;
    }

    if (coupon.discount_type === 'percent') {
      discount = (subtotal * coupon.discount_value) / 100;
    } else {
      discount = coupon.discount_value;
    }
    discount = Math.min(discount, subtotal);
  }

  const total = Math.max(subtotal - discount, 0);
  const orderId = crypto.randomUUID();
  const orderNumber = generateOrderNumber();
  const now = new Date().toISOString();
  const addressJson = JSON.stringify(shipping_address);

  dbExec('BEGIN TRANSACTION');
  try {
    dbRun(
      `INSERT INTO orders (id, user_id, order_number, status, subtotal, discount, total, shipping_address, created_at, updated_at)
       VALUES (?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`,
      [orderId, userId, orderNumber, subtotal, discount, total, addressJson, now, now]
    );

    for (const item of cartItems) {
      dbRun(
        `INSERT INTO order_items (id, order_id, product_id, quantity, price) VALUES (?, ?, ?, ?, ?)`,
        [crypto.randomUUID(), orderId, item.product_id, item.quantity, item.price]
      );
      dbRun(
        `UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?`,
        [item.quantity, item.product_id]
      );
    }

    if (coupon_code) {
      dbRun('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?', [coupon_code]);
    }

    dbRun('DELETE FROM cart_items WHERE user_id = ?', [userId]);
    dbExec('COMMIT');
  } catch (err) {
    dbExec('ROLLBACK');
    throw err;
  }

  res.status(201).json({
    success: true,
    data: { id: orderId, order_number: orderNumber, status: 'pending', subtotal, discount, total },
  });
}

export function listOrders(req: AuthenticatedRequest, res: Response): void {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  const rows = dbAll(
    `SELECT id, order_number, status, subtotal, discount, total, shipping_address, created_at
     FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  ) as Order[];

  const orders = rows.map((r) => ({ ...r, shipping_address: JSON.parse(r.shipping_address || '{}') }));
  res.json({ success: true, data: orders });
}

export function getOrder(req: AuthenticatedRequest, res: Response): void {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  const order = dbGet(
    `SELECT id, order_number, status, subtotal, discount, total, shipping_address, created_at
     FROM orders WHERE id = ? AND user_id = ?`,
    [req.params.id, userId]
  ) as Order | undefined;

  if (!order) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return;
  }

  const items = dbAll(
    `SELECT oi.product_id, p.name AS product_name, oi.quantity, oi.price
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`,
    [req.params.id]
  );

  res.json({
    success: true,
    data: { ...order, shipping_address: JSON.parse(order.shipping_address || '{}'), items },
  });
}

export function updateOrderStatus(req: AuthenticatedRequest, res: Response): void {
  const { status } = req.body as { status: string };
  const validStatuses = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
  if (!status || !validStatuses.includes(status)) {
    res.status(400).json({ success: false, error: 'Valid status is required' });
    return;
  }

  const existing = dbGet('SELECT id FROM orders WHERE id = ?', [req.params.id]);
  if (!existing) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return;
  }

  dbRun('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?', [status, new Date().toISOString(), req.params.id]);
  res.json({ success: true, message: 'Order status updated' });
}
