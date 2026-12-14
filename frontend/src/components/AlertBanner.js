'use client';

import { AnimatePresence, motion } from 'framer-motion';

export default function AlertBanner({ type = 'error', message, onClose }) {
  const isSuccess = type === 'success';
  const styles = isSuccess
    ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
    : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200';

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${styles}`}
        >
          <p>{message}</p>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 font-semibold underline hover:opacity-80"
            >
              Yopish
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
