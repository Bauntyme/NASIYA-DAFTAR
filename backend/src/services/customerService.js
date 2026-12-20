import { pool } from '../config/db.js';
import { createError } from '../utils/appError.js';
import {
  calcRemaining,
  generateLinkCode,
  isValidPhone,
  normalizePhone,
  parsePositiveId,
} from '../utils/format.js';
import {
  buildTelegramLink,
  formatReminderMessage,
  sendTelegramMessage,
} from './telegramService.js';

function summarizeDebts(debts, now = new Date()) {
  let totalAmount = 0;
  let paidAmount = 0;
  let remainingAmount = 0;
  let unpaidCount = 0;
  let overdueCount = 0;
  let nearestDueDate = null;

  for (const debt of debts) {
    const amount = Number(debt.amount);
    const paid = Number(debt.paid_amount);
    const left = calcRemaining(amount, paid);

    totalAmount += amount;
    paidAmount += paid;
    remainingAmount += left;

    if (left > 0) {
      unpaidCount += 1;
      const due = new Date(debt.due_date);
      if (due < now) {
        overdueCount += 1;
      }
      if (!nearestDueDate || due < nearestDueDate) {
        nearestDueDate = due;
      }
    }
  }

  return {
    totalCount: debts.length,
    totalAmount,
    paidAmount,
    remainingAmount,
    unpaidCount,
    overdueCount,
    nearestDueDate,
  };
}

function formatCustomerDto(row, stats) {
  return {
    id: String(row.id),
    fullName: row.full_name,
    phone: row.phone,
    note: row.note || '',
    telegramConnected: Boolean(row.telegram_chat_id),
    telegramLinkCode: row.telegram_link_code || null,
    telegramLinkUrl: buildTelegramLink(row.telegram_link_code),
    createdAt: row.created_at,
    stats,
  };
}

export async function listCustomers(ownerId, { search = '', status = 'all', page = 1, limit = 8 }) {
  const safePage = Math.max(1, Math.trunc(Number(page)) || 1);
  const safeLimit = Math.min(50, Math.max(1, Math.trunc(Number(limit)) || 8));
  const query = String(search || '').trim();
  const params = [ownerId, safeLimit, safePage];
  if (query) params.push(`%${query}%`);

  // Summary covers all search matches. Status narrows only the paginated list.
  const filter = status === 'unpaid' ? 'remaining > 0'
    : status === 'overdue' ? 'overdue > 0'
    : status === 'paid' ? 'entries > 0 AND remaining = 0' : 'TRUE';

  const { rows } = await pool.query(`
    WITH balances AS (
      SELECT c.id, c.created_at, count(d.customer_id)::int AS entries,
        coalesce(sum(d.amount), 0) AS amount_total,
        coalesce(sum(d.paid_amount), 0) AS paid,
        coalesce(sum(greatest(d.amount - d.paid_amount, 0)), 0) AS remaining,
        count(*) FILTER (WHERE d.amount > d.paid_amount)::int AS unpaid,
        count(*) FILTER (WHERE d.amount > d.paid_amount AND d.due_date < now())::int AS overdue,
        min(d.due_date) FILTER (WHERE d.amount > d.paid_amount) AS nearest
      FROM customers c LEFT JOIN debts d ON d.customer_id = c.id AND d.owner_id = c.owner_id
      WHERE c.owner_id = $1 ${query ? 'AND (c.full_name ILIKE $4 OR c.phone ILIKE $4)' : ''}
      GROUP BY c.id
    ), totals AS (
      SELECT count(*)::int AS customers_count, coalesce(sum(remaining), 0) AS balance,
        count(*) FILTER (WHERE remaining > 0)::int AS active_count,
        count(*) FILTER (WHERE overdue > 0)::int AS late_count,
        count(*) FILTER (WHERE ${filter})::int AS matches
      FROM balances
    ), selection AS (
      SELECT * FROM balances WHERE ${filter} ORDER BY created_at DESC, id DESC
      LIMIT $2::int OFFSET (SELECT least($3::numeric - 1, greatest(matches - 1, 0) / $2::int) * $2::int FROM totals)::bigint
    )
    SELECT t.*, s.*, c.* FROM totals t LEFT JOIN selection s ON true
    LEFT JOIN customers c ON c.id = s.id ORDER BY s.created_at DESC, s.id DESC
  `, params);

  const counts = rows[0];
  const total = counts.matches;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const currentPage = Math.min(safePage, totalPages);
  const summary = {
    totalCustomers: counts.customers_count,
    totalRemaining: Number(counts.balance),
    activeDebtors: counts.active_count,
    overdueCustomers: counts.late_count,
  };
  const items = rows.filter(row => row.id != null).map(row => formatCustomerDto(row, {
    totalCount: row.entries,
    totalAmount: Number(row.amount_total),
    paidAmount: Number(row.paid),
    remainingAmount: Number(row.remaining),
    unpaidCount: row.unpaid,
    overdueCount: row.overdue,
    nearestDueDate: row.nearest,
  }));

  return {
    items,
    summary,
    pagination: {
      page: currentPage,
      limit: safeLimit,
      total,
      totalPages,
    },
  };
}

