'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../lib/api';
import {
  formatDate,
  formatMoney,
  formatMoneyInput,
  getDebtBadgeStatus,
  getInitials,
  parseMoneyInput,
  toInputDate,
} from '../lib/format';
import AlertBanner from './AlertBanner';
import AnimatedNumber from './AnimatedNumber';
import ConfirmDialog from './ConfirmDialog';
import { AmountPresets, DueDatePresets } from './QuickDebtPresets';
import { Calendar, Reports } from './ShopInsights';
import './shop.css';
import SearchBar from './SearchBar';
import StatusBadge from './StatusBadge';

const sections = [
  ['mijozlar','Mijozlar','M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M13 7a4 4 0 11-8 0 4 4 0 018 0M17 4a4 4 0 010 7M22 21v-2a4 4 0 00-3-4'],
  ['taqvim','Taqvim','M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2M7 3v4m10-4v4M3 10h18M8 15h2m4 0h2'],
  ['hisobot','Hisobotlar','M3 3v18h18M8 16v-5m5 5V5m5 11V8'],
];

const FILTER_OPTIONS = [
  { key: 'all', label: 'Hammasi' },
  { key: 'unpaid', label: 'Qarzi borlar' },
  { key: 'overdue', label: 'Muddati o‘tgan' },
  { key: 'paid', label: 'To‘langan' },
];

const FIELD_CLASS =
  'mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white';

function getDebtColorClass(stats) {
  if (stats.overdueCount > 0) {
    return 'text-red-600 dark:text-red-400';
  }
  if (stats.remainingAmount > 0) {
    return 'text-zinc-900 dark:text-white';
  }
  return 'text-primaryDark dark:text-emerald-400';
}

