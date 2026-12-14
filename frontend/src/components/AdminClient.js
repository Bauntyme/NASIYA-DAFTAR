'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { apiRequest } from '../lib/api';
import { formatDate, formatMoney } from '../lib/format';
import { getRoleLabel } from '../lib/routes';
import AlertBanner from './AlertBanner';
import AnimatedNumber from './AnimatedNumber';
import ConfirmDialog from './ConfirmDialog';

function StatCard({ label, value, highlight = false, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
      whileHover={{ y: -3 }}
      className={`rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark ${
        highlight ? 'border-t-2 border-t-primary' : ''
      }`}
    >
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p
        className={`mt-1 text-xl font-bold ${
          highlight ? 'text-primary dark:text-green-400' : 'text-slate-900 dark:text-white'
        }`}
      >
        {value}
      </p>
    </motion.div>
  );
}

export default function AdminClient({ token, initialData, initialError = '' }) {
  const [stats, setStats] = useState(
    initialData?.stats || {
      totalUsers: 0,
      activeUsers: 0,
      totalCustomers: 0,
      totalDebts: 0,
      platformRemainingDebt: 0,
    }
  );
  const [users, setUsers] = useState(initialData?.users || []);
  const [pagination, setPagination] = useState(
    initialData?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 }
  );

  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [success, setSuccess] = useState('');
  const [confirmUser, setConfirmUser] = useState(null);

  async function loadOverview({ nextSearch = search, nextPage = 1 } = {}) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        search: nextSearch,
        page: String(nextPage),
        limit: '10',
      });
      const data = await apiRequest(`/admin/overview?${params.toString()}`, { token });
      setStats(data.stats);
      setUsers(data.users);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleUser(userItem) {
    setError('');
    setSuccess('');
    try {
      const res = await apiRequest(`/admin/users/${userItem.id}/toggle`, {
        method: 'PATCH',
        token,
      });
      setUsers((prev) =>
        prev.map((item) => (item.id === userItem.id ? { ...item, isActive: res.isActive } : item))
      );
      setStats((prev) => ({
        ...prev,
        activeUsers: prev.activeUsers + (res.isActive ? 1 : -1),
      }));
      const title = userItem.shopName || userItem.name;
      setSuccess(res.isActive ? `${title} faollashtirildi` : `${title} bloklandi`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function confirmDeleteUser() {
    if (!confirmUser) return;
    const userItem = confirmUser;
    setConfirmUser(null);

    setError('');
    setSuccess('');
    try {
      await apiRequest(`/admin/users/${userItem.id}`, {
        method: 'DELETE',
        token,
      });
      setSuccess(`${userItem.shopName || userItem.name} o‘chirildi`);
      if (users.length === 1 && pagination.page > 1) {
        await loadOverview({ nextPage: pagination.page - 1 });
      } else {
        setUsers((prev) => prev.filter((item) => item.id !== userItem.id));
        setStats((prev) => ({
          ...prev,
          totalUsers: Math.max(0, prev.totalUsers - 1),
          activeUsers: userItem.isActive ? Math.max(0, prev.activeUsers - 1) : prev.activeUsers,
          totalCustomers: Math.max(0, prev.totalCustomers - userItem.customersCount),
          platformRemainingDebt: Math.max(0, prev.platformRemainingDebt - userItem.remainingDebt),
        }));
        setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <section>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin panel</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Do‘konlar ro‘yxati va umumiy qarz ko‘rsatkichlari.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Jami do‘konlar"
          value={<AnimatedNumber value={stats.totalUsers} mode="count" />}
          index={0}
        />
        <StatCard
          label="Faol akkauntlar"
          value={<AnimatedNumber value={stats.activeUsers} mode="count" />}
          highlight
          index={1}
        />
        <StatCard
          label="Jami mijozlar"
          value={<AnimatedNumber value={stats.totalCustomers} mode="count" />}
          index={2}
        />
        <StatCard
          label="Umumiy qolgan qarz"
          value={<AnimatedNumber value={stats.platformRemainingDebt} />}
          index={3}
        />
      </section>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <section className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark sm:p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadOverview({ nextSearch: search, nextPage: 1 });
          }}
          className="flex max-w-md gap-2"
        >
          <label htmlFor="adminSearch" className="sr-only">
            Do‘kon yoki foydalanuvchi qidirish
          </label>
          <input
            id="adminSearch"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ism, email, do‘kon yoki telefon..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-green-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="submit"
            className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:border-green-300 hover:bg-green-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Qidirish
          </motion.button>
        </form>

        {loading ? (
          <div className="mt-4 space-y-2.5">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="shimmer-box h-12 rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500 dark:border-slate-800">
            Foydalanuvchi topilmadi
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="px-4 py-3 font-semibold">Do‘kon / Egasi</th>
                  <th className="px-4 py-3 font-semibold">Aloqa</th>
                  <th className="px-4 py-3 font-semibold">Rol</th>
                  <th className="px-4 py-3 font-semibold">Mijozlar</th>
                  <th className="px-4 py-3 font-semibold">Qolgan qarz</th>
                  <th className="px-4 py-3 font-semibold">Qo‘shilgan</th>
                  <th className="px-4 py-3 text-right font-semibold">Boshqaruv</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <AnimatePresence initial={false}>
                  {users.map((item, index) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2, delay: Math.min(index, 6) * 0.03 }}
                      className="transition-colors duration-150 hover:bg-green-50/50 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {item.shopName || 'Shaxsiy kabinet'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{item.name}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        <p>{item.phone}</p>
                        {item.email && <p className="text-xs text-slate-500 dark:text-slate-400">{item.email}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.role === 'admin'
                              ? 'border border-green-200 bg-green-50 text-primaryDark dark:border-green-900 dark:bg-green-950 dark:text-green-400'
                              : item.role === 'customer'
                              ? 'border border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300'
                              : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {getRoleLabel(item.role)}
                        </span>
                      </td>
                      <td className="px-4 py-3">{item.customersCount}</td>
                      <td className="px-4 py-3 font-medium">{formatMoney(item.remainingDebt)}</td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {item.role !== 'admin' ? (
                          <div className="inline-flex gap-2">
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              onClick={() => handleToggleUser(item)}
                              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                                item.isActive
                                  ? 'border border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300'
                                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300'
                              }`}
                            >
                              {item.isActive ? 'Bloklash' : 'Faollashtirish'}
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              onClick={() => setConfirmUser(item)}
                              className="rounded-lg border border-red-300 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
                            >
                              O‘chirish
                            </motion.button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500 dark:text-slate-400">Administrator</span>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>
            Jami: {pagination.total} ta foydalanuvchi ({pagination.page} / {pagination.totalPages})
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => loadOverview({ nextPage: pagination.page - 1 })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Oldingi
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => loadOverview({ nextPage: pagination.page + 1 })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Keyingi
            </button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(confirmUser)}
        title="Foydalanuvchini o‘chirish"
        message={
          confirmUser
            ? `${confirmUser.shopName || confirmUser.name} va unga bog‘liq barcha ma’lumotlar o‘chirilsinmi?`
            : ''
        }
        onConfirm={confirmDeleteUser}
        onCancel={() => setConfirmUser(null)}
      />
    </motion.div>
  );
}
