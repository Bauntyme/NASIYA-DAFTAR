import { pool } from '../config/db.js';
import { createError } from '../utils/appError.js';
import {
  calcRemaining,
  computeDebtStatus,
  formatMoney,
  parsePositiveId,
  parseSomAmount,
} from '../utils/format.js';
import { sendTelegramMessage } from './telegramService.js';

const MAX_SOM_AMOUNT = 1_000_000_000_000;

function formatDebtDto(row) {
  const amount = Number(row.amount);
  const paidAmount = Number(row.paid_amount);
  return {
    id: String(row.id),
    customerId: String(row.customer_id),
    title: row.title,
    amount,
    paidAmount,
    remainingAmount: calcRemaining(amount, paidAmount),
    dueDate: row.due_date,
    status: row.status,
    isOverdue: row.status !== 'paid' && new Date(row.due_date) < new Date(),
    createdAt: row.created_at,
  };
}

export async function createDebt(
  ownerId,
  { customerId: rawCustomerId, title, amount, paidAmount = 0, dueDate, notifyTelegram = false }
) {
  const customerId = parsePositiveId(rawCustomerId);
  if (!customerId) {
    throw createError('Noto‘g‘ri mijoz ID formati', 400);
  }

  const cleanTitle = String(title || '').trim();
  if (cleanTitle.length < 2 || cleanTitle.length > 150) {
    throw createError('Nasiya izohi 2 dan 150 tagacha belgidan iborat bo‘lishi kerak', 400);
  }

  const parsedAmount = parseSomAmount(amount);
  const parsedPaid = parseSomAmount(paidAmount, 0);

  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > MAX_SOM_AMOUNT) {
    throw createError('Qarz summasi 0 dan katta va ruxsat etilgan chegarada bo‘lishi kerak', 400);
  }
  if (!Number.isFinite(parsedPaid) || parsedPaid < 0 || parsedPaid > parsedAmount) {
    throw createError('To‘langan summa noto‘g‘ri kiritildi', 400);
  }

  const parsedDate = new Date(dueDate);
  if (!dueDate || Number.isNaN(parsedDate.getTime())) {
    throw createError('Qaytarish sanasi noto‘g‘ri', 400);
  }

  const { rows: customerRows } = await pool.query(
    `SELECT c.id, c.full_name,
            COALESCE(c.telegram_chat_id, cu.telegram_chat_id) AS telegram_chat_id,
            u.shop_name
     FROM customers c
     JOIN users u ON u.id = c.owner_id
     LEFT JOIN users cu ON cu.phone = c.phone AND cu.role = 'customer'
     WHERE c.id = $1 AND c.owner_id = $2`,
    [customerId, ownerId]
  );
  const customer = customerRows[0];
  if (!customer) {
    throw createError('Mijoz topilmadi', 404);
  }

  const status = computeDebtStatus(parsedAmount, parsedPaid);

  const { rows } = await pool.query(
    `INSERT INTO debts (owner_id, customer_id, title, amount, paid_amount, due_date, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [ownerId, customerId, String(title).trim(), parsedAmount, parsedPaid, parsedDate, status]
  );

  const debt = rows[0];

  if (notifyTelegram && customer.telegram_chat_id) {
    const left = formatMoney(calcRemaining(parsedAmount, parsedPaid));
    // Foydalanuvchi kutib qolmasligi uchun Telegram xabarini fonda yuboramiz
    sendTelegramMessage(
      customer.telegram_chat_id,
      `Assalomu alaykum, ${customer.full_name}!\n"${customer.shop_name}"da yangi nasiya yozildi:\n${debt.title} — ${left} so‘m\nQaytarish sanasi: ${parsedDate.toLocaleDateString('uz-UZ')}`
    ).catch((err) => {
      console.error('Telegram xabari yuborilmadi:', err.message);
    });
  }

  return formatDebtDto(debt);
}

export async function updateDebt(ownerId, rawDebtId, { title, amount, paidAmount, dueDate }) {
  const debtId = parsePositiveId(rawDebtId);
  if (!debtId) {
    throw createError('Noto‘g‘ri nasiya ID formati', 400);
  }

  const { rows: existingRows } = await pool.query(
    'SELECT * FROM debts WHERE id = $1 AND owner_id = $2',
    [debtId, ownerId]
  );
  const current = existingRows[0];
  if (!current) {
    throw createError('Nasiya yozuvi topilmadi', 404);
  }

  let nextTitle = current.title;
  if (title !== undefined) {
    const cleanTitle = String(title).trim();
    if (cleanTitle.length < 2 || cleanTitle.length > 150) {
      throw createError('Izoh 2 dan 150 tagacha belgidan iborat bo‘lishi kerak', 400);
    }
    nextTitle = cleanTitle;
  }

  const nextAmount = amount !== undefined ? parseSomAmount(amount) : Number(current.amount);
  const nextPaid = paidAmount !== undefined ? parseSomAmount(paidAmount) : Number(current.paid_amount);

  if (!Number.isFinite(nextAmount) || nextAmount <= 0 || nextAmount > MAX_SOM_AMOUNT) {
    throw createError('Summa 0 dan katta va ruxsat etilgan chegarada bo‘lishi kerak', 400);
  }
  if (!Number.isFinite(nextPaid) || nextPaid < 0 || nextPaid > nextAmount) {
    throw createError('To‘langan summa umumiy summadan oshmasligi kerak', 400);
  }

  const nextStatus = computeDebtStatus(nextAmount, nextPaid);
  let nextDueDate = current.due_date;
  if (dueDate !== undefined) {
    const parsedDate = new Date(dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      throw createError('Sana noto‘g‘ri', 400);
    }
    nextDueDate = parsedDate;
  }

  const { rows } = await pool.query(
    `UPDATE debts
     SET title = $1, amount = $2, paid_amount = $3, due_date = $4, status = $5, updated_at = NOW()
     WHERE id = $6 AND owner_id = $7
     RETURNING *`,
    [nextTitle, nextAmount, nextPaid, nextDueDate, nextStatus, debtId, ownerId]
  );

  return formatDebtDto(rows[0]);
}

export async function recordDebtPayment(ownerId, rawDebtId, { paymentAmount }) {
  const debtId = parsePositiveId(rawDebtId);
  if (!debtId) {
    throw createError('Noto‘g‘ri nasiya ID formati', 400);
  }

  const add = parseSomAmount(paymentAmount);
  if (!Number.isFinite(add) || add <= 0 || add > MAX_SOM_AMOUNT) {
    throw createError('To‘lov summasi 0 dan katta bo‘lishi kerak', 400);
  }

  const client = await pool.connect();
  let updatedDebt;
  let notifyInfo = null;

  try {
    await client.query('BEGIN');

    // Bir vaqtda ikki marta bosilganda balans buzilmasligi uchun qatorni bloklaymiz
    const { rows: existingRows } = await client.query(
      `SELECT d.*, c.full_name,
              COALESCE(c.telegram_chat_id, cu.telegram_chat_id) AS customer_chat_id,
              u.shop_name
       FROM debts d
       JOIN customers c ON c.id = d.customer_id
       JOIN users u ON u.id = d.owner_id
       LEFT JOIN users cu ON cu.phone = c.phone AND cu.role = 'customer'
       WHERE d.id = $1 AND d.owner_id = $2
       FOR UPDATE OF d`,
      [debtId, ownerId]
    );

    const current = existingRows[0];
    if (!current) {
      throw createError('Nasiya yozuvi topilmadi', 404);
    }

    const amount = Number(current.amount);
    const paid = Number(current.paid_amount);
    const remaining = calcRemaining(amount, paid);

    if (add > remaining) {
      throw createError(
        `To‘lov qoldiq qarzdan (${formatMoney(remaining)} so‘m) oshmasligi kerak`,
        400
      );
    }

    const nextPaid = paid + add;
    const nextStatus = computeDebtStatus(amount, nextPaid);

    const { rows } = await client.query(
      `UPDATE debts
       SET paid_amount = $1, status = $2, updated_at = NOW()
       WHERE id = $3 AND owner_id = $4
       RETURNING *`,
      [nextPaid, nextStatus, debtId, ownerId]
    );

    await client.query('COMMIT');
    updatedDebt = rows[0];

    if (current.customer_chat_id) {
      notifyInfo = {
        chatId: current.customer_chat_id,
        customerName: current.full_name,
        shopName: current.shop_name,
        title: current.title,
        paidNow: add,
        remainingAfter: calcRemaining(amount, nextPaid),
        status: nextStatus,
      };
    }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }

  if (notifyInfo) {
    const statusLine =
      notifyInfo.status === 'paid'
        ? 'Holat: To‘liq yopildi ✓'
        : `Qolgan qarz: ${formatMoney(notifyInfo.remainingAfter)} so‘m`;
    sendTelegramMessage(
      notifyInfo.chatId,
      `Assalomu alaykum, ${notifyInfo.customerName}!\n"${notifyInfo.shopName}" do‘konida to‘lov qabul qilindi:\n${notifyInfo.title} — +${formatMoney(notifyInfo.paidNow)} so‘m\n${statusLine}`
    ).catch((err) => {
      console.error('Telegram to‘lov xabari yuborilmadi:', err.message);
    });
  }

  return formatDebtDto(updatedDebt);
}

export async function deleteDebt(ownerId, rawDebtId) {
  const debtId = parsePositiveId(rawDebtId);
  if (!debtId) {
    throw createError('Noto‘g‘ri nasiya ID formati', 400);
  }

  const { rows } = await pool.query(
    'DELETE FROM debts WHERE id = $1 AND owner_id = $2 RETURNING id',
    [debtId, ownerId]
  );
  if (rows.length === 0) {
    throw createError('Nasiya yozuvi topilmadi', 404);
  }

  return { deletedId: String(debtId) };
}
