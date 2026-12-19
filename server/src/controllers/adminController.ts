import { Request, Response } from 'express';
import { dbAll, dbGet } from '../services/db';
import { AuthenticatedRequest } from '../middleware/auth';

export function dashboard(req: AuthenticatedRequest, res: Response): void {
  const totalProducts = dbGet('SELECT COUNT(*) AS c FROM products') as { c: number };
  const totalUsers = dbGet('SELECT COUNT(*) AS c FROM users') as { c: number };
  const totalOrders = dbGet('SELECT COUNT(*) AS c FROM orders') as { c: number };
  const totalRevenue = dbGet('SELECT COALESCE(SUM(total),0) AS s FROM orders WHERE status IN (\'paid\',\'shipped\',\'delivered\')') as { s: number };
  const lowStock = dbAll('SELECT id, name, stock_quantity FROM products WHERE is_active = 1 AND stock_quantity > 0 AND stock_quantity <= 5 ORDER BY stock_quantity ASC LIMIT 5');

  res.json({
    success: true,
    data: {
      total_products: totalProducts.c,
      total_users: totalUsers.c,
      total_orders: totalOrders.c,
      total_revenue: Number(totalRevenue.s || 0),
      low_stock_products: lowStock,
    },
  });
}

export function listUsers(req: AuthenticatedRequest, res: Response): void {
  const users = dbAll(
    `SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC`
  ) as { id: string; name: string; email: string; role: string; created_at: string }[];
  res.json({ success: true, data: users });
}

export function listOrders(req: AuthenticatedRequest, res: Response): void {
  const orders = dbAll(
    `SELECT o.id, o.order_number, o.status, o.total, o.created_at, u.name AS customer_name, u.email AS customer_email
     FROM orders o JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC`
  ) as { id: string; order_number: string; status: string; total: number; created_at: string; customer_name: string; customer_email: string }[];
  res.json({ success: true, data: orders });
}

export function listProductsAdmin(req: AuthenticatedRequest, res: Response): void {
  const products = dbAll(
    `SELECT p.id, p.name, p.price, p.stock_quantity, p.is_active, c.name AS category_name
     FROM products p JOIN categories c ON c.id = p.category_id
     ORDER BY p.created_at DESC`
  ) as { id: string; name: string; price: number; stock_quantity: number; is_active: number; category_name: string }[];
  res.json({ success: true, data: products });
}