export default function DashboardClient({ user, token, initialData, initialError = '' }) {
  const router = useRouter();
  const [section, setSection] = useState('mijozlar');
  const request = useRef(0);

  useEffect(() => {
    function sync() {
      const hash = window.location.hash.slice(1);
      setSection(sections.some(([id]) => id === hash) ? hash : 'mijozlar');
    }
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);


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
    const current = ++request.current;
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
      if (request.current !== current) return;
      setItems(data.items);
      setSummary(data.summary);
      setPagination(data.pagination);
    } catch (err) {
      if (request.current === current) setError(err.message);
    } finally {
      if (request.current === current) setLoading(false);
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
      transition={{ duration: 0.24 }}
      className="shop-desk"
    >
      <nav aria-label="Kabinet bo‘limlari" className="shop-nav">
        <p>Do‘kon kabineti</p>
        {sections.map(([id, label, path]) => (
          <a href={'#' + id} key={id} aria-current={section === id ? 'page' : undefined}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d={path} />
            </svg>
            {label}
          </a>
        ))}
      </nav>
      <div className="min-w-0 space-y-5">
      <section className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            {user.shopName || 'Nasiya daftari'}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
            {section === 'mijozlar' ? 'Mijozlar va nasiya yozuvlari' : 'Toshkent vaqti bo‘yicha'}
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => {
            if (section !== 'mijozlar') {
              window.location.hash = 'mijozlar';
              setSection('mijozlar');
            }
            if (!formOpen && !quickDebtCustomer) openCreateForm();
            else requestAnimationFrame(() => document.querySelector('.shop-desk form')?.scrollIntoView({block:'center'}));
          }}
          className="self-start rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primaryDark dark:bg-primary"
        >
          {formOpen || quickDebtCustomer ? 'Formaga qaytish' : '+ Yangi mijoz'}
        </motion.button>
      </section>

      {section === 'taqvim' && <Calendar token={token} />}
      {section === 'hisobot' && <Reports token={token} />}
      <div hidden={section !== 'mijozlar'} className="space-y-5">
      <section className="balances grid grid-cols-2 divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-white shadow-sm dark:divide-zinc-800 dark:border-zinc-800 dark:bg-surfaceDark lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <div className="p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
            Jami qolgan qarz
          </p>
          <p className="tabular-nums mt-1.5 text-lg font-extrabold text-zinc-900 dark:text-white sm:text-xl">
            <AnimatedNumber value={summary.totalRemaining} />
          </p>
        </div>
        <div className="border-l border-zinc-100 p-4 dark:border-zinc-800 sm:p-5 lg:border-l-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Qarzdor mijozlar
          </p>
          <p className="tabular-nums mt-1.5 text-lg font-extrabold text-primary dark:text-emerald-400 sm:text-xl">
            <AnimatedNumber value={summary.activeDebtors} mode="count" suffix=" ta" />
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            Muddati o‘tgan
          </p>
          <p className="tabular-nums mt-1.5 text-lg font-extrabold text-red-600 dark:text-red-400 sm:text-xl">
            <AnimatedNumber value={summary.overdueCustomers} mode="count" suffix=" ta" />
          </p>
        </div>
        <div className="border-l border-zinc-100 p-4 dark:border-zinc-800 sm:p-5 lg:border-l-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Jami mijozlar
          </p>
          <p className="tabular-nums mt-1.5 text-lg font-extrabold text-zinc-900 dark:text-white sm:text-xl">
            <AnimatedNumber value={summary.totalCustomers} mode="count" suffix=" ta" />
          </p>
        </div>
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
                  className="rounded-lg border border-primary bg-white px-3 py-1.5 text-xs font-semibold text-primaryDark hover:bg-emerald-50 dark:bg-zinc-900 dark:text-emerald-400 dark:hover:bg-zinc-800"
                >
                  Telegramga ulash
                </a>
                <button
                  type="button"
                  onClick={handleCopyTelegramLink}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {copiedLink ? 'Nusxalandi' : 'Havolani nusxalash'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => { fetchCustomers({ nextPage: pagination.page }); router.refresh(); }}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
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
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-zinc-300 bg-white p-5 shadow-sm dark:border-zinc-700 dark:bg-surfaceDark"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                {editingCustomer ? 'Mijozni tahrirlash' : 'Yangi mijoz qo‘shish'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
              >
                Yopish
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="customerName" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                  <label htmlFor="customerPhone" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                  <label htmlFor="customerNote" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                <div className="border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <p className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    Birinchi qarzini ham hozir yozmoqchi bo‘lsangiz to‘ldiring (ixtiyoriy):
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="initAmount" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                      <AmountPresets onSelect={setInitialDebtAmount} />
                    </div>
                    <div>
                      <label htmlFor="initTitle" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                      <label htmlFor="initDue" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Qaytarish sanasi
                      </label>
                      <input
                        id="initDue"
                        type="date"
                        value={initialDebtDueDate}
                        onChange={(e) => setInitialDebtDueDate(e.target.value)}
                        className={FIELD_CLASS}
                      />
                      <DueDatePresets onSelect={setInitialDebtDueDate} />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-forest px-5 py-2 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60 dark:bg-primary"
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
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-zinc-300 bg-white p-5 shadow-sm dark:border-zinc-700 dark:bg-surfaceDark"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                {quickDebtCustomer.fullName}ga yangi qarz yozish
              </h2>
              <button
                type="button"
                onClick={() => setQuickDebtCustomer(null)}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
              >
                Yopish
              </button>
            </div>

            <form onSubmit={handleQuickDebtSubmit} className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="quickAmount" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                <AmountPresets onSelect={setQuickAmount} />
              </div>

              <div>
                <label htmlFor="quickTitle" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                <label htmlFor="quickDue" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                <DueDatePresets onSelect={setQuickDueDate} />
              </div>

              <div className="flex justify-end gap-2 sm:col-span-3">
                <button
                  type="button"
                  onClick={() => setQuickDebtCustomer(null)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-forest px-5 py-2 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60 dark:bg-primary"
                >
                  {saving ? 'Saqlanmoqda...' : 'Qarzni yozish'}
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-surfaceDark sm:p-5">
        <div className="flex flex-col gap-4 border-b border-zinc-100 pb-4 dark:border-zinc-800 md:flex-row md:items-center md:justify-between">
          <SearchBar
            id="searchCustomers"
            label="Mijoz qidirish"
            value={search}
            onChange={setSearch}
            onSubmit={handleSearchSubmit}
            onClear={() => {
              setSearch('');
              fetchCustomers({ nextSearch: '', nextStatus: statusFilter, nextPage: 1 });
            }}
            placeholder="Ism yoki telefon bo‘yicha qidirish..."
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
                      layoutId="dashboardFilterUnderline"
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
          <div className="mt-4 space-y-2.5">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="shimmer-box h-12 rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-zinc-200 px-4 py-12 text-center dark:border-zinc-800">
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">Mijozlar topilmadi</p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Qidiruv shartini o‘zgartiring yoki yangi mijoz qo‘shing.
            </p>
            {(search || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                  fetchCustomers({ nextSearch: '', nextStatus: 'all', nextPage: 1 });
                }}
                className="mt-3 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Barcha mijozlarni ko‘rsatish
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              className={`mt-4 hidden overflow-x-auto transition-opacity min-[970px]:block ${
                loading ? 'opacity-60' : 'opacity-100'
              }`}
            >
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-100 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <th className="px-3 py-3 font-semibold">Mijoz</th>
                    <th className="px-3 py-3 font-semibold">Telefon</th>
                    <th className="px-3 py-3 font-semibold">Qolgan qarz</th>
                    <th className="px-3 py-3 font-semibold">Muddat</th>
                    <th className="px-3 py-3 text-right font-semibold">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  <AnimatePresence initial={false}>
                    {items.map((customer, index) => (
                      <motion.tr
                        key={customer.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        transition={{ duration: 0.2, delay: Math.min(index, 6) * 0.03 }}
                        className="transition-colors hover:bg-zinc-50/70 dark:hover:bg-zinc-900/50"
                      >
                        <td className="px-3 py-3.5">
                          <Link href={`/customers/${customer.id}`} className="flex items-center gap-3 group">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-700 group-hover:bg-emerald-50 group-hover:text-primaryDark dark:bg-zinc-800 dark:text-zinc-300">
                              {getInitials(customer.fullName)}
                            </span>
                            <div>
                              <span className="font-semibold text-zinc-900 group-hover:text-primary dark:text-white">
                                {customer.fullName}
                              </span>
                              {customer.note && (
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">{customer.note}</p>
                              )}
                            </div>
                          </Link>
                        </td>
                        <td className="px-3 py-3.5 text-zinc-600 dark:text-zinc-400">
                          {customer.phone}
                        </td>
                        <td className="tabular-nums px-3 py-3.5 font-bold">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={getDebtColorClass(customer.stats)}>
                              <AnimatedNumber value={customer.stats.remainingAmount} />
                            </span>
                            {customer.stats.totalCount > 0 && (
                              <StatusBadge
                                status={getDebtBadgeStatus(customer.stats)}
                                isOverdue={customer.stats.overdueCount > 0}
                              />
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-zinc-500 dark:text-zinc-400">
                          {formatDate(customer.stats.nearestDueDate)}
                        </td>
                        <td className="px-3 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              onClick={() => openQuickDebtForm(customer)}
                              className="rounded-lg bg-forest px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-primaryDark dark:bg-primary"
                            >
                              + Qarz
                            </motion.button>
                            <Link
                              href={`/customers/${customer.id}`}
                              className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                              Ochish ({customer.stats.unpaidCount})
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditForm(customer)}
                              className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                              Tahrir
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCustomer(customer)}
                              className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/50"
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

            <div
              className={`mt-4 space-y-3 transition-opacity min-[970px]:hidden ${
                loading ? 'opacity-60' : 'opacity-100'
              }`}
            >
              <AnimatePresence initial={false}>
                {items.map((customer, index) => (
                  <motion.article
                    layout
                    key={customer.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2, delay: Math.min(index, 5) * 0.03 }}
                    className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-200/80 text-xs font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {getInitials(customer.fullName)}
                        </span>
                        <div>
                          <Link
                            href={`/customers/${customer.id}`}
                            className="text-base font-semibold text-zinc-900 hover:text-primary dark:text-white"
                          >
                            {customer.fullName}
                          </Link>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">{customer.phone}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`tabular-nums text-sm font-bold ${getDebtColorClass(customer.stats)}`}>
                          <AnimatedNumber value={customer.stats.remainingAmount} />
                        </span>
                        {customer.stats.totalCount > 0 && (
                          <div className="mt-1">
                            <StatusBadge
                              status={getDebtBadgeStatus(customer.stats)}
                              isOverdue={customer.stats.overdueCount > 0}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {customer.note && (
                      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{customer.note}</p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openQuickDebtForm(customer)}
                        className="rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white dark:bg-primary"
                      >
                        + Qarz yozish
                      </button>
                      <Link
                        href={`/customers/${customer.id}`}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                      >
                        Ochish ({customer.stats.unpaidCount})
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditForm(customer)}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                      >
                        Tahrir
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCustomer(customer)}
                        className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-900 dark:bg-zinc-900 dark:text-red-400"
                      >
                        O‘chirish
                      </button>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-sm dark:border-zinc-800">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Jami: {pagination.total} ta mijoz ({pagination.page} / {pagination.totalPages})
              </span>
              <div className="flex gap-2">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  disabled={pagination.page <= 1 || loading}
                  onClick={() => fetchCustomers({ nextPage: pagination.page - 1 })}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Oldingi
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  disabled={pagination.page >= pagination.totalPages || loading}
                  onClick={() => fetchCustomers({ nextPage: pagination.page + 1 })}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Keyingi
                </motion.button>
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
      </div>
      </div>
    </motion.div>
  );
}
