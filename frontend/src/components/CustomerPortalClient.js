'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiRequest } from '../lib/api';
import { formatDate, formatMoney, getInitials } from '../lib/format';
import AlertBanner from './AlertBanner';
import AnimatedNumber from './AnimatedNumber';
import SearchBar from './SearchBar';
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
      transition={{ duration: 0.24 }}
      className="space-y-5"
    >
      <section className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Salom, {user.name}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
            Telefon raqamingiz ({user.phone}) bo‘yicha do‘konlardagi barcha qarz va to‘lovlaringiz
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          disabled={loading}
          onClick={() => fetchMyDebts({ nextPage: pagination.page })}
          className="self-start rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-surfaceDark dark:text-zinc-200"
        >
          {loading ? 'Yangilanmoqda...' : 'Yangilash'}
        </motion.button>
      </section>

      <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-surfaceDark">
        <div className="grid grid-cols-2 divide-y divide-zinc-100 dark:divide-zinc-800 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div className="p-4 sm:p-5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
              Jami qolgan qarzim
            </p>
            <p className="tabular-nums mt-1.5 text-lg font-extrabold text-zinc-900 dark:text-white sm:text-xl">
              <AnimatedNumber value={summary.totalRemaining} />
            </p>
          </div>
          <div className="border-l border-zinc-100 p-4 dark:border-zinc-800 sm:p-5 lg:border-l-0">
            <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Jami to‘laganim
            </p>
            <p className="tabular-nums mt-1.5 text-lg font-extrabold text-primary dark:text-emerald-400 sm:text-xl">
              <AnimatedNumber value={summary.totalPaid} />
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              Muddati o‘tgan
            </p>
            <p className="tabular-nums mt-1.5 text-lg font-extrabold text-red-600 dark:text-red-400 sm:text-xl">
              <AnimatedNumber value={summary.overdueCount} mode="count" suffix=" ta" />
            </p>
          </div>
          <div className="border-l border-zinc-100 p-4 dark:border-zinc-800 sm:p-5 lg:border-l-0">
            <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Do‘konlar soni
            </p>
            <p className="tabular-nums mt-1.5 text-lg font-extrabold text-zinc-900 dark:text-white sm:text-xl">
              <AnimatedNumber value={summary.shopsCount} mode="count" suffix=" ta" />
            </p>
          </div>
        </div>

        {summary.totalPaid + summary.totalRemaining > 0 && (() => {
          const totalSum = summary.totalPaid + summary.totalRemaining;
          const totalPercent = Math.round((summary.totalPaid / totalSum) * 100);
          return (
            <div className="border-t border-zinc-100 bg-canvasLight/60 px-4 py-3 dark:border-zinc-800 dark:bg-canvasDark/40 sm:px-5">
              <div className="tabular-nums flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-500 dark:text-zinc-400">
                  Umumiy to‘lov ko‘rsatkichi
                </span>
                <span className="font-bold text-primaryDark dark:text-emerald-400">
                  {totalPercent}% yopilgan
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${totalPercent}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  className="h-full rounded-full bg-primary"
                />
              </div>
            </div>
          );
        })()}
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-surfaceDark">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 text-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-100 text-primary dark:bg-zinc-900">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21.8 4.4L18.5 19.8c-.2 1.1-.9 1.4-1.8.9l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5L17.8 6.6c.4-.3-.1-.5-.6-.2L6 13.5l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.2 3.2c.9-.3 1.7.2 1.6 1.2z" />
              </svg>
            </span>
            <span className="font-medium text-zinc-700 dark:text-zinc-300">Telegram bot:</span>
            <span
              className={
                user.telegramConnected
                  ? 'font-semibold text-primaryDark dark:text-emerald-400'
                  : 'font-semibold text-amber-600 dark:text-amber-400'
              }
            >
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
                  className="rounded-lg border border-primary bg-white px-3 py-1.5 text-xs font-semibold text-primaryDark hover:bg-emerald-50 dark:bg-zinc-900 dark:text-emerald-400"
                >
                  Telegramga ulash
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200"
                >
                  {copied ? 'Nusxalandi' : 'Havolani nusxalash'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => router.refresh()}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200"
            >
              Holatni tekshirish
            </button>
          </div>
        </div>
      </section>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-surfaceDark sm:p-5">
        <div className="flex flex-col gap-4 border-b border-zinc-100 pb-4 dark:border-zinc-800 md:flex-row md:items-center md:justify-between">
          <SearchBar
            id="searchMyDebts"
            label="Do‘kon yoki mahsulot qidirish"
            value={search}
            onChange={setSearch}
            onSubmit={handleSearchSubmit}
            onClear={() => {
              setSearch('');
              fetchMyDebts({ nextSearch: '', nextStatus: statusFilter, nextPage: 1 });
            }}
            placeholder="Do‘kon nomi yoki mahsulot..."
            loading={loading}
          />

          <div className="flex flex-wrap gap-4">
            {FILTER_OPTIONS.map((option) => {
              const active = statusFilter === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => handleFilterChange(option.key)}
                  className={`relative pb-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'text-zinc-900 dark:text-white'
                      : 'text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300'
                  }`}
                >
                  {option.label}
                  {active && (
                    <motion.span
                      layoutId="myDebtsFilterUnderline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {loading && items.length > 0 && (
          <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
          </div>
        )}

        {loading && items.length === 0 ? (
          <div className="mt-4 space-y-3">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="shimmer-box h-24 rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-zinc-200 px-4 py-12 text-center dark:border-zinc-800">
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">
              Sizda hozircha qarz yozuvlari yo‘q
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Do‘kon egasi sizni {user.phone} raqami bilan ro‘yxatga kiritgach, qarzlaringiz shu
              yerda chiqadi.
            </p>
            {(search || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                  fetchMyDebts({ nextSearch: '', nextStatus: 'all', nextPage: 1 });
                }}
                className="mt-3 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Barcha qarzlarni ko‘rsatish
              </button>
            )}
          </div>
        ) : (
          <div
            className={`mt-4 space-y-3 transition-opacity ${
              loading ? 'opacity-60' : 'opacity-100'
            }`}
          >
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
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2, delay: Math.min(index, 5) * 0.03 }}
                    className="rounded-xl border border-zinc-200 bg-canvasLight p-4 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-canvasDark dark:hover:border-zinc-700"
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-200/80 text-xs font-extrabold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {getInitials(debt.shopName)}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-primaryDark dark:text-emerald-400">
                              {debt.shopName}
                            </span>
                            <StatusBadge status={debt.status} isOverdue={debt.isOverdue} />
                          </div>
                          <h3 className="mt-1 font-semibold text-zinc-900 dark:text-white">
                            {debt.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                            Sotuvchi: {debt.ownerName} ({debt.ownerPhone}) • Muddat:{' '}
                            {formatDate(debt.dueDate)}
                          </p>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Qolgan qarz</p>
                        <p className="tabular-nums text-base font-extrabold text-zinc-900 dark:text-white">
                          {formatMoney(debt.remainingAmount)}
                        </p>
                        <p className="tabular-nums text-xs text-zinc-500 dark:text-zinc-400">
                          Jami: {formatMoney(debt.amount)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="tabular-nums mb-1 flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
                        <span>To‘langan: {formatMoney(debt.paidAmount)}</span>
                        <span className="font-semibold text-primary">{percent}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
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

        <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <span>
            Jami: {pagination.total} ta yozuv ({pagination.page} / {pagination.totalPages})
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => fetchMyDebts({ nextPage: pagination.page - 1 })}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-200"
            >
              Oldingi
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => fetchMyDebts({ nextPage: pagination.page + 1 })}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-200"
            >
              Keyingi
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
