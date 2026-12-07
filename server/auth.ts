import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'fieldmind-dev-secret-key-change-in-prod';
const TOKEN_EXPIRY = '24h';

export interface DbUser {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  role: 'farmer' | 'admin';
  phone: string | null;
  location: string | null;
  farm_size_acres: number | null;
  is_active: number;
  created_at: string;
}

export interface SafeUser {
  id: number;
  full_name: string;
  email: string;
  role: 'farmer' | 'admin';
  phone: string | null;
  location: string | null;
  farm_size_acres: number | null;
  is_active: boolean;
  created_at: string;
}

export interface AuthenticatedRequest extends Request {
  user?: SafeUser;
}

export function sanitizeUser(u: DbUser): SafeUser {
  return {
    id: u.id,
    full_name: u.full_name,
    email: u.email,
    role: u.role,
    phone: u.phone,
    location: u.location,
    farm_size_acres: u.farm_size_acres,
    is_active: Boolean(u.is_active),
    created_at: u.created_at,
  };
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

export function signToken(user: SafeUser): string {
  return jwt.sign({ sub: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: TOKEN_EXPIRY,
  });
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ detail: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as unknown as { sub: number };
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(decoded.sub)) as unknown as DbUser | undefined;
    if (!row || !row.is_active) {
      res.status(401).json({ detail: 'Account is inactive or no longer exists.' });
      return;
    }
    req.user = sanitizeUser(row);
    next();
  } catch {
    res.status(401).json({ detail: 'Invalid or expired authentication token.' });
  }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ detail: 'Administrator privileges required.' });
      return;
    }
    next();
  });
}
