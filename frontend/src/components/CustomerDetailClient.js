'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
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
import StatusBadge from './StatusBadge';

const FIELD_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-green-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white';

// Yangi qarz yoki to‘lovdan keyin mijoz statistikasini darhol qayta hisoblaydi (qo‘shimcha server so‘rovisiz)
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
        <Link href="/dashboard" className="text-sm font-semibold text-primary hover:underline dark:text-green-400">
          ← Mijozlar ro‘yxatiga qaytish
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link href="/dashboard" className="text-xs font-semibold text-primary hover:underline dark:text-green-400">
            ← Barcha mijozlar
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{customer.fullName}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {customer.phone} {customer.note ? `• ${customer.note}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleSendReminder}
            disabled={reminding || customer.stats.remainingAmount === 0}
            className="rounded-lg border border-primary bg-surfaceLight px-4 py-2 text-sm font-semibold text-primary shadow-sm hover:bg-green-50 disabled:opacity-50 dark:bg-surfaceDark dark:text-green-400 dark:hover:bg-slate-800"
          >
            {reminding ? 'Yuborilmoqda...' : 'Telegramdan eslatish'}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={openCreateDebt}
            className="btn-shine rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-md shadow-green-600/20 hover:bg-primaryDark"
          >
            + Qarz yozish
          </motion.button>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Qolgan umumiy qarz</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            <AnimatedNumber value={customer.stats.remainingAmount} />
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.05 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-slate-200 border-t-2 border-t-primary bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:border-t-primary dark:bg-surfaceDark"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Jami to‘langan</p>
            <span className="text-xs font-bold text-primary dark:text-green-400">
              {customer.stats.totalAmount > 0
                ? `${Math.round((customer.stats.paidAmount / customer.stats.totalAmount) * 100)}%`
                : '0%'}
            </span>
          </div>
          <p className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
            <AnimatedNumber value={customer.stats.paidAmount} />
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${
                  customer.stats.totalAmount > 0
                    ? Math.round((customer.stats.paidAmount / customer.stats.totalAmount) * 100)
                    : 0
                }%`,
              }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full bg-primary"
            />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.1 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">Mijoz Telegrami</p>
            <button
              type="button"
              onClick={reloadCustomer}
              className="text-xs font-medium text-primary hover:underline dark:text-green-400"
            >
              Yangilash
            </button>
          </div>
          <p
            className={`mt-1 text-sm font-semibold ${
              customer.telegramConnected
                ? 'inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {customer.telegramConnected && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
            {customer.telegramConnected ? 'Ulangan' : 'Hali ulanmagan'}
          </p>
          {!customer.telegramConnected && (
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {customer.telegramLinkUrl ? (
                <>
                  <a
                    href={customer.telegramLinkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-primary underline dark:text-green-400"
                  >
                    Ulanish havolasi
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="rounded border border-slate-300 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                  >
                    {copiedLink ? 'Nusxalandi ✓' : 'Nusxalash'}
                  </button>
                </>
              ) : (
                <span>Kod: /start {customer.telegramLinkCode}</span>
              )}
            </div>
          )}
        </motion.div>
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
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {editingDebt ? 'Qarzni tahrirlash' : 'Yangi qarz yozish'}
          </h2>
          <form onSubmit={handleSaveDebt} className="mt-4 grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="debtAmount" className="block text-sm font-medium">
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
            </div>

            <div>
              <label htmlFor="debtTitle" className="block text-sm font-medium">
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
              <label htmlFor="debtDue" className="block text-sm font-medium">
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
            </div>

            {editingDebt && (
              <div>
                <label htmlFor="debtPaid" className="block text-sm font-medium">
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
              <label className="flex items-center gap-2 text-sm sm:col-span-3">
                <input
                  type="checkbox"
                  checked={notifyTelegram}
                  onChange={(e) => setNotifyTelegram(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-primary"
                />
                Mijoz Telegramga ulangan bo‘lsa xabar yuborilsin
              </label>
            )}

            <div className="flex justify-end gap-2 sm:col-span-3">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-green-600/20 hover:bg-primaryDark disabled:opacity-60"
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
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl border border-green-300 bg-surfaceLight p-5 shadow-sm dark:border-green-800 dark:bg-surfaceDark"
          >
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            To‘lov: {payingDebt.title}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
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
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-green-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:max-w-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPaymentText(formatMoneyInput(payingDebt.remainingAmount))}
                className="rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-xs font-semibold text-primaryDark hover:bg-green-100 dark:border-green-900 dark:bg-green-950 dark:text-green-400"
              >
                To‘liq yopish
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-green-600/20 hover:bg-primaryDark disabled:opacity-60"
              >
                Tasdiqlash
              </button>
              <button
                type="button"
                onClick={() => setPayingDebt(null)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Yopish
              </button>
            </div>
          </form>
          </motion.section>
        )}
      </AnimatePresence>

      <section className="rounded-xl border border-slate-200 bg-surfaceLight p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark sm:p-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Qarzlar ro‘yxati</h2>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">Yuklanmoqda...</div>
        ) : debts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-slate-800">
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              Hozircha qarz yozuvlari yo‘q
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Yuqoridagi «+ Qarz yozish» tugmasi orqali qarz summasini kiriting.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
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
                    transition={{ duration: 0.2, delay: Math.min(index, 5) * 0.03 }}
                    whileHover={{ y: -2 }}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900 dark:text-white">{debt.title}</h3>
                        <StatusBadge status={debt.status} isOverdue={debt.isOverdue} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Jami: {formatMoney(debt.amount)}, to‘langan: {formatMoney(debt.paidAmount)},
                        muddat: {formatDate(debt.dueDate)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                      <span className="mr-2 text-sm font-bold text-slate-900 dark:text-white">
                        Qoldiq: <AnimatedNumber value={debt.remainingAmount} />
                      </span>
                      {debt.status !== 'paid' && (
                        <button
                          type="button"
                          onClick={() => {
                            setFormOpen(false);
                            setPayingDebt(debt);
                            setPaymentText(formatMoneyInput(debt.remainingAmount));
                          }}
                          className="btn-shine rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-green-600/20 hover:bg-primaryDark"
                        >
                          To‘lov
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditDebt(debt)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        Tahrir
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDebtId(debt.id)}
                        className="rounded-lg border border-red-300 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:bg-slate-800 dark:text-red-400"
                      >
                        O‘chirish
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 0.4 }}
                        className="h-full rounded-full bg-primary"
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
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
