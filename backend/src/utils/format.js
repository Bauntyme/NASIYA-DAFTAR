import crypto from 'node:crypto';

export function normalizePhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 9) {
    return `+998${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('998')) {
    return `+${digits}`;
  }
  return digits ? `+${digits}` : '';
}

export function isValidPhone(phone) {
  return /^\+\d{9,15}$/.test(phone);
}

export function normalizeEmail(rawEmail) {
  return String(rawEmail || '').trim().toLowerCase();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function hashCode(code) {
  return crypto.createHash('sha256').update(String(code).trim()).digest('hex');
}

export function parsePositiveId(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

// Matn ichidagi bo‘sh joy va vergullarni olib tashlab butun so‘m qiymatiga aylantiradi
export function parseSomAmount(rawValue, fallback = 0) {
  if (rawValue === undefined || rawValue === null || rawValue === '') {
    return fallback;
  }
  const cleaned = String(rawValue).replace(/[\s,]/g, '');
  return Math.round(Number(cleaned));
}

export function computeDebtStatus(amount, paidAmount) {
  if (paidAmount >= amount) return 'paid';
  if (paidAmount > 0) return 'partial';
  return 'unpaid';
}

export function calcRemaining(amount, paidAmount) {
  return Math.max(0, Number(amount || 0) - Number(paidAmount || 0));
}

export function formatMoney(value) {
  return new Intl.NumberFormat('uz-UZ').format(Number(value || 0));
}

export function generateLinkCode(prefix) {
  const random = crypto.randomBytes(4).toString('hex');
  return `${prefix}_${random}`;
}
