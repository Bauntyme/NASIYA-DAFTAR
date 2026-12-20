'use client';

import { AnimatePresence, motion, useScroll } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getHomeRouteForRole, getRoleLabel } from '../lib/routes';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ user = null }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { scrollY } = useScroll();

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setScrolled(latest > 12);
    });
  }, [scrollY]);

  const homeHref = user ? getHomeRouteForRole(user.role) : '/';
  const mainNavLabel = user?.role === 'customer' ? 'Mening qarzlarim' : 'Mijozlar';
  const mainNavHref = user?.role === 'customer' ? '/my-debts' : '/dashboard';
  const mainActive = pathname.startsWith(mainNavHref) || pathname.startsWith('/customers/');
  const adminActive = pathname.startsWith('/admin');
  const loginActive = pathname === '/login';
  const isHomePublic = !user && pathname === '/';

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/session', { method: 'DELETE' });
      window.location.assign('/login');
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-shadow duration-300 backdrop-blur-md ${
        scrolled
          ? 'border-zinc-200/90 bg-white/95 shadow-sm shadow-zinc-200/50 dark:border-zinc-800 dark:bg-surfaceDark/95 dark:shadow-black/30'
          : 'border-zinc-200/70 bg-white/85 dark:border-zinc-800/70 dark:bg-surfaceDark/85'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href={homeHref} className="group flex items-center gap-2.5">
          <motion.img
            whileHover={{ rotate: -8, scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 380, damping: 18 }}
            src="/logo.svg"
            alt="Nasiya Daftar logotipi"
            width={30}
            height={30}
            className="h-7 w-7 rounded-lg"
          />
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              Nasiya <span className="text-primary">Daftar</span>
            </span>
            {user?.role === 'user' && user.shopName && (
              <span className="hidden text-xs font-medium text-zinc-400 dark:text-zinc-500 sm:inline">
                / {user.shopName}
              </span>
            )}
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle />
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {menuOpen ? 'Yopish' : 'Menyu'}
          </motion.button>
        </div>

        <nav className="hidden items-center gap-4 sm:flex" aria-label="Asosiy navigatsiya">
          {user ? (
            <>
              <Link
                href={mainNavHref}
                className={`relative py-4 text-sm font-medium transition-colors ${
                  mainActive
                    ? 'font-semibold text-zinc-900 dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {mainNavLabel}
                {mainActive && (
                  <motion.span
                    layoutId="navUnderline"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                  />
                )}
              </Link>
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  className={`relative py-4 text-sm font-medium transition-colors ${
                    adminActive
                      ? 'font-semibold text-zinc-900 dark:text-white'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  Admin panel
                  {adminActive && (
                    <motion.span
                      layoutId="navUnderline"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                    />
                  )}
                </Link>
              )}

              <div className="ml-2 flex items-center gap-2.5 border-l border-zinc-200 pl-4 dark:border-zinc-800">
                <ThemeToggle />
                <span className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>
                    {user.name} · {getRoleLabel(user.role)}
                  </span>
                </span>
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {loggingOut ? 'Chiqilmoqda...' : 'Chiqish'}
                </motion.button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              {isHomePublic && (
                <div className="hidden items-center gap-5 border-r border-zinc-200 pr-5 text-xs font-semibold text-zinc-500 dark:border-zinc-800 dark:text-zinc-400 md:flex">
                  <a href="#muammo-yechim" className="hover:text-zinc-900 dark:hover:text-white">
                    Sinab ko‘rish
                  </a>
                  <a href="#scroll-story" className="hover:text-zinc-900 dark:hover:text-white">
                    Qo‘llanma
                  </a>
                  <a href="#telegram-bot" className="hover:text-zinc-900 dark:hover:text-white">
                    Telegram bot
                  </a>
                  <a href="#savollar" className="hover:text-zinc-900 dark:hover:text-white">
                    Savollar
                  </a>
                </div>
              )}
              <ThemeToggle />
              <Link
                href="/login"
                className={`relative py-4 text-sm font-medium transition-colors ${
                  loginActive
                    ? 'font-semibold text-zinc-900 dark:text-white'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white'
                }`}
              >
                Kirish
                {loginActive && (
                  <motion.span
                    layoutId="navPublicUnderline"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                  />
                )}
              </Link>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.95 }}>
                <Link
                  href="/register"
                  className="inline-block rounded-lg bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-primaryDark dark:bg-primary dark:hover:bg-primaryDark"
                >
                  Ro‘yxatdan o‘tish
                </Link>
              </motion.div>
            </div>
          )}
        </nav>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="flex flex-col gap-2 overflow-hidden border-t border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-surfaceDark sm:hidden"
            aria-label="Mobil navigatsiya"
          >
            {user ? (
              <>
                <div className="pb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {user.name} ({getRoleLabel(user.role)}
                  {user.shopName ? ` • ${user.shopName}` : ''})
                </div>
                <Link
                  href={mainNavHref}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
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
                  className="rounded-lg border border-zinc-200 px-3 py-2 text-left text-sm font-medium dark:border-zinc-800"
                >
                  {loggingOut ? 'Chiqilmoqda...' : 'Chiqish'}
                </button>
              </>
            ) : (
              <>
                {isHomePublic && (
                  <div className="mb-1 flex flex-col gap-1 border-b border-zinc-100 pb-2 dark:border-zinc-800">
                    <a
                      href="#scroll-story"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400"
                    >
                      Qanday ishlaydi
                    </a>
                    <a
                      href="#telegram-bot"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400"
                    >
                      Telegram bot
                    </a>
                    <a
                      href="#savollar"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400"
                    >
                      Savollar
                    </a>
                  </div>
                )}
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
                  className="rounded-lg bg-forest px-3 py-2 text-center text-sm font-semibold text-white dark:bg-primary"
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
