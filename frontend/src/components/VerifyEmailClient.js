'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../lib/api';
import { isValidEmail, onlyDigits } from '../lib/format';
import { getHomeRouteForRole, getRoleLabel } from '../lib/routes';
import AlertBanner from './AlertBanner';
import OtpCodeInput from './OtpCodeInput';

export default function VerifyEmailClient({ email = '', code = '' }) {
  const initialDigits = onlyDigits(code).slice(0, 6);
  const [targetEmail, setTargetEmail] = useState(email);
  const [manualCode, setManualCode] = useState(initialDigits);
  const [status, setStatus] = useState(email && initialDigits.length === 6 ? 'verifying' : 'manual');
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const autoStartedRef = useRef(false);

  async function completeVerification(verifyEmail, verifyCode) {
    const data = await apiRequest('/auth/verify-register', {
      method: 'POST',
      body: { email: verifyEmail.trim(), code: verifyCode },
    });

    const sessionRes = await fetch('/api/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: data.token }),
    });

    if (!sessionRes.ok) {
      throw new Error('Sessiya saqlashda xatolik yuz berdi');
    }

    setVerifiedUser(data.user || null);
    setStatus('done');
    setTimeout(() => {
      window.location.assign(getHomeRouteForRole(data.user?.role));
    }, 550);
  }

  useEffect(() => {
    if (autoStartedRef.current || !email || initialDigits.length !== 6) {
      return;
    }
    autoStartedRef.current = true;

    let active = true;
    completeVerification(email, initialDigits).catch((err) => {
      if (!active) return;
      setError(err.message || 'Havola eskirgan yoki kod noto‘g‘ri');
      setManualCode('');
      setStatus('manual');
    });

    return () => {
      active = false;
    };
  }, [email, initialDigits]);

  async function handleManualVerify(submittedCode = manualCode) {
    if (submitting || status === 'done') return;
    setError('');

    if (!isValidEmail(targetEmail)) {
      setError('Ro‘yxatdan o‘tgan email manzilingizni kiriting');
      return;
    }

    const cleanCode = onlyDigits(submittedCode);
    if (cleanCode.length !== 6) {
      setError('6 xonali tasdiqlash kodini kiriting');
      return;
    }

    setSubmitting(true);
    try {
      await completeVerification(targetEmail, cleanCode);
    } catch (err) {
      setError(err.message || 'Kod noto‘g‘ri yoki muddati tugagan');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-surfaceDark"
    >
      <div className="h-1 w-full bg-zinc-100 dark:bg-zinc-900">
        <motion.div
          animate={{ width: status === 'done' ? '100%' : status === 'verifying' ? '80%' : '50%' }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          className="h-full bg-primary"
        />
      </div>

      <div className="p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {status === 'verifying' && (
            <motion.div
              key="verifying"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 py-8 text-center"
            >
              <span className="h-10 w-10 animate-spin rounded-full border-2 border-zinc-200 border-t-primary dark:border-zinc-800" />
              <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
                Email tasdiqlanmoqda
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">{email}</span> uchun
                kod tekshirilmoqda...
              </p>
            </motion.div>
          )}

          {status === 'done' && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="flex flex-col items-center gap-3 py-6 text-center"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-primary dark:bg-emerald-950/60">
                <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <motion.path
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </span>
              <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
                Email tasdiqlandi!
              </h1>
              {verifiedUser && (
                <p className="text-sm text-zinc-600 dark:text-zinc-300">
                  {verifiedUser.name} ({getRoleLabel(verifiedUser.role)}) · Kabinetga
                  yo‘naltirilmoqda...
                </p>
              )}
              <Link
                href={getHomeRouteForRole(verifiedUser?.role)}
                className="mt-2 inline-flex rounded-xl bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-primaryDark dark:bg-primary"
              >
                Kabinetga o‘tish →
              </Link>
            </motion.div>
          )}

          {status === 'manual' && (
            <motion.form
              key="manual"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              onSubmit={(e) => {
                e.preventDefault();
                handleManualVerify();
              }}
              className="space-y-5"
            >
              <div className="text-center">
                <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
                  Emailni kod orqali tasdiqlash
                </h1>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Emailingizga borgan 6 xonali tasdiqlash kodini kiriting.
                </p>
              </div>

              <AlertBanner type="error" message={error} onClose={() => setError('')} />

              <div>
                <label
                  htmlFor="verifyEmailInput"
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Email manzil
                </label>
                <input
                  id="verifyEmailInput"
                  type="email"
                  required
                  value={targetEmail}
                  onChange={(e) => {
                    setTargetEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="ali@gmail.com"
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                />
              </div>

              <div className="space-y-2.5">
                <p className="text-center text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  6 xonali kod
                </p>
                <OtpCodeInput
                  value={manualCode}
                  onChange={(next) => {
                    setManualCode(next);
                    if (error) setError('');
                  }}
                  onComplete={(completeCode) => handleManualVerify(completeCode)}
                  disabled={submitting}
                  hasError={Boolean(error)}
                  autoFocus={Boolean(email)}
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={submitting || onlyDigits(manualCode).length !== 6}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-50 dark:bg-primary"
              >
                {submitting && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                )}
                <span>{submitting ? 'Tekshirilmoqda...' : 'Tasdiqlash'}</span>
              </motion.button>

              <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
                Yangi kod olish uchun{' '}
                <Link href="/register" className="font-semibold text-primary hover:underline">
                  ro‘yxatdan o‘tish sahifasiga qayting
                </Link>
              </p>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
