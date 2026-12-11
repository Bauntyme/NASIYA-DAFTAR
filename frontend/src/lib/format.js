export function formatMoney(amount) {
  return `${new Intl.NumberFormat('uz-UZ').format(Number(amount || 0))} so‘m`;
}

// Kiritilayotgan raqamlarni har 3 xonadan bo‘sh joy bilan ajratadi (masalan: 150000 -> 150 000)
export function formatMoneyInput(rawValue) {
  const digits = String(rawValue || '').replace(/\D/g, '');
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

export function parseMoneyInput(rawValue) {
  const digits = String(rawValue || '').replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function formatDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('uz-UZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function toInputDate(dateValue) {
  if (!dateValue) {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    return nextWeek.toISOString().slice(0, 10);
  }
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}
