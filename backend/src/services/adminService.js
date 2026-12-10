import { pool } from '../config/db.js';
import { AppError } from '../utils/appError.js';
import { parsePositiveId } from '../utils/format.js';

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
      ' WHERE name ILIKE $1 OR shop_name ILIKE $1 OR phone ILIKE $1 OR COALESCE(email, \'\') ILIKE $1';
  }
  userSql += ' ORDER BY created_at DESC';

  const [usersRes, userStatsRes, customerCountsRes, debtStatsRes] = await Promise.all([
    pool.query(userSql, params),
    pool.query(`
      SELECT
        COUNT(*)::int AS total_users,
        COUNT(*) FILTER (WHERE is_active)::int AS active_users
      FROM users
    `),
    pool.query(`
      SELECT owner_id, COUNT(*)::int AS count
      FROM customers
      GROUP BY owner_id
    `),
    pool.query(`
      SELECT
        owner_id,
        COUNT(*)::int AS debt_count,
        COALESCE(SUM(GREATEST(0, amount - paid_amount)), 0)::bigint AS remaining_debt
      FROM debts
      GROUP BY owner_id
    `),
  ]);

  const customerCountByOwner = new Map();
  let totalCustomers = 0;
  for (const row of customerCountsRes.rows) {
    customerCountByOwner.set(row.owner_id, row.count);
    totalCustomers += row.count;
  }

  const debtRemainingByOwner = new Map();
  let totalDebts = 0;
  let platformRemainingDebt = 0;
  for (const row of debtStatsRes.rows) {
    const remaining = Number(row.remaining_debt);
    debtRemainingByOwner.set(row.owner_id, remaining);
    totalDebts += row.debt_count;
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
      totalUsers: userStatsRes.rows[0]?.total_users || 0,
      activeUsers: userStatsRes.rows[0]?.active_users || 0,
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
      customersCount: customerCountByOwner.get(u.id) || 0,
      remainingDebt: debtRemainingByOwner.get(u.id) || 0,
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

export async function toggleUserStatus(adminId, rawTargetId) {
  const targetUserId = parsePositiveId(rawTargetId);
  if (!targetUserId) {
    throw new AppError('Noto‘g‘ri foydalanuvchi ID formati', 400);
  }
  if (Number(adminId) === targetUserId) {
    throw new AppError('O‘zingizning akkauntingizni bloklay olmaysiz', 400);
  }

  const { rows } = await pool.query(
    `UPDATE users
     SET is_active = NOT is_active, updated_at = NOW()
     WHERE id = $1
     RETURNING id, is_active`,
    [targetUserId]
  );

  if (rows.length === 0) {
    throw new AppError('Foydalanuvchi topilmadi', 404);
  }

  return {
    id: String(rows[0].id),
    isActive: rows[0].is_active,
  };
}

export async function deleteUserByAdmin(adminId, rawTargetId) {
  const targetUserId = parsePositiveId(rawTargetId);
  if (!targetUserId) {
    throw new AppError('Noto‘g‘ri foydalanuvchi ID formati', 400);
  }
  if (Number(adminId) === targetUserId) {
    throw new AppError('O‘zingizning akkauntingizni o‘chira olmaysiz', 400);
  }

  const { rows } = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [
    targetUserId,
  ]);
  if (rows.length === 0) {
    throw new AppError('Foydalanuvchi topilmadi', 404);
  }

  return { deletedId: String(targetUserId) };
}