export async function getCustomerById(ownerId, rawCustomerId) {
  const customerId = parsePositiveId(rawCustomerId);
  if (!customerId) {
    throw createError('Noto‘g‘ri mijoz ID formati', 400);
  }

  const [customerRes, debtsRes] = await Promise.all([
    pool.query('SELECT * FROM customers WHERE id = $1 AND owner_id = $2', [customerId, ownerId]),
    pool.query(
      'SELECT * FROM debts WHERE owner_id = $1 AND customer_id = $2 ORDER BY created_at DESC',
      [ownerId, customerId]
    ),
  ]);

  const customer = customerRes.rows[0];
  if (!customer) {
    throw createError('Mijoz topilmadi', 404);
  }

  const debts = debtsRes.rows;
  const stats = summarizeDebts(debts);

  return {
    customer: formatCustomerDto(customer, stats),
    debts: debts.map((debt) => {
      const amount = Number(debt.amount);
      const paidAmount = Number(debt.paid_amount);
      return {
        id: String(debt.id),
        title: debt.title,
        amount,
        paidAmount,
        remainingAmount: calcRemaining(amount, paidAmount),
        dueDate: debt.due_date,
        status: debt.status,
        isOverdue: debt.status !== 'paid' && new Date(debt.due_date) < new Date(),
        createdAt: debt.created_at,
      };
    }),
  };
}

export async function createCustomer(ownerId, { fullName, phone, note = '' }) {
  const normalizedPhone = normalizePhone(phone);
  const cleanName = String(fullName || '').trim();
  const cleanNote = String(note || '').trim();

  if (cleanName.length < 2 || cleanName.length > 100) {
    throw createError('Mijoz ismi 2 dan 100 tagacha belgidan iborat bo‘lishi kerak', 400);
  }
  if (cleanNote.length > 300) {
    throw createError('Izoh 300 ta belgidan oshmasligi kerak', 400);
  }
  if (!isValidPhone(normalizedPhone)) {
    throw createError('Mijoz telefon raqami noto‘g‘ri (masalan: +998901234567)', 400);
  }

  const linkCode = generateLinkCode('c');
  let rows;
  try {
    const result = await pool.query(
      `INSERT INTO customers (owner_id, full_name, phone, note, telegram_chat_id, telegram_link_code)
       VALUES (
         $1,
         $2,
         $3,
         $4,
         (SELECT telegram_chat_id FROM users WHERE phone = $6 AND role = 'customer' LIMIT 1),
         $5
       )
       RETURNING *`,
      [ownerId, fullName.trim(), normalizedPhone, String(note || '').trim(), linkCode, normalizedPhone]
    );
    rows = result.rows;
  } catch (err) {
    if (err.code === '23505') {
      throw createError('Bu telefon raqamli mijoz ro‘yxatingizda allaqachon bor', 409);
    }
    throw err;
  }

  return formatCustomerDto(rows[0], summarizeDebts([]));
}

