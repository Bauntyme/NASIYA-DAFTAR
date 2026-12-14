import Link from 'next/link';
import Navbar from '../components/Navbar';
import { getSessionToken } from '../lib/serverApi';

const FEATURES = [
  {
    title: 'Mijozlar ro‘yxati',
    description: 'Ism yoki telefon bo‘yicha tez qidiruv, holat filtri va qulay sahifalash.',
  },
  {
    title: 'Qarz va to‘lov hisobi',
    description: 'Har bir nasiya yozuvi, qisman to‘lov va qolgan summa avtomatik hisoblanadi.',
  },
  {
    title: 'Telegram eslatmalar',
    description: 'Qarzdorga bir tugma bilan Telegram bot orqali tayyor eslatma yuboriladi.',
  },
  {
    title: 'Admin nazorati',
    description: 'Barcha do‘konlar statistikasi, akkauntlarni faollashtirish va boshqarish.',
  },
];

export default async function HomePage() {
  const token = await getSessionToken();

  return (
    <>
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="fade-up">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-primaryDark dark:border-green-900 dark:bg-green-950/60 dark:text-green-400">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Do‘konlar uchun zamonaviy qarz daftari
            </span>
          </div>

          <h1 className="fade-up stagger-1 mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Nasiya <span className="text-primary">Daftar</span>
          </h1>
          <p className="fade-up stagger-2 mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Do‘koningizda mijozlarga berilgan qarzlar va to‘lovlarni telefonda yuritish uchun oddiy
            daftar. Mijozga eslatma kerak bo‘lsa Telegram bot orqali xabar yuboriladi.
          </p>

          <div className="fade-up stagger-3 mt-7 flex flex-wrap gap-3">
            <Link
              href={token ? '/dashboard' : '/register'}
              className="group inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-green-600/25 hover:bg-primaryDark"
            >
              <span>{token ? 'Kabinetga kirish' : 'Boshlash'}</span>
              <span className="transition-transform duration-150 group-hover:translate-x-0.5">→</span>
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 bg-surfaceLight px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-green-300 hover:bg-green-50/60 dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-100 dark:hover:bg-slate-800"
            >
              Kirish
            </Link>
          </div>

          <div className="mt-10 grid gap-3.5 sm:grid-cols-2">
            {FEATURES.map((item, index) => (
              <article
                key={item.title}
                style={{ animationDelay: `${140 + index * 45}ms` }}
                className="fade-up card-hover rounded-xl border border-slate-200 bg-surfaceLight p-5 shadow-sm hover:border-green-300 dark:border-slate-800 dark:bg-surfaceDark dark:hover:border-green-800"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-green-50 text-sm font-bold text-primary dark:bg-green-950 dark:text-green-400">
                    ✓
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
