import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { dbAll, dbGet, dbRun } from '../services/db';
import { generateToken, AuthenticatedRequest } from '../middleware/auth';

export interface RegisterBody {
  name: string;
  email: string;
  password: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

export function register(req: Request, res: Response): void {
  const { name, email, password } = req.body as RegisterBody;

  if (!name || !email || !password) {
    res.status(400).json({ success: false, error: 'Name, email and password are required' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400).json({ success: false, error: 'Invalid email format' });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });
    return;
  }

  const emailLower = email.toLowerCase();
  const existing = dbGet('SELECT id FROM users WHERE email = ?', [emailLower]);
  if (existing) {
    res.status(409).json({ success: false, error: 'Email already registered' });
    return;
  }

  const id = crypto.randomUUID();
  const passwordHash = bcrypt.hashSync(password, 10);
  dbRun('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)', [
    id,
    name.trim(),
    emailLower,
    passwordHash,
    'customer',
  ]);

  const token = generateToken({ id, email: emailLower, role: 'customer' });
  res.status(201).json({
    success: true,
    token,
    user: { id, name: name.trim(), email: emailLower, role: 'customer' },
  });
}

export function login(req: Request, res: Response): void {
  const { email, password } = req.body as LoginBody;

  if (!email || !password) {
    res.status(400).json({ success: false, error: 'Email and password are required' });
    return;
  }

  const user = dbGet('SELECT id, name, email, password_hash, role FROM users WHERE email = ?', [
    email.toLowerCase(),
  ]) as { id: string; name: string; email: string; password_hash: string; role: string } | undefined;

  if (!user) {
    res.status(401).json({ success: false, error: 'Invalid credentials' });
    return;
  }

  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) {
    res.status(401).json({ success: false, error: 'Invalid credentials' });
    return;
  }

  const token = generateToken({ id: user.id, email: user.email, role: user.role as 'customer' | 'admin' });
  res.json({
    success: true,
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}

export function me(req: AuthenticatedRequest, res: Response): void {
  const user = dbGet(
    'SELECT id, name, email, role FROM users WHERE id = ?',
    [req.user?.id]
  ) as { id: string; name: string; email: string; role: string } | undefined;

  if (!user) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }

  res.json({ success: true, user });
}

export function logout(_req: Request, res: Response): void {
  res.json({ success: true, message: 'Logged out' });
}
