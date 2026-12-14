'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiRequest } from '../lib/api';
import { formatDate, formatMoney } from '../lib/format';
import AlertBanner from './AlertBanner';
import AnimatedNumber from './AnimatedNumber';
import StatusBadge from './StatusBadge';

const FILTER_OPTIONS = [
  { key: 'all', label: 'Hammasi' },
  { key: 'unpaid', label: 'To‘lanmagan' },
  { key: 'partial', label: 'Qisman' },
  { key: 'overdue', label: 'Muddati o‘tgan' },
  { key: 'paid', label: 'To‘langan' },
];

export default function CustomerPortalClient({ user, token, initialData, initialError = '' }) {
  const router = useRouter();

  const [items, setItems] = useState(initialData?.items || []);
  const [summary, setSummary] = useState(
    initialData?.summary || {
      totalDebts: 0,
      totalRemaining: 0,
      totalPaid: 0,
      overdueCount: 0,
      shopsCount: 0,
    }
  );
  const [pagination, setPagination] = useState(
    initialData?.pagination || { page: 1, limit: 8, total: 0, totalPages: 1 }
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [copied, setCopied] = useState(false);

  async function fetchMyDebts({
    nextSearch = search,
    nextStatus = statusFilter,
    nextPage = 1,
  } = {}) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        search: nextSearch,
        status: nextStatus,
        page: String(nextPage),
        limit: '8',
      });
      const data = await apiRequest(`/my-debts?${params.toString()}`, { token });
      setItems(data.items);
      setSummary(data.summary);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    fetchMyDebts({ nextSearch: search, nextStatus: statusFilter, nextPage: 1 });
  }

  function handleFilterChange(nextStatus) {
    setStatusFilter(nextStatus);
    fetchMyDebts({ nextSearch: search, nextStatus, nextPage: 1 });
  }

  async function handleCopyLink() {
    if (!user.telegramLinkUrl) return;
    await navigator.clipboard.writeText(user.telegramLinkUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <section className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Salom, {user.name}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Telefon raqamingiz ({user.phone}) bo‘yicha do‘konlardagi barcha qarz va to‘lovlaringiz
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => fetchMyDebts({ nextPage: pagination.page })}
          className="self-start rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-green-300 hover:bg-green-50/60 dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-200"
        >
          Yangilash
        </motion.button>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-slate-200 border-t-2 border-t-primary bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:border-t-primary dark:bg-surfaceDark"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Jami qolgan qarzim</p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
            <AnimatedNumber value={summary.totalRemaining} />
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.05 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Jami to‘laganim</p>
          <p className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400 sm:text-xl">
            <AnimatedNumber value={summary.totalPaid} />
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.1 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Muddati o‘tgan</p>
          <p className="mt-1 text-lg font-bold text-red-600 dark:text-red-400 sm:text-xl">
            <AnimatedNumber value={summary.overdueCount} mode="count" suffix=" ta" />
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.15 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Do‘konlar soni</p>
          <p className="mt-1 text-lg font-bold text-primary dark:text-green-400 sm:text-xl">
            <AnimatedNumber value={summary.shopsCount} mode="count" suffix=" ta" />
          </p>
        </motion.div>
      </section>

      <section
        className={`rounded-xl border px-4 py-3 shadow-sm ${
          user.telegramConnected
            ? 'border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-950/30'
            : 'border-slate-200 bg-surfaceLight dark:border-slate-800 dark:bg-surfaceDark'
        }`}
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-slate-800 dark:text-slate-200">Telegram bot:</span>
            <span
              className={
                user.telegramConnected
                  ? 'inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400'
                  : 'font-semibold text-amber-600 dark:text-amber-400'
              }
            >
              {user.telegramConnected && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
              {user.telegramConnected ? 'Ulangan (/qarzim ishlaydi)' : 'Ulanmagan'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user.telegramLinkUrl && !user.telegramConnected && (
              <>
                <a
                  href={user.telegramLinkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-primary bg-white px-3 py-1.5 text-xs font-semibold text-primary hover:bg-green-50 dark:bg-surfaceDark dark:text-green-400 dark:hover:bg-slate-800"
                >
                  Telegramga ulash
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  {copied ? 'Nusxalandi ✓' : 'Havolani nusxalash'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => router.refresh()}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Holatni tekshirish
            </button>
          </div>
        </div>
      </section>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      <section className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 md:max-w-sm">
            <label htmlFor="searchMyDebts" className="sr-only">
              Do‘kon yoki mahsulot qidirish
            </label>
            <input
              id="searchMyDebts"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Do‘kon nomi yoki mahsulot..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-green-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-green-300 hover:bg-green-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Qidirish
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {FILTER_OPTIONS.map((option) => {
              const active = statusFilter === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => handleFilterChange(option.key)}
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'text-white'
                      : 'border border-slate-300 bg-slate-50 text-slate-700 hover:border-green-300 hover:bg-green-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="myDebtsFilterPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-primary shadow-sm shadow-green-600/20"
                    />
                  )}
                  <span className="relative z-10">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="mt-4 space-y-3">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="shimmer-box h-24 rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-12 text-center dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Sizda hozircha qarz yozuvlari yo‘q
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Do‘kon egasi sizni {user.phone} raqami bilan ro‘yxatga kiritgach, qarzlaringiz shu
              yerda chiqadi.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <AnimatePresence initial={false}>
              {items.map((debt, index) => {
                const percent = debt.amount > 0 ? Math.round((debt.paidAmount / debt.amount) * 100) : 0;
                return (
                  <motion.article
                    layout
                    key={debt.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2, delay: Math.min(index, 5) * 0.03 }}
                    whileHover={{ y: -2 }}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-green-200 bg-green-50 px-2 py-0.5 text-xs font-semibold text-primaryDark dark:border-green-900 dark:bg-green-950/60 dark:text-green-400">
                          {debt.shopName}
                        </span>
                        <StatusBadge status={debt.status} isOverdue={debt.isOverdue} />
                      </div>
                      <h3 className="mt-2 font-semibold text-slate-900 dark:text-white">
                        {debt.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Sotuvchi: {debt.ownerName} ({debt.ownerPhone}) • Muddat:{' '}
                        {formatDate(debt.dueDate)}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Qolgan qarz</p>
                      <p className="text-base font-bold text-slate-900 dark:text-white">
                        {formatMoney(debt.remainingAmount)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Jami: {formatMoney(debt.amount)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>To‘langan: {formatMoney(debt.paidAmount)}</span>
                      <span className="font-semibold text-primary dark:text-green-400">
                        {percent}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 0.45 }}
                        className="h-full rounded-full bg-primary"
                      />
                    </div>
                  </div>
                </motion.article>
              );
            })}
            </AnimatePresence>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>
            Jami: {pagination.total} ta yozuv ({pagination.page} / {pagination.totalPages})
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => fetchMyDebts({ nextPage: pagination.page - 1 })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            >
              Oldingi
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => fetchMyDebts({ nextPage: pagination.page + 1 })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            >
              Keyingi
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
