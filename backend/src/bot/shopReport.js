import { pool } from '../config/db.js';
import { escapeHtml } from '../utils/format.js';

const size = 5;
const money = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const clean = s => String(s).replace(/[\s\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/gu, ' ').trim();
const date = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: '2-digit',
});

function cell(value, width) {
  const chars = Array.from(clean(value));
  if (chars.length > width) return chars.slice(0, width - 1).join('') + '…';
  return chars.join('') + ' '.repeat(width - chars.length);
}

function button(text, data) {
  return { text, callback_data: 'nd:' + data };
}

export function parseReport(data) {
  const match = /^nd:(\d{1,10}):([01]):(\d{1,8}):(\d{1,10}):(\d{1,8})$/.exec(data);
  if (!match || match[1] > 2147483647 || match[4] > 2147483647) return null;
  const [, shop, late, page, customer, detail] = match.map(Number);
  return { shop, late, page, customer, detail };
}

export function renderReport(shop, rows, state = {}, multiple = false) {
  const { late = 0, page = 0, customer = 0, detail = 0 } = state;
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const index = Math.min(customer ? detail : page, pages - 1);
  const first = index * size;
  const visible = rows.slice(first, first + size);
  const total = rows.reduce((sum, row) => sum + BigInt(row.balance), 0n);
  const overdue = rows.filter(row => row.late).length;
  const title = customer ? 'Xaridlar' : late ? 'Muddati o‘tgan qarzlar' : 'Qarzdorlar';
  const lines = ['<b>' + escapeHtml(clean(shop.shop_name)) + ' · ' + title + '</b>'];
  const keys = [];
  const link = (p, id = 0, d = 0, mode = late) => [shop.id, mode, p, id, d].join(':');
  if (!rows.length) {
    lines.push('', late ? 'Muddati o‘tgan qarz yo‘q.' : 'Hozircha faol qarz yo‘q.');
  } else {
    if (customer) lines.push(escapeHtml(clean(rows[0].full_name)));
    lines.push('', '<b>' + money(total) + ' so‘m</b> jami qoldiq',
      rows.length + (customer ? ' ta xarid' : ' mijoz') +
      (late ? '' : '  ·  ' + overdue + ' ta muddati o‘tgan'));
    if (customer) {
      for (const row of visible) {
        lines.push('', '<b>' + escapeHtml(clean(row.title)) + '</b>',
          money(row.balance) + ' so‘m  ·  ' + date.format(new Date(row.due)) + (row.late ? ' ⚠️' : ''),
          'Nasiya ' + money(row.amount) + '  ·  To‘landi ' + money(row.paid_amount));
      }
    } else {
      const table = ['Mijoz       Muddat     Qoldiq', '─────────────────────────────'];
      for (const row of visible) {
        const amount = money(row.balance);
        const due = date.format(new Date(row.due)).slice(0, 5);
        table.push(cell(row.full_name, 11) + ' ' + due + (row.late ? '!' : ' ') +
          (amount.length <= 10 ? amount.padStart(11) : '\n' + amount.padStart(29)));
        keys.push([button(cell(row.full_name, 40).trim() + '  ›', link(index, row.id))]);
      }
      lines.push('<pre>' + escapeHtml(table.join('\n')) + '</pre>',
        'Eng yaqin muddat · kun.oy' + (overdue ? '  ·  ! kechikkan' : ''),
        'Xaridlarni ko‘rish uchun ismni bosing.');
    }
  }
  if (pages > 1) {
    lines.push('', (index + 1) + ' / ' + pages + ' sahifa');
    const target = n => customer ? link(page, customer, n) : link(n);
    const nav = [];
    if (index) nav.push(button('‹ Oldingi', target(index - 1)));
    if (index + 1 < pages) nav.push(button('Keyingi ›', target(index + 1)));
    keys.push(nav);
  }
  keys.push([
    customer ? button('‹ Ro‘yxat', link(page))
      : button(late ? 'Barcha qarzlar' : 'Muddati o‘tgan', link(0, 0, 0, 1 - late)),
    button('↻ Yangilash', link(customer ? page : index, customer, customer ? index : 0)),
  ]);
  if (multiple) keys.push([button('Do‘konni tanlash', '0:0:0:0:0')]);
  return { text: lines.join('\n'), reply_markup: { inline_keyboard: keys }, parse_mode: 'HTML' };
}

export async function shopReport(chatId, state = {}) {
  // Resolve ownership again on every tap, including callbacks from old messages.
  const { rows: shops } = await pool.query(
    `SELECT id, shop_name FROM users WHERE telegram_chat_id = $1
     AND is_active AND role IN ('user', 'admin') ORDER BY id`, [String(chatId)]);
  if (!shops.length) return { text: 'Avval do‘kon kabinetida “Telegramga ulash” tugmasini bosing.', reply_markup: { inline_keyboard: [] } };
  const shop = shops.find(s => s.id === state.shop) || (shops.length === 1 && !state.shop ? shops[0] : null);
  if (!shop) return {
    text: 'Do‘konni tanlang',
    reply_markup: { inline_keyboard: shops.map(s => [button(s.shop_name, s.id + ':0:0:0:0')]) },
  };
  const params = [shop.id, Boolean(state.late)];
  const base = `FROM debts d JOIN customers c ON c.id = d.customer_id AND c.owner_id = d.owner_id
    WHERE d.owner_id = $1 AND d.amount > d.paid_amount
    AND (NOT $2::boolean OR d.due_date < now())`;
  if (state.customer) {
    const { rows } = await pool.query(
      `SELECT c.full_name, d.title, d.amount, d.paid_amount, d.amount - d.paid_amount AS balance,
       d.due_date AS due, d.due_date < now() AS late ${base}
       AND c.id = $3 ORDER BY due, d.id`, [...params, state.customer]);
    if (rows.length) return renderReport(shop, rows, state, shops.length > 1);
  }
  const { rows } = await pool.query(
    `SELECT c.id, c.full_name, SUM(d.amount - d.paid_amount) AS balance,
     MIN(d.due_date) AS due, MIN(d.due_date) < now() AS late
     ${base} GROUP BY c.id ORDER BY due, c.id`, params);
  return renderReport(shop, rows, { ...state, customer: 0 }, shops.length > 1);
}
