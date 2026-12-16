'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function GlobalError({ error, reset }) {
  return (
    <main className="relative flex min-h-screen flex-1 items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
      <div
        aria-hidden="true"
        className="bg-ledger-grid mask-fade-edges pointer-events-none absolute inset-0"
      />
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-lg dark:border-zinc-800 dark:bg-surfaceDark"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-700 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
          Xatolik yuz berdi
        </span>
        <h1 className="mt-4 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Sahifani yuklashda muammo chiqdi
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {error?.message || 'Server bilan bog‘lanishda vaqtinchalik uzilish yuz berdi.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-primaryDark dark:bg-primary"
          >
            Qayta urinish
          </button>
          <Link
            href="/"
            className="rounded-xl border border-zinc-200 px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Bosh sahifa
          </Link>
        </div>
      </motion.section>
    </main>
  );
}
