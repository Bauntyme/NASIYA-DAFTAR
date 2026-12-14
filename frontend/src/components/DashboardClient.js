'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiRequest } from '../lib/api';
import {
  formatDate,
  formatMoney,
  formatMoneyInput,
  parseMoneyInput,
  toInputDate,
} from '../lib/format';
import AlertBanner from './AlertBanner';
import AnimatedNumber from './AnimatedNumber';
import ConfirmDialog from './ConfirmDialog';

const FILTER_OPTIONS = [
  { key: 'all', label: 'Hammasi' },
  { key: 'unpaid', label: 'Qarzi borlar' },
  { key: 'overdue', label: 'Muddati o‘tgan' },
  { key: 'paid', label: 'To‘langan' },
];

const FIELD_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-green-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white';

function getDebtColorClass(stats) {
  if (stats.overdueCount > 0) {
    return 'text-red-600 dark:text-red-400';
  }
  if (stats.remainingAmount > 0) {
    return 'text-slate-900 dark:text-white';
  }
  return 'text-emerald-600 dark:text-emerald-400';
}

export default function DashboardClient({ user, token, initialData, initialError = '' }) {
  const router = useRouter();

  const [items, setItems] = useState(initialData?.items || []);
  const [summary, setSummary] = useState(
    initialData?.summary || {
      totalCustomers: 0,
      totalRemaining: 0,
      activeDebtors: 0,
      overdueCustomers: 0,
    }
  );
  const [pagination, setPagination] = useState(
    initialData?.pagination || { page: 1, limit: 8, total: 0, totalPages: 1 }
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [success, setSuccess] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [initialDebtAmount, setInitialDebtAmount] = useState('');
  const [initialDebtTitle, setInitialDebtTitle] = useState('');
  const [initialDebtDueDate, setInitialDebtDueDate] = useState(toInputDate());
  const [saving, setSaving] = useState(false);

  const [quickDebtCustomer, setQuickDebtCustomer] = useState(null);
  const [quickAmount, setQuickAmount] = useState('');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDueDate, setQuickDueDate] = useState(toInputDate());
  const [confirmCustomer, setConfirmCustomer] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  async function handleCopyTelegramLink() {
    if (!user.telegramLinkUrl) return;
    await navigator.clipboard.writeText(user.telegramLinkUrl).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  async function fetchCustomers({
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
      const data = await apiRequest(`/customers?${params.toString()}`, { token });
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
    fetchCustomers({ nextSearch: search, nextStatus: statusFilter, nextPage: 1 });
  }

  function handleFilterChange(nextStatus) {
    setStatusFilter(nextStatus);
    fetchCustomers({ nextSearch: search, nextStatus, nextPage: 1 });
  }

  function openCreateForm() {
    setQuickDebtCustomer(null);
    setEditingCustomer(null);
    setFullName('');
    setPhone('');
    setNote('');
    setInitialDebtAmount('');
    setInitialDebtTitle('');
    setInitialDebtDueDate(toInputDate());
    setFormOpen(true);
  }

  function openEditForm(customer) {
    setQuickDebtCustomer(null);
    setEditingCustomer(customer);
    setFullName(customer.fullName);
    setPhone(customer.phone);
    setNote(customer.note || '');
    setFormOpen(true);
  }

  function openQuickDebtForm(customer) {
    setFormOpen(false);
    setQuickDebtCustomer(customer);
    setQuickAmount('');
    setQuickTitle('');
    setQuickDueDate(toInputDate());
  }

  async function handleSaveCustomer(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (fullName.trim().length < 2) {
      setError('Mijoz ismi kamida 2 ta harf bo‘lishi kerak');
      return;
    }

    const firstDebtAmount = parseMoneyInput(initialDebtAmount);
    if (!editingCustomer && firstDebtAmount > 0 && initialDebtTitle.trim().length < 2) {
      setError('Qarz summasini yozganingizda nima olganini ham kiriting');
      return;
    }

    setSaving(true);
    try {
      if (editingCustomer) {
        const res = await apiRequest(`/customers/${editingCustomer.id}`, {
          method: 'PUT',
          token,
          body: { fullName: fullName.trim(), phone, note },
        });
        setItems((prev) =>
          prev.map((item) => (item.id === res.customer.id ? res.customer : item))
        );
        setSuccess('Mijoz ma’lumotlari saqlandi');
        setFormOpen(false);
      } else {
        const res = await apiRequest('/customers', {
          method: 'POST',
          token,
          body: { fullName: fullName.trim(), phone, note },
        });

        let createdCustomer = res.customer;
        if (firstDebtAmount > 0) {
          const debtRes = await apiRequest('/debts', {
            method: 'POST',
            token,
            body: {
              customerId: res.customer.id,
              title: initialDebtTitle.trim(),
              amount: firstDebtAmount,
              paidAmount: 0,
              dueDate: initialDebtDueDate,
            },
          });
          createdCustomer = {
            ...createdCustomer,
            stats: {
              totalCount: 1,
              totalAmount: debtRes.debt.amount,
              paidAmount: debtRes.debt.paidAmount,
              remainingAmount: debtRes.debt.remainingAmount,
              unpaidCount: 1,
              overdueCount: debtRes.debt.isOverdue ? 1 : 0,
              nearestDueDate: debtRes.debt.dueDate,
            },
          };
          setSuccess(`Mijoz va ${formatMoney(firstDebtAmount)} qarz qo‘shildi`);
        } else {
          setSuccess('Yangi mijoz qo‘shildi');
        }

        setFormOpen(false);
        if (statusFilter === 'all' && !search && pagination.page === 1) {
          setItems((prev) => [createdCustomer, ...prev].slice(0, 8));
          setSummary((prev) => ({
            totalCustomers: prev.totalCustomers + 1,
            totalRemaining: prev.totalRemaining + createdCustomer.stats.remainingAmount,
            activeDebtors:
              prev.activeDebtors + (createdCustomer.stats.remainingAmount > 0 ? 1 : 0),
            overdueCustomers:
              prev.overdueCustomers + (createdCustomer.stats.overdueCount > 0 ? 1 : 0),
          }));
          setPagination((prev) => ({
            ...prev,
            total: prev.total + 1,
            totalPages: Math.max(1, Math.ceil((prev.total + 1) / prev.limit)),
          }));
        } else {
          await fetchCustomers({ nextPage: 1 });
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickDebtSubmit(event) {
    event.preventDefault();
    if (!quickDebtCustomer) return;

    setError('');
    setSuccess('');

    const numericAmount = parseMoneyInput(quickAmount);
    if (numericAmount <= 0) {
      setError('Qarz summasini 0 dan katta kiriting');
      return;
    }
    if (quickTitle.trim().length < 2) {
      setError('Nima olganini kiriting (kamida 2 ta harf)');
      return;
    }

    setSaving(true);
    try {
      const res = await apiRequest('/debts', {
        method: 'POST',
        token,
        body: {
          customerId: quickDebtCustomer.id,
          title: quickTitle.trim(),
          amount: numericAmount,
          paidAmount: 0,
          dueDate: quickDueDate,
        },
      });
      const newDebt = res.debt;
      const target = quickDebtCustomer;

      setSuccess(`${target.fullName}ga ${formatMoney(numericAmount)} qarz yozildi`);
      setQuickDebtCustomer(null);

      if (statusFilter === 'paid') {
        await fetchCustomers({ nextPage: pagination.page });
      } else {
        setItems((prev) =>
          prev.map((item) => {
            if (item.id !== target.id) return item;
            const prevDue = item.stats.nearestDueDate ? new Date(item.stats.nearestDueDate) : null;
            const nextDue = new Date(newDebt.dueDate);
            return {
              ...item,
              stats: {
                ...item.stats,
                totalCount: item.stats.totalCount + 1,
                totalAmount: item.stats.totalAmount + newDebt.amount,
                remainingAmount: item.stats.remainingAmount + newDebt.remainingAmount,
                unpaidCount: item.stats.unpaidCount + 1,
                overdueCount: item.stats.overdueCount + (newDebt.isOverdue ? 1 : 0),
                nearestDueDate: !prevDue || nextDue < prevDue ? newDebt.dueDate : item.stats.nearestDueDate,
              },
            };
          })
        );
        setSummary((prev) => ({
          ...prev,
          totalRemaining: prev.totalRemaining + newDebt.remainingAmount,
          activeDebtors: prev.activeDebtors + (target.stats.remainingAmount === 0 ? 1 : 0),
          overdueCustomers:
            prev.overdueCustomers + (target.stats.overdueCount === 0 && newDebt.isOverdue ? 1 : 0),
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDeleteCustomer() {
    if (!confirmCustomer) return;
    const customer = confirmCustomer;
    setConfirmCustomer(null);

    setError('');
    setSuccess('');
    try {
      await apiRequest(`/customers/${customer.id}`, {
        method: 'DELETE',
        token,
      });
      setSuccess('Mijoz o‘chirildi');
      if (items.length === 1 && pagination.page > 1) {
        await fetchCustomers({ nextPage: pagination.page - 1 });
      } else {
        setItems((prev) => prev.filter((item) => item.id !== customer.id));
        setSummary((prev) => ({
          totalCustomers: Math.max(0, prev.totalCustomers - 1),
          totalRemaining: Math.max(0, prev.totalRemaining - customer.stats.remainingAmount),
          activeDebtors:
            customer.stats.remainingAmount > 0
              ? Math.max(0, prev.activeDebtors - 1)
              : prev.activeDebtors,
          overdueCustomers:
            customer.stats.overdueCount > 0
              ? Math.max(0, prev.overdueCustomers - 1)
              : prev.overdueCustomers,
        }));
        setPagination((prev) => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
          totalPages: Math.max(1, Math.ceil(Math.max(0, prev.total - 1) / prev.limit)),
        }));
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
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{user.shopName}</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Mijozlar va nasiya yozuvlari{user.email ? ` (${user.email})` : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={openCreateForm}
            className="btn-shine rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-md shadow-green-600/20 hover:bg-primaryDark"
          >
            + Yangi mijoz
          </motion.button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Jami qolgan qarz</p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
            <AnimatedNumber value={summary.totalRemaining} />
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.05 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-slate-200 border-t-2 border-t-primary bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:border-t-primary dark:bg-surfaceDark"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Qarzdor mijozlar</p>
          <p className="mt-1 text-lg font-bold text-primary dark:text-green-400 sm:text-xl">
            <AnimatedNumber value={summary.activeDebtors} mode="count" suffix=" ta" />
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
            <AnimatedNumber value={summary.overdueCustomers} mode="count" suffix=" ta" />
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.15 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Jami mijozlar</p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
            <AnimatedNumber value={summary.totalCustomers} mode="count" suffix=" ta" />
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
              {user.telegramConnected ? 'Ulangan (/qarzdorlar ishlaydi)' : 'Ulanmagan'}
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
                  onClick={handleCopyTelegramLink}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {copiedLink ? 'Nusxalandi ✓' : 'Havolani nusxalash'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => router.refresh()}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Yangilash
            </button>
          </div>
        </div>
      </section>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <AnimatePresence>
        {formOpen && (
          <motion.section
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl border border-green-300 bg-surfaceLight p-5 shadow-sm dark:border-green-800 dark:bg-surfaceDark"
          >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {editingCustomer ? 'Mijozni tahrirlash' : 'Yangi mijoz qo‘shish'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400"
            >
              Yopish
            </button>
          </div>

          <form onSubmit={handleSaveCustomer} className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="customerName" className="block text-sm font-medium">
                  Mijoz ismi
                </label>
                <input
                  id="customerName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ali Alimovich"
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label htmlFor="customerPhone" className="block text-sm font-medium">
                  Telefon raqami
                </label>
                <input
                  id="customerPhone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998901234567"
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label htmlFor="customerNote" className="block text-sm font-medium">
                  Izoh (ixtiyoriy)
                </label>
                <input
                  id="customerNote"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="12-uy, qo‘shni"
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            {!editingCustomer && (
              <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Birinchi qarzini ham hozir yozmoqchi bo‘lsangiz to‘ldiring (ixtiyoriy):
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="initAmount" className="block text-sm font-medium">
                      Qarz summasi (so‘m)
                    </label>
                    <input
                      id="initAmount"
                      type="text"
                      inputMode="numeric"
                      value={initialDebtAmount}
                      onChange={(e) => setInitialDebtAmount(formatMoneyInput(e.target.value))}
                      placeholder="150 000"
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="initTitle" className="block text-sm font-medium">
                      Nima oldi?
                    </label>
                    <input
                      id="initTitle"
                      type="text"
                      value={initialDebtTitle}
                      onChange={(e) => setInitialDebtTitle(e.target.value)}
                      placeholder="Un, yog‘, shakar"
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="initDue" className="block text-sm font-medium">
                      Qaytarish sanasi
                    </label>
                    <input
                      id="initDue"
                      type="date"
                      value={initialDebtDueDate}
                      onChange={(e) => setInitialDebtDueDate(e.target.value)}
                      className={FIELD_CLASS}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60"
              >
                {saving ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </form>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {quickDebtCustomer && (
          <motion.section
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl border border-green-300 bg-surfaceLight p-5 shadow-sm dark:border-green-800 dark:bg-surfaceDark"
          >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {quickDebtCustomer.fullName}ga yangi qarz yozish
            </h2>
            <button
              type="button"
              onClick={() => setQuickDebtCustomer(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400"
            >
              Yopish
            </button>
          </div>

          <form onSubmit={handleQuickDebtSubmit} className="mt-4 grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="quickAmount" className="block text-sm font-medium">
                Qarz summasi (so‘m)
              </label>
              <input
                id="quickAmount"
                type="text"
                inputMode="numeric"
                required
                value={quickAmount}
                onChange={(e) => setQuickAmount(formatMoneyInput(e.target.value))}
                placeholder="150 000"
                className={FIELD_CLASS}
              />
            </div>

            <div>
              <label htmlFor="quickTitle" className="block text-sm font-medium">
                Nima oldi?
              </label>
              <input
                id="quickTitle"
                type="text"
                required
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="Non, choy, yog‘"
                className={FIELD_CLASS}
              />
            </div>

            <div>
              <label htmlFor="quickDue" className="block text-sm font-medium">
                Qaytarish sanasi
              </label>
              <input
                id="quickDue"
                type="date"
                required
                value={quickDueDate}
                onChange={(e) => setQuickDueDate(e.target.value)}
                className={FIELD_CLASS}
              />
            </div>

            <div className="flex justify-end gap-2 sm:col-span-3">
              <button
                type="button"
                onClick={() => setQuickDebtCustomer(null)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60"
              >
                {saving ? 'Saqlanmoqda...' : 'Qarzni yozish'}
              </button>
            </div>
          </form>
          </motion.section>
        )}
      </AnimatePresence>

      <section className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 md:max-w-sm">
            <label htmlFor="searchCustomers" className="sr-only">
              Mijoz qidirish
            </label>
            <input
              id="searchCustomers"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ism yoki telefon bo‘yicha qidirish..."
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
                      layoutId="dashboardFilterPill"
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
          <div className="mt-4 space-y-2.5">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="shimmer-box h-12 rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 py-12 text-center dark:border-slate-800">
            <p className="text-sm font-medium text-slate-900 dark:text-white">Mijozlar topilmadi</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Qidiruv shartini o‘zgartiring yoki yangi mijoz qo‘shing.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-4 hidden overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60">
                  <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="px-4 py-3 font-semibold">Mijoz</th>
                    <th className="px-4 py-3 font-semibold">Telefon</th>
                    <th className="px-4 py-3 font-semibold">Qolgan qarz</th>
                    <th className="px-4 py-3 font-semibold">Muddat</th>
                    <th className="px-4 py-3 text-right font-semibold">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <AnimatePresence initial={false}>
                    {items.map((customer, index) => (
                      <motion.tr
                        key={customer.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        transition={{ duration: 0.2, delay: Math.min(index, 6) * 0.03 }}
                        className="transition-colors duration-150 hover:bg-green-50/50 dark:hover:bg-slate-800/50"
                      >
                      <td className="px-4 py-3">
                        <Link
                          href={`/customers/${customer.id}`}
                          className="font-semibold text-slate-900 hover:text-primary hover:underline dark:text-white dark:hover:text-green-400"
                        >
                          {customer.fullName}
                        </Link>
                        {customer.note && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">{customer.note}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {customer.phone}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        <span className={getDebtColorClass(customer.stats)}>
                          <AnimatedNumber value={customer.stats.remainingAmount} />
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                        {formatDate(customer.stats.nearestDueDate)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openQuickDebtForm(customer)}
                            className="rounded-lg bg-primary px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm shadow-green-600/20 hover:bg-primaryDark"
                          >
                            + Qarz
                          </button>
                          <Link
                            href={`/customers/${customer.id}`}
                            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            Ochish ({customer.stats.unpaidCount})
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditForm(customer)}
                            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            Tahrir
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCustomer(customer)}
                            className="rounded-lg border border-red-300 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
                          >
                            O‘chirish
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            <div className="mt-4 space-y-3 md:hidden">
              <AnimatePresence initial={false}>
                {items.map((customer, index) => (
                  <motion.article
                    layout
                    key={customer.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2, delay: Math.min(index, 5) * 0.03 }}
                    whileHover={{ y: -2 }}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/customers/${customer.id}`}
                        className="text-base font-semibold text-slate-900 hover:text-primary dark:text-white"
                      >
                        {customer.fullName}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{customer.phone}</p>
                    </div>
                    <span className={`text-sm font-bold ${getDebtColorClass(customer.stats)}`}>
                      <AnimatedNumber value={customer.stats.remainingAmount} />
                    </span>
                  </div>

                  {customer.note && (
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {customer.note}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openQuickDebtForm(customer)}
                      className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-green-600/20"
                    >
                      + Qarz yozish
                    </button>
                    <Link
                      href={`/customers/${customer.id}`}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Ochish ({customer.stats.unpaidCount})
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditForm(customer)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Tahrir
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCustomer(customer)}
                      className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-800 dark:bg-slate-800 dark:text-red-400"
                    >
                      O‘chirish
                    </button>
                  </div>
                </motion.article>
              ))}
              </AnimatePresence>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Jami: {pagination.total} ta mijoz ({pagination.page} / {pagination.totalPages})
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1 || loading}
                  onClick={() => fetchCustomers({ nextPage: pagination.page - 1 })}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Oldingi
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages || loading}
                  onClick={() => fetchCustomers({ nextPage: pagination.page + 1 })}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Keyingi
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(confirmCustomer)}
        title="Mijozni o‘chirish"
        message={
          confirmCustomer
            ? `${confirmCustomer.fullName} va uning barcha qarzlari o‘chirilsinmi?`
            : ''
        }
        onConfirm={confirmDeleteCustomer}
        onCancel={() => setConfirmCustomer(null)}
      />
    </motion.div>
  );
}
