import Link from 'next/link';
import Navbar from '../components/Navbar';
import { getSessionToken } from '../lib/serverApi';

export default async function HomePage() {
  const token = await getSessionToken();

  return (
    <>
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
          <h1 className="fade-up text-3xl font-bold text-slate-900 dark:text-white">
            Nasiya Daftar
          </h1>
          <p className="fade-up stagger-1 mt-3 max-w-xl text-base text-slate-600 dark:text-slate-300">
            Do‘koningizda mijozlarga berilgan qarzlar va to‘lovlarni telefonda yuritish uchun oddiy
            daftar. Mijozga eslatma kerak bo‘lsa Telegram bot orqali xabar yuboriladi.
          </p>

          <div className="fade-up stagger-2 mt-6 flex flex-wrap gap-3">
            <Link
              href={token ? '/dashboard' : '/register'}
              className="group inline-flex items-center gap-1.5 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primaryDark"
            >
              <span>{token ? 'Kabinetga kirish' : 'Boshlash'}</span>
              <span className="transition-transform duration-150 group-hover:translate-x-0.5">→</span>
            </Link>
            <Link
              href="/login"
              className="rounded-md border border-slate-300 bg-surfaceLight px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-100 dark:hover:bg-slate-800"
            >
              Kirish
            </Link>
          </div>

          <div className="fade-up stagger-3 card-hover mt-10 rounded-lg border border-slate-200 bg-surfaceLight p-5 hover:border-green-300 dark:border-slate-800 dark:bg-surfaceDark dark:hover:border-green-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Asosiy imkoniyatlar
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>Mijozlar ro‘yxati, ism va telefon bo‘yicha qidiruv, holat filtri</li>
              <li>Har bir mijoz uchun qarz qo‘shish, to‘lov kiritish va tahrirlash</li>
              <li>Telegram bot orqali qarzdorga eslatma yuborish</li>
              <li>Do‘konlar va foydalanuvchilarni boshqarish uchun admin panel</li>
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
