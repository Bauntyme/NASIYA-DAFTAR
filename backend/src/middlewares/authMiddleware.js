import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePositiveId } from '../utils/format.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    throw new AppError('Avtorizatsiya talab qilinadi', 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError('Token yaroqsiz yoki muddati tugagan', 401);
  }

  const userId = parsePositiveId(payload.userId);
  if (!userId) {
    throw new AppError('Token yaroqsiz', 401);
  }

  const { rows } = await pool.query(
    `SELECT id, name, email, phone, shop_name, role, is_active, email_verified, telegram_chat_id, telegram_link_code, created_at
     FROM users WHERE id = $1`,
    [userId]
  );

  const user = rows[0];
  if (!user) {
    throw new AppError('Foydalanuvchi topilmadi', 401);
  }

  if (!user.is_active) {
    throw new AppError('Akkaunt bloklangan. Administratorga murojaat qiling', 403);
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
});

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('Bu amal uchun ruxsat yo‘q', 403));
    }
    next();
  };
}
