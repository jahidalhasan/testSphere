import { Request, Response } from 'express';
import { dbAll, dbGet, dbRun } from '../services/db';
import { AuthenticatedRequest } from '../middleware/auth';

export interface Product {
  id: string;
  category_id: string;
  category_name: string;
  name: string;
  description: string | null;
  price: number;
  stock_quantity: number;
  image_url: string | null;
  rating: number;
  is_active: number;
}

export function listProducts(req: Request, res: Response): void {
  const { search, category, sort, page = '1', limit = '20' } = req.query as {
    search?: string;
    category?: string;
    sort?: 'price_asc' | 'price_desc' | 'rating_desc' | 'name_asc';
    page?: string;
    limit?: string;
  };

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const offset = (pageNum - 1) * limitNum;

  let sql = `
    SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description,
           p.price, p.stock_quantity, p.image_url, p.rating, p.is_active
    FROM products p
    JOIN categories c ON c.id = p.category_id
    WHERE p.is_active = 1
  `;
  const params: any[] = [];

  if (search) {
    sql += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
    const term = `%${search}%`;
    params.push(term, term);
  }

  if (category) {
    sql += ` AND c.slug = ?`;
    params.push(category);
  }

  switch (sort) {
    case 'price_asc':
      sql += ` ORDER BY p.price ASC`;
      break;
    case 'price_desc':
      sql += ` ORDER BY p.price DESC`;
      break;
    case 'rating_desc':
      sql += ` ORDER BY p.rating DESC`;
      break;
    case 'name_asc':
      sql += ` ORDER BY p.name ASC`;
      break;
    default:
      sql += ` ORDER BY p.created_at DESC`;
  }

  sql += ` LIMIT ? OFFSET ?`;
  params.push(limitNum, offset);

  let countQuery = `SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id = p.category_id WHERE p.is_active = 1`;
  const countParams: any[] = [];
  if (search) {
    countQuery += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
    const term = `%${search}%`;
    countParams.push(term, term);
  }
  if (category) {
    countQuery += ` AND c.slug = ?`;
    countParams.push(category);
  }

  const rows = dbAll(sql, params) as Product[];
  const [{ total }] = dbAll(countQuery, countParams) as { total: number }[];

  res.json({
    success: true,
    data: rows,
    meta: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
}

export function getProduct(req: Request, res: Response): void {
  const product = dbGet(
    `SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description,
           p.price, p.stock_quantity, p.image_url, p.rating, p.is_active
     FROM products p JOIN categories c ON c.id = p.category_id
     WHERE p.id = ?`,
    [req.params.id]
  ) as Product | undefined;

  if (!product) {
    res.status(404).json({ success: false, error: 'Product not found' });
    return;
  }

  res.json({ success: true, data: product });
}

export function createProduct(req: AuthenticatedRequest, res: Response): void {
  const {
    category_id,
    name,
    description,
    price,
    stock_quantity,
    image_url,
    rating,
  } = req.body as {
    category_id: string;
    name: string;
    description?: string;
    price: number;
    stock_quantity?: number;
    image_url?: string;
    rating?: number;
  };

  if (!category_id || !name || price === undefined || price === null) {
    res.status(400).json({ success: false, error: 'category_id, name and price are required' });
    return;
  }
  if (typeof price !== 'number' || price < 0) {
    res.status(400).json({ success: false, error: 'Price must be a non-negative number' });
    return;
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  dbRun(
    `INSERT INTO products (id, category_id, name, description, price, stock_quantity, image_url, rating, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    [id, category_id, name, description || null, price, stock_quantity || 0, image_url || null, rating || 0, now, now]
  );

  res.status(201).json({ success: true, data: { id, category_id, name, price } });
}

export function updateProduct(req: AuthenticatedRequest, res: Response): void {
  const existing = dbGet('SELECT id FROM products WHERE id = ?', [req.params.id]);
  if (!existing) {
    res.status(404).json({ success: false, error: 'Product not found' });
    return;
  }

  const { category_id, name, description, price, stock_quantity, image_url, rating, is_active } =
    req.body as Record<string, any>;

  const fields: string[] = [];
  const params: any[] = [];
  if (category_id !== undefined) { fields.push('category_id = ?'); params.push(category_id); }
  if (name !== undefined) { fields.push('name = ?'); params.push(name); }
  if (description !== undefined) { fields.push('description = ?'); params.push(description); }
  if (price !== undefined) {
    if (typeof price !== 'number' || price < 0) {
      res.status(400).json({ success: false, error: 'Price must be a non-negative number' });
      return;
    }
    fields.push('price = ?'); params.push(price);
  }
  if (stock_quantity !== undefined) { fields.push('stock_quantity = ?'); params.push(stock_quantity); }
  if (image_url !== undefined) { fields.push('image_url = ?'); params.push(image_url); }
  if (rating !== undefined) { fields.push('rating = ?'); params.push(rating); }
  if (is_active !== undefined) { fields.push('is_active = ?'); params.push(is_active ? 1 : 0); }

  fields.push('updated_at = ?');
  params.push(new Date().toISOString());
  params.push(req.params.id);

  dbRun(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, params);

  res.json({ success: true, message: 'Product updated' });
}

export function deleteProduct(req: AuthenticatedRequest, res: Response): void {
  const existing = dbGet('SELECT id FROM products WHERE id = ?', [req.params.id]);
  if (!existing) {
    res.status(404).json({ success: false, error: 'Product not found' });
    return;
  }

  dbRun('DELETE FROM products WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Product deleted' });
}
