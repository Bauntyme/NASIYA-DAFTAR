'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { apiRequest } from '../lib/api';
import { formatDate, formatMoney, getInitials } from '../lib/format';
import { getRoleLabel } from '../lib/routes';
import AlertBanner from './AlertBanner';
import AnimatedNumber from './AnimatedNumber';
import ConfirmDialog from './ConfirmDialog';
import SearchBar from './SearchBar';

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
      transition={{ duration: 0.24 }}
      className="space-y-5"
    >
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Admin panel
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Do‘konlar, foydalanuvchilar holati va umumiy qarz ko‘rsatkichlari.
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          disabled={loading}
          onClick={() => loadOverview({ nextPage: pagination.page })}
          className="self-start rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-surfaceDark dark:text-zinc-200"
        >
          {loading ? 'Yangilanmoqda...' : 'Yangilash'}
        </motion.button>
      </section>

      <section className="grid grid-cols-2 divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-white shadow-sm dark:divide-zinc-800 dark:border-zinc-800 dark:bg-surfaceDark lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <div className="p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
            Jami akkauntlar
          </p>
          <p className="tabular-nums mt-1.5 text-xl font-extrabold text-zinc-900 dark:text-white">
            <AnimatedNumber value={stats.totalUsers} mode="count" />
          </p>
        </div>
        <div className="border-l border-zinc-100 p-4 dark:border-zinc-800 sm:p-5 lg:border-l-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Faol akkauntlar
          </p>
          <p className="tabular-nums mt-1.5 text-xl font-extrabold text-primary dark:text-emerald-400">
            <AnimatedNumber value={stats.activeUsers} mode="count" />
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Jami mijozlar
          </p>
          <p className="tabular-nums mt-1.5 text-xl font-extrabold text-zinc-900 dark:text-white">
            <AnimatedNumber value={stats.totalCustomers} mode="count" />
          </p>
        </div>
        <div className="border-l border-zinc-100 p-4 dark:border-zinc-800 sm:p-5 lg:border-l-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Umumiy qolgan qarz
          </p>
          <p className="tabular-nums mt-1.5 text-xl font-extrabold text-zinc-900 dark:text-white">
            <AnimatedNumber value={stats.platformRemainingDebt} />
          </p>
        </div>
      </section>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-surfaceDark sm:p-5">
        <SearchBar
          id="adminSearch"
          label="Do‘kon yoki foydalanuvchi qidirish"
          value={search}
          onChange={setSearch}
          onSubmit={(e) => {
            e.preventDefault();
            loadOverview({ nextSearch: search, nextPage: 1 });
          }}
          onClear={() => {
            setSearch('');
            loadOverview({ nextSearch: '', nextPage: 1 });
          }}
          placeholder="Ism, email, do‘kon yoki telefon..."
          loading={loading}
        />

        {loading && users.length > 0 && (
          <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
          </div>
        )}

        {loading && users.length === 0 ? (
          <div className="mt-4 space-y-2.5">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="shimmer-box h-12 rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900"
              />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-zinc-200 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800">
            <p>Foydalanuvchi topilmadi</p>
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  loadOverview({ nextSearch: '', nextPage: 1 });
                }}
                className="mt-3 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200"
              >
                Barcha foydalanuvchilarni ko‘rsatish
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              className={`mt-4 hidden overflow-x-auto transition-opacity md:block ${
                loading ? 'opacity-60' : 'opacity-100'
              }`}
            >
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-100 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="px-3 py-3 font-semibold">Do‘kon / Egasi</th>
                  <th className="px-3 py-3 font-semibold">Aloqa</th>
                  <th className="px-3 py-3 font-semibold">Rol</th>
                  <th className="px-3 py-3 font-semibold">Mijozlar</th>
                  <th className="px-3 py-3 font-semibold">Qolgan qarz</th>
                  <th className="px-3 py-3 font-semibold">Qo‘shilgan</th>
                  <th className="px-3 py-3 text-right font-semibold">Boshqaruv</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                <AnimatePresence initial={false}>
                  {users.map((item, index) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2, delay: Math.min(index, 6) * 0.03 }}
                      className="transition-colors hover:bg-zinc-50/70 dark:hover:bg-zinc-900/50"
                    >
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                            {getInitials(item.shopName || item.name)}
                          </span>
                          <div>
                            <p className="font-semibold text-zinc-900 dark:text-white">
                              {item.shopName || 'Shaxsiy kabinet'}
                            </p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">{item.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-zinc-600 dark:text-zinc-400">
                        <p>{item.phone}</p>
                        {item.email && <p className="text-xs text-zinc-500 dark:text-zinc-500">{item.email}</p>}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                              item.role === 'admin'
                                ? 'bg-emerald-50 text-primaryDark dark:bg-emerald-950/60 dark:text-emerald-300'
                                : item.role === 'customer'
                                ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                                : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}
                          >
                            {getRoleLabel(item.role)}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                              item.isActive
                                ? 'bg-emerald-50/70 text-primaryDark dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                item.isActive ? 'bg-primary' : 'bg-red-500'
                              }`}
                            />
                            {item.isActive ? 'Faol' : 'Bloklangan'}
                          </span>
                          {item.telegramConnected && (
                            <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                              Bot ✓
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="tabular-nums px-3 py-3.5">{item.customersCount}</td>
                      <td className="tabular-nums px-3 py-3.5 font-semibold">
                        {formatMoney(item.remainingDebt)}
                      </td>
                      <td className="px-3 py-3.5 text-zinc-500 dark:text-zinc-400">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        {item.role !== 'admin' ? (
                          <div className="inline-flex gap-2">
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              onClick={() => handleToggleUser(item)}
                              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                                item.isActive
                                  ? 'border border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300'
                                  : 'bg-emerald-50 text-primaryDark hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300'
                              }`}
                            >
                              {item.isActive ? 'Bloklash' : 'Faollashtirish'}
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              onClick={() => setConfirmUser(item)}
                              className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/50"
                            >
                              O‘chirish
                            </motion.button>
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">Administrator</span>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
            </div>

            <div
              className={`mt-4 space-y-3 transition-opacity md:hidden ${
                loading ? 'opacity-60' : 'opacity-100'
              }`}
            >
              <AnimatePresence initial={false}>
                {users.map((item, index) => (
                  <motion.article
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2, delay: Math.min(index, 5) * 0.03 }}
                    className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-200/80 text-xs font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {getInitials(item.shopName || item.name)}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-zinc-900 dark:text-white">
                            {item.shopName || 'Shaxsiy kabinet'}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">{item.name}</p>
                        </div>
                      </div>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          item.isActive
                            ? 'bg-emerald-50 text-primaryDark dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                        }`}
                      >
                        {item.isActive ? 'Faol' : 'Bloklangan'}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                      <span>{item.phone}</span>
                      <span>• {getRoleLabel(item.role)}</span>
                      <span>• {item.customersCount} ta mijoz</span>
                      <span className="font-semibold text-zinc-900 dark:text-white">
                        • {formatMoney(item.remainingDebt)}
                      </span>
                    </div>

                    {item.role !== 'admin' && (
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleUser(item)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                            item.isActive
                              ? 'border border-amber-300 text-amber-700 dark:border-amber-800 dark:text-amber-300'
                              : 'bg-emerald-50 text-primaryDark dark:bg-emerald-950 dark:text-emerald-300'
                          }`}
                        >
                          {item.isActive ? 'Bloklash' : 'Faollashtirish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmUser(item)}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-900 dark:text-red-400"
                        >
                          O‘chirish
                        </button>
                      </div>
                    )}
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <span>
            Jami: {pagination.total} ta foydalanuvchi ({pagination.page} / {pagination.totalPages})
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => loadOverview({ nextPage: pagination.page - 1 })}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Oldingi
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => loadOverview({ nextPage: pagination.page + 1 })}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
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