export async function updateCustomer(ownerId, rawCustomerId, { fullName, phone, note }) {
  const customerId = parsePositiveId(rawCustomerId);
  if (!customerId) {
    throw createError('Noto‘g‘ri mijoz ID formati', 400);
  }

  const { rows: existingRows } = await pool.query(
    'SELECT * FROM customers WHERE id = $1 AND owner_id = $2',
    [customerId, ownerId]
  );
  const current = existingRows[0];
  if (!current) {
    throw createError('Mijoz topilmadi', 404);
  }

  let nextName = current.full_name;
  let nextPhone = current.phone;
  let nextNote = current.note;

  if (fullName !== undefined) {
    const trimmedName = String(fullName).trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      throw createError('Mijoz ismi 2 dan 100 tagacha belgidan iborat bo‘lishi kerak', 400);
    }
    nextName = trimmedName;
  }

  if (phone !== undefined) {
    const normalizedPhone = normalizePhone(phone);
    if (!isValidPhone(normalizedPhone)) {
      throw createError('Telefon raqam noto‘g‘ri', 400);
    }
    const duplicate = await pool.query(
      'SELECT id FROM customers WHERE owner_id = $1 AND phone = $2 AND id <> $3',
      [ownerId, normalizedPhone, customerId]
    );
    if (duplicate.rows.length > 0) {
      throw createError('Boshqa mijozda bu telefon raqam mavjud', 409);
    }
    nextPhone = normalizedPhone;
  }

  if (note !== undefined) {
    const trimmedNote = String(note).trim();
    if (trimmedNote.length > 300) {
      throw createError('Izoh 300 ta belgidan oshmasligi kerak', 400);
    }
    nextNote = trimmedNote;
  }

  const [updatedRes, debtsRes] = await Promise.all([
    pool.query(
      `UPDATE customers
       SET full_name = $1,
           phone = $2,
           note = $3,
           telegram_chat_id = COALESCE(
             telegram_chat_id,
             (SELECT telegram_chat_id FROM users WHERE phone = $2 AND role = 'customer' LIMIT 1)
           ),
           updated_at = NOW()
       WHERE id = $4 AND owner_id = $5
       RETURNING *`,
      [nextName, nextPhone, nextNote, customerId, ownerId]
    ),
    pool.query('SELECT * FROM debts WHERE owner_id = $1 AND customer_id = $2', [
      ownerId,
      customerId,
    ]),
  ]);

  return formatCustomerDto(updatedRes.rows[0], summarizeDebts(debtsRes.rows));
}

export async function deleteCustomer(ownerId, rawCustomerId) {
  const customerId = parsePositiveId(rawCustomerId);
  if (!customerId) {
    throw createError('Noto‘g‘ri mijoz ID formati', 400);
  }

  const { rows } = await pool.query(
    'DELETE FROM customers WHERE id = $1 AND owner_id = $2 RETURNING id',
    [customerId, ownerId]
  );
  if (rows.length === 0) {
    throw createError('Mijoz topilmadi', 404);
  }

  return { deletedId: String(customerId) };
}

