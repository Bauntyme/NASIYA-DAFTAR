'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { getHomeRouteForRole, getRoleLabel } from '../lib/routes';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ user = null }) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const homeHref = user ? getHomeRouteForRole(user.role) : '/';
  const mainNavLabel = user?.role === 'customer' ? 'Mening qarzlarim' : 'Mijozlar';
  const mainNavHref = user?.role === 'customer' ? '/my-debts' : '/dashboard';
  const mainActive = pathname.startsWith(mainNavHref) || pathname.startsWith('/customers/');
  const adminActive = pathname.startsWith('/admin');
  const loginActive = pathname === '/login';

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/session', { method: 'DELETE' });
      router.push('/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-surfaceDark/95">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href={homeHref} className="group flex items-center gap-2.5">
          <motion.img
            whileHover={{ rotate: -6, scale: 1.08 }}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            src="/logo.svg"
            alt="Nasiya Daftar logotipi"
            width={34}
            height={34}
            className="h-8 w-8 rounded-lg shadow-sm"
          />
          <div>
            <span className="block text-base font-bold leading-tight text-slate-900 dark:text-white">
              Nasiya <span className="text-primary">Daftar</span>
            </span>
            {user?.role === 'user' && user.shopName && (
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                {user.shopName}
              </span>
            )}
            {user?.role === 'customer' && (
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                Mijoz kabineti
              </span>
            )}
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle />
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {menuOpen ? 'Yopish' : 'Menyu'}
          </motion.button>
        </div>

        <nav className="hidden items-center gap-2 sm:flex" aria-label="Asosiy navigatsiya">
          <ThemeToggle />
          {user ? (
            <>
              <Link
                href={mainNavHref}
                className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  mainActive
                    ? 'font-semibold text-primaryDark dark:text-green-400'
                    : 'text-slate-700 hover:bg-green-50 hover:text-primary dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {mainActive && (
                  <motion.span
                    layoutId="navActiveTab"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-green-50 dark:bg-green-950/60"
                  />
                )}
                <span className="relative z-10">{mainNavLabel}</span>
              </Link>
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    adminActive
                      ? 'font-semibold text-primaryDark dark:text-green-400'
                      : 'text-primary hover:bg-green-50 dark:text-green-400 dark:hover:bg-slate-800'
                  }`}
                >
                  {adminActive && (
                    <motion.span
                      layoutId="navActiveTab"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-green-50 dark:bg-green-950/60"
                    />
                  )}
                  <span className="relative z-10">Admin panel</span>
                </Link>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-primaryDark dark:border-green-900 dark:bg-green-950/60 dark:text-green-400">
                <span>{user.name}</span>
                <span className="text-green-600/70 dark:text-green-500/70">/</span>
                <span>{getRoleLabel(user.role)}</span>
              </span>
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {loggingOut ? 'Chiqilmoqda...' : 'Chiqish'}
              </motion.button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  loginActive
                    ? 'font-semibold text-primaryDark dark:text-green-400'
                    : 'text-slate-700 hover:bg-green-50 hover:text-primary dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {loginActive && (
                  <motion.span
                    layoutId="navPublicTab"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-green-50 dark:bg-green-950/60"
                  />
                )}
                <span className="relative z-10">Kirish</span>
              </Link>
              <Link
                href="/register"
                className="btn-shine rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-green-600/20 hover:bg-primaryDark"
              >
                Ro‘yxatdan o‘tish
              </Link>
            </>
          )}
        </nav>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-2 overflow-hidden border-t border-slate-200 bg-surfaceLight px-4 py-3 dark:border-slate-800 dark:bg-surfaceDark sm:hidden"
            aria-label="Mobil navigatsiya"
          >
            {user ? (
              <>
                <div className="pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {user.name} ({getRoleLabel(user.role)}
                  {user.shopName ? ` • ${user.shopName}` : ''})
                </div>
                <Link
                  href={mainNavHref}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-green-50 dark:hover:bg-slate-800"
                >
                  {mainNavLabel}
                </Link>
                {user.role === 'admin' && (
                  <Link
                    href="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-primary dark:text-green-400"
                  >
                    Admin panel
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-left text-sm font-medium dark:border-slate-700"
                >
                  {loggingOut ? 'Chiqilmoqda...' : 'Chiqish'}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium"
                >
                  Kirish
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg bg-primary px-3 py-2 text-center text-sm font-semibold text-white"
                >
                  Ro‘yxatdan o‘tish
                </Link>
              </>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
