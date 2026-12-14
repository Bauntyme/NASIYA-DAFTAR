import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { createError } from '../utils/appError.js';
import { parsePositiveId } from '../utils/format.js';

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      throw createError('Avtorizatsiya talab qilinadi', 401);
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      throw createError('Token yaroqsiz yoki muddati tugagan', 401);
    }

    const userId = parsePositiveId(payload.userId);
    if (!userId) {
      throw createError('Token yaroqsiz', 401);
    }

    const { rows } = await pool.query(
      `SELECT id, name, email, phone, shop_name, role, is_active, email_verified, telegram_chat_id, telegram_link_code, created_at
       FROM users WHERE id = $1`,
      [userId]
    );

    const user = rows[0];
    if (!user) {
      throw createError('Foydalanuvchi topilmadi', 401);
    }

    if (!user.is_active) {
      throw createError('Akkaunt bloklangan. Administratorga murojaat qiling', 403);
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      shopName: user.shop_name,
      role: user.role,
      isActive: user.is_active,
      emailVerified: user.email_verified,
      telegramChatId: user.telegram_chat_id,
      telegramLinkCode: user.telegram_link_code,
      createdAt: user.created_at,
    };
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(createError('Bu amal uchun ruxsat yo‘q', 403));
    }
    next();
  };
}
