import { pool } from '../config/db.js';
import { AppError } from '../utils/appError.js';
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
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 8));

  const trimmedSearch = String(search || '').trim();
  const params = [ownerId];
  let customerSql = 'SELECT * FROM customers WHERE owner_id = $1';

  if (trimmedSearch) {
    params.push(`%${trimmedSearch}%`);
    customerSql += ' AND (full_name ILIKE $2 OR phone ILIKE $2)';
  }
  customerSql += ' ORDER BY created_at DESC';

  const [customersRes, debtsRes] = await Promise.all([
    pool.query(customerSql, params),
    pool.query('SELECT customer_id, amount, paid_amount, due_date, status FROM debts WHERE owner_id = $1', [
      ownerId,
    ]),
  ]);

  // Har bir mijozning qarzlarini oddiy obyektda guruhlaymiz: { mijozId: [...] }
  const debtsByCustomer = {};
  for (const debt of debtsRes.rows) {
    if (!debtsByCustomer[debt.customer_id]) {
      debtsByCustomer[debt.customer_id] = [];
    }
    debtsByCustomer[debt.customer_id].push(debt);
  }

  const now = new Date();
  const enriched = customersRes.rows.map((customer) => {
    const customerDebts = debtsByCustomer[customer.id] || [];
    const stats = summarizeDebts(customerDebts, now);
    return formatCustomerDto(customer, stats);
  });

  const summary = {
    totalCustomers: 0,
    totalRemaining: 0,
    activeDebtors: 0,
    overdueCustomers: 0,
  };
  for (const item of enriched) {
    summary.totalCustomers += 1;
    summary.totalRemaining += item.stats.remainingAmount;
    if (item.stats.remainingAmount > 0) summary.activeDebtors += 1;
    if (item.stats.overdueCount > 0) summary.overdueCustomers += 1;
  }

  const filtered = enriched.filter((item) => {
    if (status === 'unpaid') return item.stats.remainingAmount > 0;
    if (status === 'overdue') return item.stats.overdueCount > 0;
    if (status === 'paid') return item.stats.totalCount > 0 && item.stats.remainingAmount === 0;
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const currentPage = Math.min(safePage, totalPages);
  const startIndex = (currentPage - 1) * safeLimit;
  const items = filtered.slice(startIndex, startIndex + safeLimit);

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
    throw new AppError('Noto‘g‘ri mijoz ID formati', 400);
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
    throw new AppError('Mijoz topilmadi', 404);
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

  if (!fullName || fullName.trim().length < 2) {
    throw new AppError('Mijoz ismi kamida 2 ta harfdan iborat bo‘lishi kerak', 400);
  }
  if (!isValidPhone(normalizedPhone)) {
    throw new AppError('Mijoz telefon raqami noto‘g‘ri (masalan: +998901234567)', 400);
  }

  const existing = await pool.query(
    'SELECT id FROM customers WHERE owner_id = $1 AND phone = $2',
    [ownerId, normalizedPhone]
  );
  if (existing.rows.length > 0) {
    throw new AppError('Bu telefon raqamli mijoz ro‘yxatingizda allaqachon bor', 409);
  }

  const linkCode = generateLinkCode('c');
  const { rows } = await pool.query(
    `INSERT INTO customers (owner_id, full_name, phone, note, telegram_link_code)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [ownerId, fullName.trim(), normalizedPhone, String(note || '').trim(), linkCode]
  );

  return formatCustomerDto(rows[0], summarizeDebts([]));
}

export async function updateCustomer(ownerId, rawCustomerId, { fullName, phone, note }) {
  const customerId = parsePositiveId(rawCustomerId);
  if (!customerId) {
    throw new AppError('Noto‘g‘ri mijoz ID formati', 400);
  }

  const { rows: existingRows } = await pool.query(
    'SELECT * FROM customers WHERE id = $1 AND owner_id = $2',
    [customerId, ownerId]
  );
  const current = existingRows[0];
  if (!current) {
    throw new AppError('Mijoz topilmadi', 404);
  }

  let nextName = current.full_name;
  let nextPhone = current.phone;
  let nextNote = current.note;

  if (fullName !== undefined) {
    if (String(fullName).trim().length < 2) {
      throw new AppError('Mijoz ismi kamida 2 ta harf bo‘lishi kerak', 400);
    }
    nextName = String(fullName).trim();
  }

  if (phone !== undefined) {
    const normalizedPhone = normalizePhone(phone);
    if (!isValidPhone(normalizedPhone)) {
      throw new AppError('Telefon raqam noto‘g‘ri', 400);
    }
    const duplicate = await pool.query(
      'SELECT id FROM customers WHERE owner_id = $1 AND phone = $2 AND id <> $3',
      [ownerId, normalizedPhone, customerId]
    );
    if (duplicate.rows.length > 0) {
      throw new AppError('Boshqa mijozda bu telefon raqam mavjud', 409);
    }
    nextPhone = normalizedPhone;
  }

  if (note !== undefined) {
    nextNote = String(note).trim();
  }

  const [updatedRes, debtsRes] = await Promise.all([
    pool.query(
      `UPDATE customers
       SET full_name = $1, phone = $2, note = $3, updated_at = NOW()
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
    throw new AppError('Noto‘g‘ri mijoz ID formati', 400);
  }

  const { rows } = await pool.query(
    'DELETE FROM customers WHERE id = $1 AND owner_id = $2 RETURNING id',
    [customerId, ownerId]
  );
  if (rows.length === 0) {
    throw new AppError('Mijoz topilmadi', 404);
  }

  return { deletedId: String(customerId) };
}

export async function sendCustomerReminder(ownerId, rawCustomerId, { mode = 'auto' } = {}) {
  const customerId = parsePositiveId(rawCustomerId);
  if (!customerId) {
    throw new AppError('Noto‘g‘ri mijoz ID formati', 400);
  }

  const [infoRes, debtsRes] = await Promise.all([
    pool.query(
      `SELECT c.full_name, c.telegram_chat_id AS customer_chat_id,
              u.shop_name, u.telegram_chat_id AS owner_chat_id
       FROM customers c
       JOIN users u ON u.id = c.owner_id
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
    throw new AppError('Mijoz yoki do‘kon topilmadi', 404);
  }

  const activeDebts = debtsRes.rows;
  if (activeDebts.length === 0) {
    throw new AppError('Bu mijozda faol qarz mavjud emas', 400);
  }

  let targetChatId = info.customer_chat_id;
  if (mode === 'self') {
    targetChatId = info.owner_chat_id;
  } else if (!targetChatId && mode === 'auto') {
    targetChatId = info.owner_chat_id;
  }

  if (!targetChatId) {
    throw new AppError(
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
    throw new AppError(result.reason, 400);
  }

  return {
    sentTo: sentToCustomer ? 'customer' : 'owner',
    message: sentToCustomer
      ? 'Eslatma mijozning Telegramiga yuborildi'
      : 'Mijoz botga ulanmagani uchun eslatma nusxasi sizning Telegramingizga yuborildi',
  };
}
