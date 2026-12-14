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

const STEPS = [
  {
    num: '1',
    title: 'Ro‘yxatdan o‘ting',
    text: 'Sotuvchi yoki Mijoz sifatida 1 daqiqada email kodi bilan kiring.',
  },
  {
    num: '2',
    title: 'Qarz va to‘lov yozing',
    text: 'Mijoz qo‘shing, qarz summasi va qaytarish sanasini belgilang.',
  },
  {
    num: '3',
    title: 'Telegramdan eslating',
    text: 'Qarzdorga bot orqali tayyor xabar yuboring, mijoz ham o‘z kabinetida ko‘radi.',
  },
];

export default async function HomePage() {
  const token = await getSessionToken();
  const user = await tryGetCurrentUser(token);
  const cabinetHref = user ? getHomeRouteForRole(user.role) : '/register';

  return (
    <>
      <Navbar user={user} />

      <main className="hero-glow hero-dots flex-1">
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="slide-in-left lg:col-span-7">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50/90 px-3.5 py-1 text-xs font-semibold text-primaryDark shadow-sm dark:border-green-900 dark:bg-green-950/60 dark:text-green-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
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
                    <span className="transition-transform duration-150 group-hover:translate-x-1">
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
                      <span className="transition-transform duration-150 group-hover:translate-x-1">
                        →
                      </span>
                    </Link>
                    <Link
                      href="/register?role=customer"
                      className="rounded-xl border border-green-300 bg-green-50/80 px-5 py-3 text-sm font-semibold text-primaryDark shadow-sm hover:-translate-y-0.5 hover:bg-green-100/80 dark:border-green-900 dark:bg-green-950/40 dark:text-green-400 dark:hover:bg-green-950/70"
                    >
                      Mijoz sifatida ro‘yxatdan o‘tish
                    </Link>
                    <Link
                      href="/login"
                      className="rounded-xl border border-slate-300 bg-surfaceLight px-5 py-3 text-sm font-semibold text-slate-800 hover:-translate-y-0.5 hover:border-green-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-100 dark:hover:bg-slate-800"
                    >
                      Kirish
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="slide-in-right relative lg:col-span-5">
              <div className="float-slow card-hover rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-green-900/5 dark:border-slate-800 dark:bg-surfaceDark dark:shadow-none">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Jonli ko‘rinish
                    </p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Baraka Market
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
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
                      <div className="bar-grow h-full w-3/4 rounded-full bg-primary" />
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>To‘landi: 150 000 so‘m</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Qoldiq: 50 000 so‘m
                      </span>
                    </div>
                  </div>

                  <div className="float-alt flex items-center justify-between rounded-xl border border-green-200 bg-green-50/80 px-3.5 py-2.5 text-xs shadow-sm dark:border-green-900 dark:bg-green-950/40">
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
                style={{ animationDelay: `${160 + index * 55}ms` }}
                className="fade-up group card-hover rounded-2xl border border-slate-200 bg-surfaceLight p-5 shadow-sm hover:border-green-300 dark:border-slate-800 dark:bg-surfaceDark dark:hover:border-green-800"
              >
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-green-50 text-sm font-bold text-primary transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110 dark:bg-green-950 dark:text-green-400">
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

          <div className="fade-up stagger-4 mt-10 rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-surfaceDark sm:p-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Qanday ishlaydi?</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {STEPS.map((step, index) => (
                <div
                  key={step.num}
                  style={{ animationDelay: `${220 + index * 60}ms` }}
                  className="fade-up group flex items-start gap-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white shadow-sm shadow-green-600/25 transition-transform duration-200 group-hover:scale-110">
                    {step.num}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
