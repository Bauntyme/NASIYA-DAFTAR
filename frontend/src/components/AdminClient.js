'use client';

import { useState } from 'react';
import { apiRequest } from '../lib/api';
import { formatDate, formatMoney } from '../lib/format';
import AlertBanner from './AlertBanner';

function StatCard({ label, value, highlight = false, delayClass = '' }) {
  return (
    <div
      className={`fade-up ${delayClass} card-hover rounded-lg border border-slate-200 bg-surfaceLight p-4 dark:border-slate-800 dark:bg-surfaceDark`}
    >
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p
        className={`mt-1 text-xl font-bold ${
          highlight ? 'text-primary dark:text-green-400' : 'text-slate-900 dark:text-white'
        }`}
      >
        {value}
      </p>
    </div>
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
      setSuccess(
        res.isActive ? `${userItem.shopName} faollashtirildi` : `${userItem.shopName} bloklandi`
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteUser(userItem) {
    if (!window.confirm(`${userItem.shopName} va uning barcha ma’lumotlari o‘chirilsinmi?`)) {
      return;
    }

    setError('');
    setSuccess('');
    try {
      await apiRequest(`/admin/users/${userItem.id}`, {
        method: 'DELETE',
        token,
      });
      setSuccess(`${userItem.shopName} o‘chirildi`);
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
    <div className="fade-up space-y-5">
      <section>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin panel</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Do‘konlar ro‘yxati va umumiy qarz ko‘rsatkichlari.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Jami do‘konlar" value={stats.totalUsers} delayClass="stagger-1" />
        <StatCard label="Faol akkauntlar" value={stats.activeUsers} highlight delayClass="stagger-2" />
        <StatCard label="Jami mijozlar" value={stats.totalCustomers} delayClass="stagger-3" />
        <StatCard
          label="Umumiy qolgan qarz"
          value={formatMoney(stats.platformRemainingDebt)}
          delayClass="stagger-4"
        />
      </section>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <section className="rounded-lg border border-slate-200 bg-surfaceLight p-4 dark:border-slate-800 dark:bg-surfaceDark sm:p-5">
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
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="submit"
            className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Qidirish
          </button>
        </form>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">Yuklanmoqda...</div>
        ) : users.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">Foydalanuvchi topilmadi</div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-3 pr-4 font-medium">Do‘kon / Egasi</th>
                  <th className="py-3 pr-4 font-medium">Aloqa</th>
                  <th className="py-3 pr-4 font-medium">Rol</th>
                  <th className="py-3 pr-4 font-medium">Mijozlar</th>
                  <th className="py-3 pr-4 font-medium">Qolgan qarz</th>
                  <th className="py-3 pr-4 font-medium">Qo‘shilgan</th>
                  <th className="py-3 text-right font-medium">Boshqaruv</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors duration-150 hover:bg-green-50/50 dark:hover:bg-slate-800/50"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{item.shopName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.name}</p>
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                      <p>{item.phone}</p>
                      {item.email && <p className="text-xs text-slate-500 dark:text-slate-400">{item.email}</p>}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800">
                        {item.role}
                      </span>
                    </td>
                    <td className="py-3 pr-4">{item.customersCount}</td>
                    <td className="py-3 pr-4">{formatMoney(item.remainingDebt)}</td>
                    <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="py-3 text-right">
                      {item.role !== 'admin' ? (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleUser(item)}
                            className={`rounded px-2.5 py-1.5 text-xs font-medium ${
                              item.isActive
                                ? 'border border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300'
                            }`}
                          >
                            {item.isActive ? 'Bloklash' : 'Faollashtirish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(item)}
                            className="rounded border border-red-300 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400"
                          >
                            O‘chirish
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-slate-400">Administrator</span>
                      )}
                    </td>
                  </tr>
                ))}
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
              className="rounded border border-slate-300 px-3 py-1.5 font-medium text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            >
              Oldingi
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => loadOverview({ nextPage: pagination.page + 1 })}
              className="rounded border border-slate-300 px-3 py-1.5 font-medium text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            >
              Keyingi
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