export async function sendCustomerReminder(ownerId, rawCustomerId, { mode = 'auto' } = {}) {
  const customerId = parsePositiveId(rawCustomerId);
  if (!customerId) {
    throw createError('Noto‘g‘ri mijoz ID formati', 400);
  }

  const [infoRes, debtsRes] = await Promise.all([
    pool.query(
      `SELECT c.full_name,
              COALESCE(c.telegram_chat_id, cu.telegram_chat_id) AS customer_chat_id,
              u.shop_name,
              u.telegram_chat_id AS owner_chat_id
       FROM customers c
       JOIN users u ON u.id = c.owner_id
       LEFT JOIN users cu ON cu.phone = c.phone AND cu.role = 'customer'
       WHERE c.id = $1 AND c.owner_id = $2`,
      [customerId, ownerId]
    ),
    pool.query(
      `SELECT title, amount, paid_amount, due_date
       FROM debts
       WHERE owner_id = $1 AND customer_id = $2 AND status <> 'paid'
       ORDER BY due_date ASC`,
      [ownerId, customerId]
    ),
  ]);

  const info = infoRes.rows[0];
  if (!info) {
    throw createError('Mijoz yoki do‘kon topilmadi', 404);
  }

  const activeDebts = debtsRes.rows;
  if (activeDebts.length === 0) {
    throw createError('Bu mijozda faol qarz mavjud emas', 400);
  }

  let targetChatId = info.customer_chat_id;
  if (mode === 'self') {
    targetChatId = info.owner_chat_id;
  } else if (!targetChatId && mode === 'auto') {
    targetChatId = info.owner_chat_id;
  }

  if (!targetChatId) {
    throw createError(
      'Telegram ulanmagan. Avval mijoz yoki o‘zingizning Telegramingizni bot orqali bog‘lang',
      400
    );
  }

  const formattedDebts = activeDebts.map((item) => ({
    title: item.title,
    amount: Number(item.amount),
    paidAmount: Number(item.paid_amount),
    dueDate: item.due_date,
  }));

  const message = formatReminderMessage({
    shopName: info.shop_name,
    customerName: info.full_name,
    activeDebts: formattedDebts,
  });

  const sentToCustomer = Boolean(info.customer_chat_id && mode !== 'self');
  const finalMessage = sentToCustomer
    ? message
    : `[Do‘konchi uchun nusxa — mijoz hali botga ulanmagan]\n\n${message}`;

  const result = await sendTelegramMessage(targetChatId, finalMessage);
  if (!result.sent) {
    throw createError(result.reason, 400);
  }

  return {
    sentTo: sentToCustomer ? 'customer' : 'owner',
    message: sentToCustomer
      ? 'Eslatma mijozning Telegramiga yuborildi'
      : 'Mijoz botga ulanmagani uchun eslatma nusxasi sizning Telegramingizga yuborildi',
  };
}

// Ro'yxatdan o'tgan mijoz (role='customer') uchun barcha do'konlardagi qarzlarini qaytaradi
export async function getMyDebts(customerPhone, { search = '', status = 'all', page = 1, limit = 8 }) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 8));

  const { rows } = await pool.query(
    `SELECT d.id, d.title, d.amount, d.paid_amount, d.due_date, d.status, d.created_at,
            u.shop_name, u.name AS owner_name, u.phone AS owner_phone, c.owner_id
     FROM customers c
     JOIN users u ON u.id = c.owner_id
     JOIN debts d ON d.customer_id = c.id
     WHERE c.phone = $1
     ORDER BY d.created_at DESC`,
    [customerPhone]
  );

  const now = new Date();
  const shopIds = {};
  let totalRemaining = 0;
  let totalPaid = 0;
  let overdueCount = 0;

  const allDebts = rows.map((row) => {
    const amount = Number(row.amount);
    const paidAmount = Number(row.paid_amount);
    const remainingAmount = calcRemaining(amount, paidAmount);
    const isOverdue = row.status !== 'paid' && new Date(row.due_date) < now;

    shopIds[row.owner_id] = true;
    totalRemaining += remainingAmount;
    totalPaid += paidAmount;
    if (isOverdue) {
      overdueCount += 1;
    }

    return {
      id: String(row.id),
      title: row.title,
      amount,
      paidAmount,
      remainingAmount,
      dueDate: row.due_date,
      status: row.status,
      isOverdue,
      createdAt: row.created_at,
      shopName: row.shop_name,
      ownerName: row.owner_name,
      ownerPhone: row.owner_phone,
    };
  });

  const searchLower = String(search || '').trim().toLowerCase();
  const filtered = allDebts.filter((item) => {
    if (searchLower) {
      const matchesTitle = item.title.toLowerCase().includes(searchLower);
      const matchesShop = item.shopName.toLowerCase().includes(searchLower);
      if (!matchesTitle && !matchesShop) return false;
    }
    if (status === 'unpaid') return item.status === 'unpaid';
    if (status === 'partial') return item.status === 'partial';
    if (status === 'overdue') return item.isOverdue;
    if (status === 'paid') return item.status === 'paid';
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const currentPage = Math.min(safePage, totalPages);
  const startIndex = (currentPage - 1) * safeLimit;
  const items = filtered.slice(startIndex, startIndex + safeLimit);

  return {
    items,
    summary: {
      totalDebts: allDebts.length,
      totalRemaining,
      totalPaid,
      overdueCount,
      shopsCount: Object.keys(shopIds).length,
    },
    pagination: {
      page: currentPage,
      limit: safeLimit,
      total,
      totalPages,
    },
  };
}
