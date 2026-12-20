// Matn ichidan faqat raqamlarni ajratib oladi
export function onlyDigits(rawValue) {
  let result = '';
  for (const ch of String(rawValue || '')) {
    if (ch >= '0' && ch <= '9') {
      result += ch;
    }
  }
  return result;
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

// Kiritilayotgan raqamlarni har 3 xonadan bo‘sh joy bilan ajratadi (masalan: 150000 -> 150 000)
export function formatMoneyInput(rawValue) {
  const digits = onlyDigits(rawValue);
  if (!digits) return '';

  let result = '';
  let count = 0;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    result = digits[i] + result;
    count += 1;
    if (count % 3 === 0 && i !== 0) {
      result = ' ' + result;
    }
  }
  return result;
}

export function formatMoney(amount) {
  const num = Math.round(Number(amount || 0));
  const formatted = formatMoneyInput(Math.abs(num)) || '0';
  return num < 0 ? `-${formatted} so‘m` : `${formatted} so‘m`;
}

export function parseMoneyInput(rawValue) {
  const digits = onlyDigits(rawValue);
  return digits ? Number(digits) : 0;
}

const shopDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric',
});

export function formatDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  const parts = Object.fromEntries(shopDate.formatToParts(date).map(part => [part.type, part.value]));
  return [parts.day, parts.month, parts.year].join('.');
}

export function toInputDate(dateValue) {
  if (!dateValue) {
    return addDaysToInputDate(7);
  }
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

export function addDaysToInputDate(days = 7) {
  const target = new Date();
  target.setDate(target.getDate() + days);
  return target.toISOString().slice(0, 10);
}

export function getDebtBadgeStatus(stats) {
  if (!stats || stats.totalCount === 0) {
    return null;
  }
  if (stats.remainingAmount === 0) {
    return 'paid';
  }
  return stats.paidAmount > 0 ? 'partial' : 'unpaid';
}

export function getInitials(rawName) {
  const parts = String(rawName || '')
    .trim()
    .split(' ')
    .filter(Boolean);
  if (parts.length === 0) return 'ND';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
