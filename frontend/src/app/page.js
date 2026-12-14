import Link from 'next/link';
import Navbar from '../components/Navbar';
import { getHomeRouteForRole } from '../lib/routes';
import { getSessionToken, tryGetCurrentUser } from '../lib/serverApi';

const FEATURES = [
  {
    title: 'Sotuvchi uchun daftar',
    description: 'Mijozlar ro‘yxati, tez qidiruv, holat filtri va qulay to‘lov qaydnomasi.',
  },
  {
    title: 'Mijoz uchun shaxsiy kabinet',
    description: 'Xaridor ham ro‘yxatdan o‘tib, do‘konlardagi barcha qarzlari va to‘lovlarini ko‘radi.',
  },
  {
    title: 'Telegram eslatmalar',
    description: 'Qarzdorga bir tugma bilan Telegram bot orqali tayyor eslatma yuboriladi.',
  },
  {
    title: 'Tez va shaffof hisob',
    description: 'Qolgan qarz, to‘langan foiz va muddati o‘tgan yozuvlar avtomatik hisoblanadi.',
  },
];

export default async function HomePage() {
  const token = await getSessionToken();
  const user = await tryGetCurrentUser(token);
  const cabinetHref = user ? getHomeRouteForRole(user.role) : '/register';

  return (
    <>
      <Navbar user={user} />

      <main className="hero-glow flex-1">
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="fade-up">
                <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3.5 py-1 text-xs font-semibold text-primaryDark dark:border-green-900 dark:bg-green-950/60 dark:text-green-400">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                  Sotuvchi va mijozlar uchun yagona qarz daftari
                </span>
              </div>

              <h1 className="fade-up stagger-1 mt-5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                Nasiya <span className="text-primary">Daftar</span>
              </h1>
              <p className="fade-up stagger-2 mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Do‘konchilar qarz va to‘lovlarni telefonda tez yuritadi, mijozlar esa o‘z
                kabinetida va Telegram botda qarz holatini aniq ko‘rib turadi.
              </p>

              <div className="fade-up stagger-3 mt-7 flex flex-wrap gap-3">
                {user ? (
                  <Link
                    href={cabinetHref}
                    className="btn-shine group inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md shadow-green-600/25 hover:bg-primaryDark"
                  >
                    <span>Kabinetga kirish</span>
                    <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                      →
                    </span>
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register?role=user"
                      className="btn-shine group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-md shadow-green-600/25 hover:bg-primaryDark"
                    >
                      <span>Sotuvchi bo‘lib boshlash</span>
                      <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                        →
                      </span>
                    </Link>
                    <Link
                      href="/register?role=customer"
                      className="rounded-xl border border-green-300 bg-green-50/70 px-5 py-3 text-sm font-semibold text-primaryDark hover:bg-green-100/80 dark:border-green-900 dark:bg-green-950/40 dark:text-green-400 dark:hover:bg-green-950/70"
                    >
                      Mijoz sifatida ro‘yxatdan o‘tish
                    </Link>
                    <Link
                      href="/login"
                      className="rounded-xl border border-slate-300 bg-surfaceLight px-5 py-3 text-sm font-semibold text-slate-800 hover:border-green-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-100 dark:hover:bg-slate-800"
                    >
                      Kirish
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="fade-up stagger-2 relative lg:col-span-5">
              <div className="card-hover rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-surfaceDark dark:shadow-none">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Namuna ko‘rinishi
                    </p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Baraka Market
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    Telegram ulangan
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Un 10kg, yog‘ 2L
                      </span>
                      <span className="rounded bg-emerald-100 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        75% to‘langan
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div className="h-full w-3/4 rounded-full bg-primary" />
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>To‘landi: 150 000 so‘m</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Qoldiq: 50 000 so‘m
                      </span>
                    </div>
                  </div>

                  <div className="float-slow flex items-center justify-between rounded-xl border border-green-200 bg-green-50/70 px-3.5 py-2.5 text-xs dark:border-green-900 dark:bg-green-950/40">
                    <span className="font-medium text-primaryDark dark:text-green-300">
                      Mijozga Telegram eslatma yuborildi ✓
                    </span>
                    <span className="font-semibold text-primary">Hozir</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {FEATURES.map((item, index) => (
              <article
                key={item.title}
                style={{ animationDelay: `${160 + index * 50}ms` }}
                className="fade-up card-hover rounded-2xl border border-slate-200 bg-surfaceLight p-5 shadow-sm hover:border-green-300 dark:border-slate-800 dark:bg-surfaceDark dark:hover:border-green-800"
              >
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-green-50 text-sm font-bold text-primary dark:bg-green-950 dark:text-green-400">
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
