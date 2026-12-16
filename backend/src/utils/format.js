// Matn ichidan faqat raqamlarni ajratib oladi
export function onlyDigits(text) {
  let result = '';
  for (const ch of String(text || '')) {
    if (ch >= '0' && ch <= '9') {
      result += ch;
    }
  }
  return result;
}

export function normalizePhone(rawPhone) {
  const digits = onlyDigits(rawPhone);
  if (digits.length === 9) {
    return `+998${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('998')) {
    return `+${digits}`;
  }
  return digits ? `+${digits}` : '';
}

export function isValidPhone(phone) {
  if (!phone || !phone.startsWith('+')) return false;
  const digits = onlyDigits(phone);
  return phone.length === digits.length + 1 && digits.length >= 9 && digits.length <= 15;
}

export function normalizeEmail(rawEmail) {
  return String(rawEmail || '').trim().toLowerCase();
}

export function isValidEmail(email) {
  const value = String(email || '').trim();
  if (!value || value.includes(' ')) return false;
  const parts = value.split('@');
  if (parts.length !== 2) return false;
  const [localPart, domainPart] = parts;
  return (
    localPart.length > 0 &&
    domainPart.includes('.') &&
    !domainPart.startsWith('.') &&
    !domainPart.endsWith('.')
  );
}

export function isSixDigitCode(code) {
  const text = String(code || '').trim();
  return text.length === 6 && onlyDigits(text).length === 6;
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
  const cleaned = String(rawValue).split(' ').join('').split(',').join('');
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

// Sonni har 3 xonada bo‘sh joy bilan ajratadi (masalan: 150000 -> "150 000")
export function formatMoney(value) {
  const str = String(Math.round(Number(value || 0)));
  let result = '';
  let count = 0;
  for (let i = str.length - 1; i >= 0; i -= 1) {
    result = str[i] + result;
    count += 1;
    if (count % 3 === 0 && i !== 0 && str[i - 1] !== '-') {
      result = ' ' + result;
    }
  }
  return result;
}

export function generateLinkCode(prefix) {
  const randomText = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${randomText}`;
}

export function escapeHtml(rawValue) {
  return String(rawValue || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
