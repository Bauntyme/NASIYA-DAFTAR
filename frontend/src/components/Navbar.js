'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ user = null }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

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
    <header className="border-b border-slate-200 bg-surfaceLight dark:border-slate-800 dark:bg-surfaceDark">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href={user ? '/dashboard' : '/'} className="flex items-center gap-2.5">
          <img
            src="/logo.svg"
            alt="Nasiya Daftar logotipi"
            width={32}
            height={32}
            className="h-8 w-8 rounded-md"
          />
          <div>
            <span className="block text-base font-bold leading-tight text-slate-900 dark:text-white">
              Nasiya Daftar
            </span>
            {user?.shopName && (
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                {user.shopName}
              </span>
            )}
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            {menuOpen ? 'Yopish' : 'Menyu'}
          </button>
        </div>

        <nav className="hidden items-center gap-3 sm:flex" aria-label="Asosiy navigatsiya">
          <ThemeToggle />
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Mijozlar
              </Link>
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  className="rounded-md px-3 py-1.5 text-sm font-medium text-primary hover:bg-green-50 dark:text-green-400 dark:hover:bg-slate-800"
                >
                  Admin panel
                </Link>
              )}
              <span className="text-sm text-slate-500 dark:text-slate-400">{user.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {loggingOut ? 'Chiqilmoqda...' : 'Chiqish'}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Kirish
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primaryDark"
              >
                Ro‘yxatdan o‘tish
              </Link>
            </>
          )}
        </nav>
      </div>

      {menuOpen && (
        <nav
          className="fade-up flex flex-col gap-2 border-t border-slate-200 bg-surfaceLight px-4 py-3 dark:border-slate-800 dark:bg-surfaceDark sm:hidden"
          aria-label="Mobil navigatsiya"
        >
          {user ? (
            <>
              <div className="pb-1 text-xs text-slate-500 dark:text-slate-400">
                {user.name} ({user.shopName})
              </div>
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Mijozlar
              </Link>
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-primary dark:text-green-400"
                >
                  Admin panel
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-md border border-slate-300 px-3 py-2 text-left text-sm font-medium dark:border-slate-700"
              >
                {loggingOut ? 'Chiqilmoqda...' : 'Chiqish'}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium"
              >
                Kirish
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="rounded-md bg-primary px-3 py-2 text-center text-sm font-medium text-white"
              >
                Ro‘yxatdan o‘tish
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
