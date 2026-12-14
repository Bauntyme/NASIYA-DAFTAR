import { pool } from '../config/db.js';
import { clearUserCache } from '../middlewares/authMiddleware.js';
import { createError } from '../utils/appError.js';
import { calcRemaining, parsePositiveId } from '../utils/format.js';

export async function getAdminOverview({ search = '', page = 1, limit = 10 }) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));

  const trimmed = String(search || '').trim();
  const params = [];
  let userSql = `
    SELECT id, name, email, phone, shop_name, role, is_active, email_verified, telegram_chat_id, created_at
    FROM users
  `;
  if (trimmed) {
    params.push(`%${trimmed}%`);
    userSql +=
      ' WHERE name ILIKE $1 OR shop_name ILIKE $1 OR phone ILIKE $1 OR email ILIKE $1';
  }
  userSql += ' ORDER BY created_at DESC';

  const [usersRes, userStatsRes, customerCountsRes, debtRowsRes] = await Promise.all([
    pool.query(userSql, params),
    pool.query(`
      SELECT
        COUNT(*) AS total_users,
        SUM(CASE WHEN is_active THEN 1 ELSE 0 END) AS active_users
      FROM users
    `),
    pool.query(`
      SELECT owner_id, COUNT(*) AS count
      FROM customers
      GROUP BY owner_id
    `),
    pool.query('SELECT owner_id, amount, paid_amount FROM debts'),
  ]);

  const customerCountByOwner = {};
  let totalCustomers = 0;
  for (const row of customerCountsRes.rows) {
    const count = Number(row.count);
    customerCountByOwner[row.owner_id] = count;
    totalCustomers += count;
  }

  const debtRemainingByOwner = {};
  const totalDebts = debtRowsRes.rows.length;
  let platformRemainingDebt = 0;
  for (const row of debtRowsRes.rows) {
    const remaining = calcRemaining(row.amount, row.paid_amount);
    debtRemainingByOwner[row.owner_id] = (debtRemainingByOwner[row.owner_id] || 0) + remaining;
    platformRemainingDebt += remaining;
  }

  const allUsers = usersRes.rows;
  const total = allUsers.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const currentPage = Math.min(safePage, totalPages);
  const start = (currentPage - 1) * safeLimit;
  const pagedUsers = allUsers.slice(start, start + safeLimit);

  return {
    stats: {
      totalUsers: Number(userStatsRes.rows[0]?.total_users || 0),
      activeUsers: Number(userStatsRes.rows[0]?.active_users || 0),
      totalCustomers,
      totalDebts,
      platformRemainingDebt,
    },
    users: pagedUsers.map((u) => ({
      id: String(u.id),
      name: u.name,
      email: u.email || null,
      phone: u.phone,
      shopName: u.shop_name,
      role: u.role,
      isActive: u.is_active,
      emailVerified: Boolean(u.email_verified),
      telegramConnected: Boolean(u.telegram_chat_id),
      customersCount: customerCountByOwner[u.id] || 0,
      remainingDebt: debtRemainingByOwner[u.id] || 0,
      createdAt: u.created_at,
    })),
    pagination: {
      page: currentPage,
      limit: safeLimit,
      total,
      totalPages,
    },
  };
}

// Admin boshqa foydalanuvchini tanlaganda ID to‘g‘riligini va o‘zini-o‘zi tanlamaganini tekshiradi
function validateTargetUserId(adminId, rawTargetId, selfErrorText) {
  const targetUserId = parsePositiveId(rawTargetId);
  if (!targetUserId) {
    throw createError('Noto‘g‘ri foydalanuvchi ID formati', 400);
  }
  if (Number(adminId) === targetUserId) {
    throw createError(selfErrorText, 400);
  }
  return targetUserId;
}

export async function toggleUserStatus(adminId, rawTargetId) {
  const targetUserId = validateTargetUserId(
    adminId,
    rawTargetId,
    'O‘zingizning akkauntingizni bloklay olmaysiz'
  );

  const { rows } = await pool.query(
    `UPDATE users
     SET is_active = NOT is_active, updated_at = NOW()
     WHERE id = $1
     RETURNING id, is_active`,
    [targetUserId]
  );

  if (rows.length === 0) {
    throw createError('Foydalanuvchi topilmadi', 404);
  }

  clearUserCache(targetUserId);

  return {
    id: String(rows[0].id),
    isActive: rows[0].is_active,
  };
}

export async function deleteUserByAdmin(adminId, rawTargetId) {
  const targetUserId = validateTargetUserId(
    adminId,
    rawTargetId,
    'O‘zingizning akkauntingizni o‘chira olmaysiz'
  );

  const { rows } = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [
    targetUserId,
  ]);
  if (rows.length === 0) {
    throw createError('Foydalanuvchi topilmadi', 404);
  }

  clearUserCache(targetUserId);

  return { deletedId: String(targetUserId) };
}
