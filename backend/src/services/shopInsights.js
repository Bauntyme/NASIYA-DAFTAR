import { pool } from '../config/db.js';
import { createError } from '../utils/appError.js';

// Keep the range predicates on the original columns so PostgreSQL can use indexes.
export async function shopInsights(ownerId, { year, day, page = '1' }) {
  if (year !== undefined) {
    if (typeof year !== 'string' || !/^(19|20|21)\d{2}$/.test(year)) {
      throw createError('Yilni tekshiring');
    }
    const { rows } = await pool.query(
      `SELECT extract(month FROM created_at AT TIME ZONE 'Asia/Tashkent')::int AS month,
              count(*)::int AS entries, sum(amount) AS amount, sum(paid_amount) AS paid,
              sum(greatest(amount - paid_amount, 0)) AS balance
       FROM debts WHERE owner_id = $1
         AND created_at >= ($2::date::timestamp AT TIME ZONE 'Asia/Tashkent')
         AND created_at < (($2::date + interval '1 year') AT TIME ZONE 'Asia/Tashkent')
       GROUP BY 1 ORDER BY 1`, [ownerId, year + '-01-01']);
    return { months: rows };
  }
  if (typeof day !== 'string' || !/^(19|20|21)\d{2}-\d{2}-\d{2}$/.test(day)
      || !Number.isFinite(Date.parse(day)) || new Date(day).toISOString().slice(0, 10) !== day
      || typeof page !== 'string' || !/^[1-9]\d{0,7}$/.test(page)) {
    throw createError('Sana yoki sahifani tekshiring');
  }

  const { rows } = await pool.query(
    `WITH open_debts AS (
       SELECT customer_id, id, (due_date AT TIME ZONE 'Asia/Tashkent')::date AS due,
              amount - paid_amount AS balance
       FROM debts WHERE owner_id = $1 AND amount > paid_amount
         AND due_date >= (date_trunc('month', $2::date::timestamp) AT TIME ZONE 'Asia/Tashkent')
         AND due_date < ((date_trunc('month', $2::date::timestamp) + interval '1 month') AT TIME ZONE 'Asia/Tashkent')
     ), days AS (
       SELECT due, sum(balance)::text AS balance, count(*)::int AS entries
       FROM open_debts GROUP BY due
     ), selected AS (
       SELECT * FROM open_debts WHERE due = $2::date ORDER BY balance DESC, id
       LIMIT 6 OFFSET ($3::int - 1) * 6
     )
     SELECT (SELECT json_agg(json_build_object('day', to_char(due, 'YYYY-MM-DD'),
             'balance', balance, 'entries', entries) ORDER BY due) FROM days) AS days,
            (SELECT json_agg(json_build_object('id', s.id, 'customer', s.customer_id,
             'name', c.full_name, 'title', d.title, 'balance', s.balance::text)
             ORDER BY s.balance DESC, s.id)
             FROM selected s JOIN customers c ON c.id = s.customer_id AND c.owner_id = $1
             JOIN debts d ON d.id = s.id AND d.owner_id = $1) AS items`,
    [ownerId, day, Number(page)]);
  return { days: rows[0].days || [], items: rows[0].items || [] };
}
