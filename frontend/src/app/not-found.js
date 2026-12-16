import Link from 'next/link';
import Navbar from '../components/Navbar';

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <section className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-surfaceDark">
          <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-primaryDark dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300">
            404
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Sahifa topilmadi
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Siz izlayotgan sahifa ko‘chirilgan yoki mavjud emas. Bosh sahifaga qaytishingiz mumkin.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="rounded-xl bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-primaryDark dark:bg-primary"
            >
              Bosh sahifaga qaytish
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-zinc-200 px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Kirish
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
