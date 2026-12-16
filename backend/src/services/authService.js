import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { createError } from '../utils/appError.js';
import {
  generateLinkCode,
  isSixDigitCode,
  isValidEmail,
  isValidPhone,
  normalizeEmail,
  normalizePhone,
} from '../utils/format.js';
import { sendVerificationEmail } from './emailService.js';
import { buildTelegramLink } from './telegramService.js';

function signToken(user) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function toSafeUser(row) {
  const linkCode = row.telegramLinkCode ?? row.telegram_link_code ?? null;
  const chatId = row.telegramChatId ?? row.telegram_chat_id ?? null;

  return {
    id: String(row.id),
    name: row.name,
    email: row.email || null,
    phone: row.phone,
    shopName: row.shopName ?? row.shop_name,
    role: row.role,
    isActive: row.isActive ?? row.is_active,
    emailVerified: Boolean(row.emailVerified ?? row.email_verified),
    telegramConnected: Boolean(chatId),
    telegramLinkCode: linkCode,
    telegramLinkUrl: buildTelegramLink(linkCode),
    createdAt: row.createdAt ?? row.created_at,
  };
}

export async function requestRegisterCode({ role = 'user', name, shopName = '', email, phone, password }) {
  const accountRole = role === 'customer' ? 'customer' : 'user';
  const cleanEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);
  const cleanShopName = accountRole === 'customer' ? '' : String(shopName || '').trim();

  if (!name || name.trim().length < 2 || name.trim().length > 80) {
    throw createError('Ism 2 dan 80 tagacha belgidan iborat bo‘lishi kerak', 400);
  }
  if (accountRole === 'user' && (cleanShopName.length < 2 || cleanShopName.length > 100)) {
    throw createError('Do‘kon nomi 2 dan 100 tagacha belgidan iborat bo‘lishi kerak', 400);
  }
  if (!isValidEmail(cleanEmail) || cleanEmail.length > 120) {
    throw createError('Email manzil noto‘g‘ri yoki juda uzun', 400);
  }
  if (!isValidPhone(normalizedPhone)) {
    throw createError('Telefon raqam noto‘g‘ri formatda (masalan: +998901234567)', 400);
  }
  if (!password || String(password).length < 6 || String(password).length > 128) {
    throw createError('Parol 6 dan 128 tagacha belgidan iborat bo‘lishi kerak', 400);
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const [existing, codeHash, passwordHash] = await Promise.all([
    pool.query('SELECT email, phone FROM users WHERE LOWER(email) = $1 OR phone = $2', [
      cleanEmail,
      normalizedPhone,
    ]),
    bcrypt.hash(code, 5),
    bcrypt.hash(String(password), 7),
  ]);

  if (existing.rows.length > 0) {
    const match = existing.rows[0];
    if (match.email?.toLowerCase() === cleanEmail) {
      throw createError('Bu email allaqachon ro‘yxatdan o‘tgan', 409);
    }
    throw createError('Bu telefon raqam allaqachon ro‘yxatdan o‘tgan', 409);
  }

  await pool.query(
    `INSERT INTO email_verifications (email, code_hash, name, shop_name, phone, role, password_hash, attempts, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 0, NOW() + INTERVAL '10 minutes')
     ON CONFLICT (email) DO UPDATE SET
       code_hash = EXCLUDED.code_hash,
       name = EXCLUDED.name,
       shop_name = EXCLUDED.shop_name,
       phone = EXCLUDED.phone,
       role = EXCLUDED.role,
       password_hash = EXCLUDED.password_hash,
       attempts = 0,
       expires_at = EXCLUDED.expires_at,
       created_at = NOW()`,
    [cleanEmail, codeHash, name.trim(), cleanShopName, normalizedPhone, accountRole, passwordHash]
  );

  const delivery = await sendVerificationEmail({
    toEmail: cleanEmail,
    name: name.trim(),
    code,
  });

  const result = {
    email: cleanEmail,
    emailSent: delivery.sent,
    message: delivery.sent
      ? 'Tasdiqlash kodi va havolasi emailingizga yuborildi'
      : 'Haqiqiy email borishi uchun backend/.env ga Gmail App Password yozing (hozircha test kod chiqarildi)',
  };
  if (delivery.devCode) {
    result.devCode = delivery.devCode;
  }
  return result;
}

