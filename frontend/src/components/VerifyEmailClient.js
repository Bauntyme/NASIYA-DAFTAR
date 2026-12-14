'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { getHomeRouteForRole } from '../lib/routes';
import AlertBanner from './AlertBanner';

export default function VerifyEmailClient({ email = '', code = '' }) {
  const router = useRouter();
  const [status, setStatus] = useState('verifying');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function runVerification() {
      if (!email || !code) {
        if (active) {
          setStatus('error');
          setError('Tasdiqlash havolasi to‘liq emas');
        }
        return;
      }

      try {
        const data = await apiRequest('/auth/verify-register', {
          method: 'POST',
          body: { email, code },
        });

        await fetch('/api/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: data.token }),
        });

        if (active) {
          setStatus('done');
          router.replace(getHomeRouteForRole(data.user?.role));
          router.refresh();
        }
      } catch (err) {
        if (active) {
          setStatus('error');
          setError(err.message || 'Havola eskirgan yoki noto‘g‘ri');
        }
      }
    }

    runVerification();
    return () => {
      active = false;
    };
  }, [email, code, router]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-surfaceLight p-6 text-center shadow-lg shadow-slate-200/50 dark:border-slate-800 dark:bg-surfaceDark dark:shadow-none sm:p-8"
    >
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">Emailni tasdiqlash</h1>
      <AnimatePresence mode="wait">
        {status === 'verifying' && (
          <motion.div
            key="verifying"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex flex-col items-center gap-3"
          >
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-primary" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Kodingiz tekshirilmoqda, biroz kuting...
            </p>
          </motion.div>
        )}
        {status === 'done' && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="mt-4 flex flex-col items-center gap-2"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-primary dark:bg-green-950">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </span>
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              Email tasdiqlandi! Kabinetga yo‘naltirilmoqda...
            </p>
          </motion.div>
        )}
        {status === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 space-y-4"
          >
            <AlertBanner type="error" message={error} />
            <Link
              href="/register"
              className="btn-shine inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primaryDark"
            >
              Ro‘yxatdan o‘tishga qaytish
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
