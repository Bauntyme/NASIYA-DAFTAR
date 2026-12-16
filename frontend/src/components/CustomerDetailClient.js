'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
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
import StatusBadge from './StatusBadge';

const FIELD_CLASS =
  'mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white';

function buildCustomerStats(debtsList) {
  const now = new Date();
  let totalAmount = 0;
  let paidAmount = 0;
  let remainingAmount = 0;
  let unpaidCount = 0;
  let overdueCount = 0;
  let nearestDueDate = null;

  for (const debt of debtsList) {
    totalAmount += debt.amount;
    paidAmount += debt.paidAmount;
    remainingAmount += debt.remainingAmount;

    if (debt.remainingAmount > 0) {
      unpaidCount += 1;
      const due = new Date(debt.dueDate);
      if (due < now) {
        overdueCount += 1;
      }
      if (!nearestDueDate || due < nearestDueDate) {
        nearestDueDate = due;
      }
    }
  }

  return {
    totalCount: debtsList.length,
    totalAmount,
    paidAmount,
    remainingAmount,
    unpaidCount,
    overdueCount,
    nearestDueDate,
  };
}

export default function CustomerDetailClient({
  token,
  initialCustomer,
  initialDebts,
  initialError = '',
}) {
  const [customer, setCustomer] = useState(initialCustomer);
  const [debts, setDebts] = useState(initialDebts || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [success, setSuccess] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState(null);
  const [title, setTitle] = useState('');
  const [amountText, setAmountText] = useState('');
  const [paidText, setPaidText] = useState('0');
  const [dueDate, setDueDate] = useState(toInputDate());
  const [notifyTelegram, setNotifyTelegram] = useState(true);
  const [saving, setSaving] = useState(false);

  const [payingDebt, setPayingDebt] = useState(null);
  const [paymentText, setPaymentText] = useState('');
  const [reminding, setReminding] = useState(false);
  const [confirmDebtId, setConfirmDebtId] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  async function handleCopyLink() {
    if (!customer?.telegramLinkUrl) return;
    await navigator.clipboard.writeText(customer.telegramLinkUrl).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  function syncDebts(nextDebts) {
    setDebts(nextDebts);
    setCustomer((prev) => (prev ? { ...prev, stats: buildCustomerStats(nextDebts) } : prev));
  }

  async function reloadCustomer() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/customers/${customer.id}`, { token });
      setCustomer(data.customer);
      setDebts(data.debts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function openCreateDebt() {
    setPayingDebt(null);
    setEditingDebt(null);
    setTitle('');
    setAmountText('');
    setPaidText('0');
    setDueDate(toInputDate());
    setNotifyTelegram(true);
    setFormOpen(true);
  }

  function openEditDebt(debt) {
    setPayingDebt(null);
    setEditingDebt(debt);
    setTitle(debt.title);
    setAmountText(formatMoneyInput(debt.amount));
    setPaidText(formatMoneyInput(debt.paidAmount));
    setDueDate(toInputDate(debt.dueDate));
    setFormOpen(true);
  }

  async function handleSaveDebt(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    const numAmount = parseMoneyInput(amountText);
    const numPaid = editingDebt ? parseMoneyInput(paidText) : 0;

    if (numAmount <= 0) {
      setError('Qarz summasini 0 dan katta kiriting (masalan: 150 000)');
      return;
    }
    if (title.trim().length < 2) {
      setError('Nima olganini kiriting');
      return;
    }
    if (numPaid < 0 || numPaid > numAmount) {
      setError('To‘langan summa umumiy summadan oshmasligi kerak');
      return;
    }

    setSaving(true);
    try {
      if (editingDebt) {
        const res = await apiRequest(`/debts/${editingDebt.id}`, {
          method: 'PUT',
          token,
          body: {
            title: title.trim(),
            amount: numAmount,
            paidAmount: numPaid,
            dueDate,
          },
        });
        syncDebts(debts.map((item) => (item.id === res.debt.id ? res.debt : item)));
        setSuccess('Nasiya yangilandi');
      } else {
        const res = await apiRequest('/debts', {
          method: 'POST',
          token,
          body: {
            customerId: customer.id,
            title: title.trim(),
            amount: numAmount,
            paidAmount: 0,
            dueDate,
            notifyTelegram,
          },
        });
        syncDebts([res.debt, ...debts]);
        setSuccess(`${formatMoney(numAmount)} nasiya yozildi`);
      }

      setFormOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePaymentSubmit(event) {
    event.preventDefault();
    if (!payingDebt) return;

    const addAmount = parseMoneyInput(paymentText);
    if (addAmount <= 0) {
      setError('To‘lov summasini 0 dan katta kiriting');
      return;
    }

    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await apiRequest(`/debts/${payingDebt.id}/pay`, {
        method: 'PATCH',
        token,
        body: { paymentAmount: addAmount },
      });
      syncDebts(debts.map((item) => (item.id === res.debt.id ? res.debt : item)));
      setSuccess(`${formatMoney(addAmount)} to‘lov kiritildi`);
      setPayingDebt(null);
      setPaymentText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDeleteDebt() {
    if (!confirmDebtId) return;
    const debtId = confirmDebtId;
    setConfirmDebtId(null);

    setError('');
    setSuccess('');
    try {
      await apiRequest(`/debts/${debtId}`, { method: 'DELETE', token });
      syncDebts(debts.filter((item) => item.id !== debtId));
      setSuccess('Nasiya yozuvi o‘chirildi');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSendReminder() {
    setError('');
    setSuccess('');
    setReminding(true);
    try {
      const res = await apiRequest(`/customers/${customer.id}/remind`, {
        method: 'POST',
        token,
        body: { mode: 'auto' },
      });
      setSuccess(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setReminding(false);
    }
  }

  if (!customer) {
    return (
      <div className="space-y-4">
        <AlertBanner type="error" message={error || 'Mijoz topilmadi'} />
        <Link href="/dashboard" className="text-sm font-semibold text-primary hover:underline">
          ← Mijozlar ro‘yxatiga qaytish
        </Link>
      </div>
    );
  }

  const paidPercent =
    customer.stats.totalAmount > 0
      ? Math.round((customer.stats.paidAmount / customer.stats.totalAmount) * 100)
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="space-y-5"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link href="/dashboard" className="text-xs font-semibold text-primary hover:underline">
            ← Barcha mijozlar
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-200/80 text-sm font-extrabold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
              {getInitials(customer.fullName)}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  {customer.fullName}
                </h1>
                {customer.stats.totalCount > 0 && (
                  <StatusBadge
                    status={getDebtBadgeStatus(customer.stats)}
                    isOverdue={customer.stats.overdueCount > 0}
                  />
                )}
              </div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {customer.phone} {customer.note ? `• ${customer.note}` : ''}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleSendReminder}
            disabled={reminding || customer.stats.remainingAmount === 0}
            className="group inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-surfaceDark dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <svg
              className="h-4 w-4 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M21.8 4.4L18.5 19.8c-.2 1.1-.9 1.4-1.8.9l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5L17.8 6.6c.4-.3-.1-.5-.6-.2L6 13.5l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.2 3.2c.9-.3 1.7.2 1.6 1.2z" />
            </svg>
            <span>{reminding ? 'Yuborilmoqda...' : 'Telegramdan eslatish'}</span>
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={openCreateDebt}
            className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primaryDark dark:bg-primary"
          >
            + Qarz yozish
          </motion.button>
        </div>
      </div>

      {/* Yagona 3 ustunli statistika paneli */}
      <section className="grid divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-surfaceDark sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Qolgan umumiy qarz</p>
          <p className="tabular-nums mt-1.5 text-xl font-extrabold text-zinc-900 dark:text-white">
            <AnimatedNumber value={customer.stats.remainingAmount} />
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Jami to‘langan</p>
            <span className="tabular-nums text-xs font-bold text-primary">{paidPercent}%</span>
          </div>
          <p className="tabular-nums mt-1.5 text-xl font-extrabold text-primary dark:text-emerald-400">
            <AnimatedNumber value={customer.stats.paidAmount} />
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${paidPercent}%` }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              className="h-full rounded-full bg-primary"
            />
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Mijoz Telegrami</p>
            <button
              type="button"
              onClick={reloadCustomer}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Yangilash
            </button>
          </div>
          <p
            className={`mt-1.5 text-sm font-bold ${
              customer.telegramConnected
                ? 'text-primaryDark dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {customer.telegramConnected ? 'Ulangan' : 'Hali ulanmagan'}
          </p>
          {!customer.telegramConnected && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              {customer.telegramLinkUrl ? (
                <>
                  <a
                    href={customer.telegramLinkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-primary underline"
                  >
                    Ulanish havolasi
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="rounded-md border border-zinc-200 px-2 py-0.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300"
                  >
                    {copiedLink ? 'Nusxalandi' : 'Nusxalash'}
                  </button>
                </>
              ) : (
                <span>Kod: /start {customer.telegramLinkCode}</span>
              )}
            </div>
          )}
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
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              {editingDebt ? 'Qarzni tahrirlash' : 'Yangi qarz yozish'}
            </h2>
            <form onSubmit={handleSaveDebt} className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="debtAmount" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Qarz summasi (so‘m)
                </label>
                <input
                  id="debtAmount"
                  type="text"
                  inputMode="numeric"
                  required
                  value={amountText}
                  onChange={(e) => setAmountText(formatMoneyInput(e.target.value))}
                  placeholder="150 000"
                  className={FIELD_CLASS}
                />
                {!editingDebt && <AmountPresets onSelect={setAmountText} />}
              </div>

              <div>
                <label htmlFor="debtTitle" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Nima oldi?
                </label>
                <input
                  id="debtTitle"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Un 5kg, yog‘, shakar"
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label htmlFor="debtDue" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Qaytarish sanasi
                </label>
                <input
                  id="debtDue"
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={FIELD_CLASS}
                />
                {!editingDebt && <DueDatePresets onSelect={setDueDate} />}
              </div>

              {editingDebt && (
                <div>
                  <label htmlFor="debtPaid" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    To‘langan summa (so‘m)
                  </label>
                  <input
                    id="debtPaid"
                    type="text"
                    inputMode="numeric"
                    value={paidText}
                    onChange={(e) => setPaidText(formatMoneyInput(e.target.value))}
                    className={FIELD_CLASS}
                  />
                </div>
              )}

              {!editingDebt && (
                <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 sm:col-span-3">
                  <input
                    type="checkbox"
                    checked={notifyTelegram}
                    onChange={(e) => setNotifyTelegram(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 text-primary"
                  />
                  Mijoz Telegramga ulangan bo‘lsa xabar yuborilsin
                </label>
              )}

              <div className="flex justify-end gap-2 sm:col-span-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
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
        {payingDebt && (
          <motion.section
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-zinc-300 bg-white p-5 shadow-sm dark:border-zinc-700 dark:bg-surfaceDark"
          >
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              To‘lov: {payingDebt.title}
            </h2>
            <p className="tabular-nums mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Qolgan qarz: {formatMoney(payingDebt.remainingAmount)}
            </p>
            <form onSubmit={handlePaymentSubmit} className="mt-3 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="payAmount" className="sr-only">
                To‘lov summasi
              </label>
              <input
                id="payAmount"
                type="text"
                inputMode="numeric"
                required
                value={paymentText}
                onChange={(e) => setPaymentText(formatMoneyInput(e.target.value))}
                placeholder="To‘lov summasi"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white sm:max-w-xs"
              />
              <div className="flex flex-wrap gap-2">
                {[0.25, 0.5].map((ratio) => {
                  const part = Math.max(1, Math.round(payingDebt.remainingAmount * ratio));
                  return (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setPaymentText(formatMoneyInput(part))}
                      className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      {Math.round(ratio * 100)}% ({formatMoneyInput(part)})
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setPaymentText(formatMoneyInput(payingDebt.remainingAmount))}
                  className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-primaryDark hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                >
                  To‘liq yopish
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60 dark:bg-primary"
                >
                  Tasdiqlash
                </button>
                <button
                  type="button"
                  onClick={() => setPayingDebt(null)}
                  className="rounded-lg border border-zinc-200 px-3 py-2 text-sm hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
                >
                  Yopish
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-surfaceDark sm:p-5">
        <h2 className="text-base font-bold text-zinc-900 dark:text-white">Qarzlar ro‘yxati</h2>

        {loading && debts.length > 0 && (
          <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
          </div>
        )}

        {loading && debts.length === 0 ? (
          <div className="mt-4 space-y-2.5">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="shimmer-box h-20 rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900"
              />
            ))}
          </div>
        ) : debts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-zinc-200 py-10 text-center dark:border-zinc-800">
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">
              Hozircha qarz yozuvlari yo‘q
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Yuqoridagi «+ Qarz yozish» tugmasi orqali qarz summasini kiriting.
            </p>
          </div>
        ) : (
          <div
            className={`mt-4 space-y-2.5 transition-opacity ${
              loading ? 'opacity-60' : 'opacity-100'
            }`}
          >
            <AnimatePresence initial={false}>
              {debts.map((debt, index) => {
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
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-zinc-900 dark:text-white">{debt.title}</h3>
                          <StatusBadge status={debt.status} isOverdue={debt.isOverdue} />
                        </div>
                        <p className="tabular-nums mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                          Jami: {formatMoney(debt.amount)}, to‘langan: {formatMoney(debt.paidAmount)},
                          muddat: {formatDate(debt.dueDate)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                        <span className="tabular-nums mr-2 text-sm font-bold text-zinc-900 dark:text-white">
                          Qoldiq: <AnimatedNumber value={debt.remainingAmount} />
                        </span>
                        {debt.status !== 'paid' && (
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            onClick={() => {
                              setFormOpen(false);
                              setPayingDebt(debt);
                              setPaymentText(formatMoneyInput(debt.remainingAmount));
                            }}
                            className="rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-primaryDark dark:bg-primary"
                          >
                            To‘lov
                          </motion.button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditDebt(debt)}
                          className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                        >
                          Tahrir
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDebtId(debt.id)}
                          className="rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-zinc-900 dark:text-red-400"
                        >
                          O‘chirish
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                          className="h-full rounded-full bg-primary"
                        />
                      </div>
                      <span className="tabular-nums text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                        {percent}%
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(confirmDebtId)}
        title="Nasiya yozuvini o‘chirish"
        message="Ushbu nasiya yozuvi butunlay o‘chirilsinmi?"
        onConfirm={confirmDeleteDebt}
        onCancel={() => setConfirmDebtId(null)}
      />
    </motion.div>
  );
}
