import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { createError } from '../utils/appError.js';
import { parsePositiveId } from '../utils/format.js';

// Foydalanuvchi ma'lumotini 10 soniya xotirada ushlab turadi (bazaga qayta-qayta so'rov yubormaslik uchun)
const userCache = {};
const CACHE_TTL_MS = 10 * 1000;

export function clearUserCache(userId) {
  if (userId) {
    delete userCache[userId];
  }
}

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

    const cached = userCache[userId];
    if (cached && cached.expiresAt > Date.now()) {
      if (!cached.user.isActive) {
        throw createError('Akkaunt bloklangan. Administratorga murojaat qiling', 403);
      }
      req.user = cached.user;
      return next();
    }

    const { rows } = await pool.query(
      `SELECT id, name, email, phone, shop_name, role, is_active, email_verified, telegram_chat_id, telegram_link_code, created_at
       FROM users WHERE id = $1`,
      [userId]
    );

    const row = rows[0];
    if (!row) {
      throw createError('Foydalanuvchi topilmadi', 401);
    }

    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      shopName: row.shop_name,
      role: row.role,
      isActive: row.is_active,
      emailVerified: row.email_verified,
      telegramChatId: row.telegram_chat_id,
      telegramLinkCode: row.telegram_link_code,
      createdAt: row.created_at,
    };

    userCache[userId] = { user, expiresAt: Date.now() + CACHE_TTL_MS };

    if (!user.isActive) {
      throw createError('Akkaunt bloklangan. Administratorga murojaat qiling', 403);
    }

    req.user = user;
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
