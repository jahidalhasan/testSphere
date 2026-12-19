import { Request, Response } from 'express';
import { dbAll, dbGet, dbRun } from '../services/db';
import { AuthenticatedRequest } from '../middleware/auth';

export interface CartItem {
  id: string;
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
  image_url: string | null;
  stock_quantity: number;
  line_total: number;
}

export function getCart(req: AuthenticatedRequest, res: Response): void {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  const rows = dbAll(
    `SELECT ci.id, ci.product_id, p.name AS product_name, p.price, ci.quantity,
            p.image_url, p.stock_quantity, (p.price * ci.quantity) AS line_total
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ?`,
    [userId]
  ) as CartItem[];

  const items = rows.map((r) => ({
    product_id: r.product_id,
    name: r.product_name,
    price: r.price,
    quantity: r.quantity,
    image_url: r.image_url,
    stock_quantity: r.stock_quantity,
  }));
  const subtotal = rows.reduce((sum, item) => sum + item.price * item.quantity, 0);

  res.json({ success: true, data: { items, subtotal: Number(subtotal.toFixed(2)), item_count: items.reduce((s, i) => s + i.quantity, 0) } });
}

export function addToCart(req: AuthenticatedRequest, res: Response): void {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  const { product_id, quantity } = req.body as { product_id: string; quantity?: number };
  if (!product_id) {
    res.status(400).json({ success: false, error: 'product_id is required' });
    return;
  }

  const qty = Math.max(parseInt(quantity as any, 10) || 1, 1);

  const product = dbGet('SELECT id, stock_quantity FROM products WHERE id = ? AND is_active = 1', [product_id]);
  if (!product) {
    res.status(404).json({ success: false, error: 'Product not found or inactive' });
    return;
  }

  const existing = dbGet('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?', [userId, product_id]) as { id: string; quantity: number } | undefined;
  const newQty = existing ? existing.quantity + qty : qty;

  if (newQty > product.stock_quantity) {
    res.status(400).json({ success: false, error: `Only ${product.stock_quantity} unit(s) in stock` });
    return;
  }

  if (existing) {
    dbRun('UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?', [newQty, new Date().toISOString(), existing.id]);
  } else {
    const id = crypto.randomUUID();
    dbRun('INSERT INTO cart_items (id, user_id, product_id, quantity) VALUES (?, ?, ?, ?)', [id, userId, product_id, newQty]);
  }

  res.json({ success: true, message: 'Added to cart' });
}

export function updateCartItem(req: AuthenticatedRequest, res: Response): void {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  const { quantity } = req.body as { quantity?: number };
  const qty = parseInt(quantity as any, 10);
  if (!Number.isInteger(qty) || qty < 1) {
    res.status(400).json({ success: false, error: 'Quantity must be a positive integer' });
    return;
  }

  const item = dbGet('SELECT ci.id, ci.quantity, p.stock_quantity FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.id = ? AND ci.user_id = ?', [
    req.params.id,
    userId,
  ]) as { id: string; quantity: number; stock_quantity: number } | undefined;

  if (!item) {
    res.status(404).json({ success: false, error: 'Cart item not found' });
    return;
  }

  if (qty > item.stock_quantity) {
    res.status(400).json({ success: false, error: `Only ${item.stock_quantity} unit(s) in stock` });
    return;
  }

  dbRun('UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?', [qty, new Date().toISOString(), item.id]);
  res.json({ success: true, message: 'Cart updated' });
}

export function removeCartItem(req: AuthenticatedRequest, res: Response): void {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  const item = dbGet('SELECT id FROM cart_items WHERE id = ? AND user_id = ?', [req.params.id, userId]);
  if (!item) {
    res.status(404).json({ success: false, error: 'Cart item not found' });
    return;
  }

  dbRun('DELETE FROM cart_items WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Removed from cart' });
}
