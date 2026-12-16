'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const QUICK_ROUTES = [
  {
    href: '/',
    title: 'Bosh sahifa',
    desc: 'Loyiha imkoniyatlari va yo‘riqnoma',
    tag: '/',
  },
  {
    href: '/dashboard',
    title: 'Sotuvchi kabineti',
    desc: 'Mijozlar va nasiya daftari',
    tag: '/dashboard',
  },
  {
    href: '/my-debts',
    title: 'Mijoz kabineti',
    desc: 'Qarz va to‘lovlar tarixi',
    tag: '/my-debts',
  },
  {
    href: '/login',
    title: 'Tizimga kirish',
    desc: 'Email yoki telefon orqali kirish',
    tag: '/login',
  },
];

export default function NotFoundShowcase() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12 sm:px-6 sm:py-20">
      <div
        aria-hidden="true"
        className="bg-ledger-grid mask-fade-edges pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[15%] top-12 h-72 w-72 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-[12%] h-64 w-64 rounded-full bg-emerald-300/20 blur-3xl dark:bg-emerald-950/35"
      />

      <div className="relative mx-auto w-full max-w-3xl">
        {/* Orqadagi qiyalatilgan daftar varag'i effekti */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2.5 z-0 rotate-[-1.5deg] rounded-3xl border border-emerald-200/70 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/15"
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32 }}
          className="relative z-10 overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xl shadow-zinc-200/50 dark:border-zinc-800 dark:bg-surfaceDark dark:shadow-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 bg-canvasLight px-6 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                Daftar sahifasi #404
              </span>
            </div>
            {pathname && (
              <span className="max-w-full truncate rounded-md border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                Manzil: {pathname}
              </span>
            )}
          </div>

          <div className="p-6 sm:p-10">
            <div className="flex flex-col items-center text-center">
              {/* Katta interaktiv 404 raqami */}
              <div className="flex items-center justify-center gap-3 sm:gap-4" aria-label="404">
                <span className="tabular-nums text-6xl font-black tracking-tighter text-zinc-900 dark:text-white sm:text-8xl">
                  4
                </span>
                <motion.div
                  whileHover={{ rotate: 8, scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                  className="flex h-16 w-14 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-primary/50 bg-emerald-50 shadow-sm dark:border-primary/60 dark:bg-emerald-950/60 sm:h-20 sm:w-16"
                  title="Daftar varag‘i topilmadi"
                >
                  <span className="h-1.5 w-7 rounded-full bg-primary/40" />
                  <span className="mt-1.5 font-mono text-2xl font-black text-primaryDark dark:text-emerald-300 sm:text-3xl">
                    0
                  </span>
                  <span className="mt-1.5 h-1.5 w-5 rounded-full bg-primary/30" />
                </motion.div>
                <span className="tabular-nums text-6xl font-black tracking-tighter text-zinc-900 dark:text-white sm:text-8xl">
                  4
                </span>
              </div>

              <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
                Bu sahifa daftarda topilmadi
              </h1>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                Havola noto‘g‘ri yozilgan yoki sahifa o‘chirilgan bo‘lishi mumkin. Quyidagi
                bo‘limlardan biriga tez o‘tishingiz mumkin.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primaryDark dark:bg-primary"
                  >
                    Bosh sahifaga qaytish
                  </Link>
                </motion.div>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => router.back()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  ← Orqaga qaytish
                </motion.button>
              </div>
            </div>

            <div className="mt-8 border-t border-zinc-100 pt-6 dark:border-zinc-800">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Tezkor o‘tish sahifalari
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {QUICK_ROUTES.map((route) => (
                  <motion.div key={route.href} whileHover={{ y: -2 }}>
                    <Link
                      href={route.href}
                      className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-canvasLight/80 p-3.5 transition-colors hover:border-primary/60 hover:bg-emerald-50/40 dark:border-zinc-800 dark:bg-canvasDark dark:hover:border-primary/50 dark:hover:bg-emerald-950/20"
                    >
                      <div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">
                          {route.title}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {route.desc}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-white px-2 py-1 font-mono text-[11px] font-semibold text-primaryDark shadow-sm dark:bg-surfaceDark dark:text-emerald-300">
                        {route.tag}
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