export async function verifyAndRegister({ email, code }) {
  const cleanEmail = normalizeEmail(email);
  const cleanCode = String(code || '').trim();

  if (!isValidEmail(cleanEmail) || !isSixDigitCode(cleanCode)) {
    throw createError('Email va 6 xonali tasdiqlash kodini kiriting', 400);
  }

  const { rows } = await pool.query('SELECT * FROM email_verifications WHERE email = $1', [
    cleanEmail,
  ]);
  const pending = rows[0];

  if (!pending) {
    throw createError('Tasdiqlash so‘rovi topilmadi. Qaytadan kod so‘rang', 400);
  }

  if (new Date(pending.expires_at) < new Date()) {
    throw createError('Kodning amal qilish muddati tugagan. Yangi kod so‘rang', 400);
  }

  if (pending.attempts >= 5) {
    throw createError('Noto‘g‘ri urinishlar soni oshib ketdi. Yangi kod so‘rang', 429);
  }

  const isCodeValid = await bcrypt.compare(cleanCode, pending.code_hash);
  if (!isCodeValid) {
    await pool.query(
      'UPDATE email_verifications SET attempts = attempts + 1 WHERE email = $1',
      [cleanEmail]
    );
    throw createError('Tasdiqlash kodi noto‘g‘ri', 400);
  }

  const accountRole = pending.role === 'customer' ? 'customer' : 'user';
  const linkCode = generateLinkCode('u');
  let created;
  try {
    created = await pool.query(
      `INSERT INTO users (name, email, phone, shop_name, password_hash, role, email_verified, telegram_link_code)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE, $7)
       RETURNING *`,
      [pending.name, cleanEmail, pending.phone, pending.shop_name || '', pending.password_hash, accountRole, linkCode]
    );
  } catch (err) {
    if (err.code === '23505') {
      throw createError('Bu email yoki telefon raqam allaqachon ro‘yxatdan o‘tgan', 409);
    }
    throw err;
  }

  // Vaqtinchalik kodni fonda o'chirib, foydalanuvchiga darhol javob qaytaramiz
  pool.query('DELETE FROM email_verifications WHERE email = $1', [cleanEmail]).catch(() => {});

  const user = created.rows[0];
  const token = signToken(user);
  return { token, user: toSafeUser(user) };
}

export async function loginUser({ identifier, phone, password }) {
  const rawLogin = String(identifier || phone || '').trim();
  if (!rawLogin || !password) {
    throw createError('Email yoki telefon raqam hamda parolni kiriting', 400);
  }

  let queryResult;
  if (rawLogin.includes('@')) {
    const cleanEmail = normalizeEmail(rawLogin);
    if (!isValidEmail(cleanEmail)) {
      throw createError('Email formati noto‘g‘ri', 400);
    }
    queryResult = await pool.query('SELECT * FROM users WHERE LOWER(email) = $1', [cleanEmail]);
  } else {
    const normalizedPhone = normalizePhone(rawLogin);
    if (!isValidPhone(normalizedPhone)) {
      throw createError('Telefon raqam formati noto‘g‘ri', 400);
    }
    queryResult = await pool.query('SELECT * FROM users WHERE phone = $1', [normalizedPhone]);
  }

  const user = queryResult.rows[0];
  if (!user) {
    throw createError('Login yoki parol noto‘g‘ri', 401);
  }

  if (!user.is_active) {
    throw createError('Akkaunt bloklangan. Administratorga murojaat qiling', 403);
  }

  const isMatch = await bcrypt.compare(String(password), user.password_hash);
  if (!isMatch) {
    throw createError('Login yoki parol noto‘g‘ri', 401);
  }

  if (!user.telegram_link_code) {
    const newCode = generateLinkCode('u');
    const updated = await pool.query(
      'UPDATE users SET telegram_link_code = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [newCode, user.id]
    );
    const token = signToken(updated.rows[0]);
    return { token, user: toSafeUser(updated.rows[0]) };
  }

  const token = signToken(user);
  return { token, user: toSafeUser(user) };
}
