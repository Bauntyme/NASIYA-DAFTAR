'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import { getHomeRouteForRole } from '../lib/routes';

const COMPARISON_ITEMS = [
  {
    topic: 'Qarz yozuvlari',
    paper: 'Qog‘oz daftar yo‘qoladi, yirtiladi yoki chigal yozuvni tushunib bo‘lmaydi.',
    digital: 'Barcha mijoz va qarzlar bulutdagi xavfsiz bazada tartibli saqlanadi.',
  },
  {
    topic: 'Bo‘lib to‘lash',
    paper: 'Har safar eski summani o‘chirib, qo‘lda qaytadan hisoblashga to‘g‘ri keladi.',
    digital: 'To‘langan summa kiritilishi bilan qoldiq va holat avtomatik yangilanadi.',
  },
  {
    topic: 'Mijozni topish',
    paper: 'Bir kishining qarzini topish uchun o‘nlab sahifalarni varaqlab chiqasiz.',
    digital: 'Ism yoki telefon raqami bo‘yicha 1 soniyada tezkor qidiruv va filtr ishlaydi.',
  },
  {
    topic: 'Qaytarish eslatmasi',
    paper: 'Mijozga qo‘ng‘iroq qilishga xijolat bo‘lasiz yoki muddat esdan chiqadi.',
    digital: 'Telegram bot orqali aniq summa va sana bilan muloyim eslatma yuboriladi.',
  },
];

const TELEGRAM_COMMANDS = [
  {
    id: 'start',
    label: '/start',
    hint: 'Botga ulanish',
    userMsg: '/start',
    botTitle: 'Assalomu alaykum!',
    botLines: [
      'Nasiya Daftar botiga xush kelibsiz.',
      'Akkauntingizni ulash uchun saytdagi shaxsiy havola orqali /start bosing.',
      '',
      'Buyruqlar:',
      '/qarzdorlar — do‘konchilar uchun faol qarzlar',
      '/qarzim — mijozlar uchun qolgan qarzlar',
    ],
  },
  {
    id: 'qarzdorlar',
    label: '/qarzdorlar',
    hint: 'Do‘kon egasi uchun',
    userMsg: '/qarzdorlar',
    botTitle: '"Baraka Market" faol qarzlari:',
    botLines: [
      '1. Otabek Tursunov (Un, yog‘) — 250 000 so‘m (25.12.2026)',
      '2. Dilnoza Karimova (Sut, non) — 85 000 so‘m (27.12.2026)',
      '',
      'Jami (ko‘rsatilgan): 335 000 so‘m',
    ],
  },
  {
    id: 'qarzim',
    label: '/qarzim',
    hint: 'Xaridor uchun',
    userMsg: '/qarzim',
    botTitle: 'Joriy nasiya qarzlaringiz:',
    botLines: [
      '• Baraka Market — 250 000 so‘m (Un, yog‘, shakar)',
      '  To‘langan: 100 000 so‘m · Muddat: 25.12.2026',
      '',
      'Umumiy qoldiq: 250 000 so‘m',
    ],
  },
  {
    id: 'reminder',
    label: 'Eslatma',
    hint: 'Bir tugmada xabar',
    userMsg: 'Saytdan "Eslatma yuborish" bosildi',
    botTitle: '"Baraka Market" do‘konidan nasiya eslatmasi:',
    botLines: [
      'Assalomu alaykum, Otabek Tursunov!',
      '1. Un, yog‘, shakar — 250 000 so‘m (muddat: 25.12.2026)',
      '',
      'Jami qolgan qarz: 250 000 so‘m.',
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: 'Sayt telefonda ham qulay ishlaydimi?',
    a: 'Ha. Barcha sahifalar mobil ekran va kompyuter uchun moslab ishlangan — do‘konda turib telefondan 10 soniyada yangi qarz yozish mumkin.',
  },
  {
    q: 'Mijoz o‘z qarzlarini qanday ko‘ra oladi?',
    a: 'Xaridor o‘z telefon raqami bilan ro‘yxatdan o‘tsa, uning raqami kiritilgan barcha do‘konlardagi qarzlari va to‘lov tarixi «Mening qarzlarim» bo‘limida avtomatik chiqadi.',
  },
  {
    q: 'Telegram botni ulash qiyin emasmi?',
    a: 'Juda oson: kabinetingizdagi «Telegramga ulash» tugmasini bossangiz, shaxsiy kodli havola Telegram botni ochadi va /start bosilishi bilan hisob ulanadi.',
  },
  {
    q: 'Mijoz qarzni bo‘lib to‘lasa nima bo‘ladi?',
    a: 'Mijoz sahifasida istalgan to‘lov summasini kiritasiz. Tizim qolgan summani o‘zi ayirib, holatni «Qisman to‘langan» yoki «To‘langan» ga o‘tkazadi.',
  },
  {
    q: 'Ma’lumotlarimni boshqa do‘konchilar ko‘ra oladimi?',
    a: 'Yo‘q. Har bir sotuvchi faqat o‘z do‘konidagi mijozlar va qarzlarni ko‘radi, mijoz esa faqat o‘z raqamiga yozilgan yozuvlarni ko‘ra oladi.',
  },
];

export function ComparisonSection() {
  const [focusSide, setFocusSide] = useState('digital');

  return (
    <section
      id="muammo-yechim"
      className="relative scroll-mt-16 overflow-hidden border-b border-zinc-200 bg-canvasLight py-16 dark:border-zinc-800/80 dark:bg-[#080B0A] sm:py-24"
    >
      <div aria-hidden="true" className="bg-dot-matrix mask-fade-edges pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-primaryDark dark:border-emerald-900/60 dark:bg-surfaceDark dark:text-emerald-300">
              Nega qog‘oz daftar yetarli emas
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              Eski usuldan tartibli tizimga o‘ting
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
              Do‘kondagi kundalik muammolar va Nasiya Daftar yechimini solishtirib ko‘ring.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-surfaceDark">
            {[
              { id: 'paper', label: 'Qog‘oz daftar' },
              { id: 'digital', label: 'Nasiya Daftar' },
            ].map((tab) => {
              const active = focusSide === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFocusSide(tab.id)}
                  className={`relative rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'text-white'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="comparisonModePill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className={`absolute inset-0 rounded-lg ${
                        tab.id === 'paper' ? 'bg-zinc-800 dark:bg-zinc-700' : 'bg-forest dark:bg-primary'
                      }`}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <div
            className={`rounded-2xl border p-6 transition-all duration-300 sm:p-7 ${
              focusSide === 'paper'
                ? 'border-zinc-400 bg-white shadow-md dark:border-zinc-600 dark:bg-surfaceDark'
                : 'border-zinc-200/80 bg-white/75 opacity-75 dark:border-zinc-800/80 dark:bg-surfaceDark/60'
            }`}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Avvalgi usul</p>
                <h3 className="mt-1 text-lg font-bold text-zinc-900 dark:text-white">
                  Oddiy qog‘oz daftar
                </h3>
              </div>
              <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                Qo‘lda yuritish
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {COMPARISON_ITEMS.map((item) => (
                <div
                  key={item.topic}
                  className="rounded-xl border border-zinc-100 bg-canvasLight/80 p-4 dark:border-zinc-800/80 dark:bg-canvasDark/70"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400">{item.topic}</p>
                    <span className="text-xs font-bold text-zinc-400" aria-hidden="true">
                      ×
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {item.paper}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`rounded-2xl border p-6 transition-all duration-300 sm:p-7 ${
              focusSide === 'digital'
                ? 'border-primary/60 bg-white shadow-lg shadow-emerald-950/5 dark:border-primary/50 dark:bg-surfaceDark dark:shadow-none'
                : 'border-zinc-200/80 bg-white/75 opacity-75 dark:border-zinc-800/80 dark:bg-surfaceDark/60'
            }`}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary">Zamonaviy yechim</p>
                <h3 className="mt-1 text-lg font-bold text-zinc-900 dark:text-white">
                  Nasiya Daftar tizimi
                </h3>
              </div>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-primaryDark dark:bg-emerald-950/60 dark:text-emerald-300">
                Avtomatik hisob
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {COMPARISON_ITEMS.map((item) => (
                <div
                  key={item.topic}
                  className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/15"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-primaryDark dark:text-emerald-400">
                      {item.topic}
                    </p>
                    <span className="text-xs font-bold text-primary" aria-hidden="true">
                      ✓
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-zinc-800 dark:text-zinc-200">
                    {item.digital}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TelegramInteractiveSection() {
  const [selectedCmd, setSelectedCmd] = useState('qarzdorlar');
  const currentCmd =
    TELEGRAM_COMMANDS.find((item) => item.id === selectedCmd) || TELEGRAM_COMMANDS[0];

  return (
    <section
      id="telegram-bot"
      className="relative scroll-mt-16 overflow-hidden bg-forest py-16 text-white dark:bg-[#0D1E17] sm:py-24"
    >
      <div
        aria-hidden="true"
        className="bg-ledger-grid-dark mask-fade-edges pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Telegram integratsiyasi
          </span>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
            Bot orqali bir soniyada tekshiring va eslating
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
            Bot sayt bilan bevosita bog‘langan: sotuvchilar qarzdorlarni ko‘radi, mijozlar o‘z
            qoldig‘ini bilib oladi, eslatmalar esa to‘g‘ri chatga boradi.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2.5">
            {TELEGRAM_COMMANDS.map((cmd) => {
              const active = cmd.id === selectedCmd;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => setSelectedCmd(cmd.id)}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    active
                      ? 'border-emerald-400/70 bg-white/15 shadow-sm'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <p className="font-mono text-sm font-bold text-white">{cmd.label}</p>
                  <p className="mt-0.5 text-xs text-zinc-300">{cmd.hint}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#091812] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  ND
                </span>
                <div>
                  <p className="text-sm font-bold text-white">Nasiya Daftar Bot</p>
                  <p className="text-[11px] text-emerald-300">faol · bot</p>
                </div>
              </div>
              <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                {currentCmd.label}
              </span>
            </div>

            <div className="min-h-[260px] space-y-4 p-5 sm:p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentCmd.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex justify-end">
                    <div className="rounded-2xl rounded-tr-sm bg-primary px-4 py-2 text-xs font-semibold text-white sm:text-sm">
                      {currentCmd.userMsg}
                    </div>
                  </div>

                  <div className="max-w-md rounded-2xl rounded-tl-sm border border-white/10 bg-white/10 p-4 text-xs leading-relaxed text-zinc-100 sm:text-sm">
                    <p className="font-bold text-emerald-300">{currentCmd.botTitle}</p>
                    <div className="mt-2 space-y-1">
                      {currentCmd.botLines.map((line, index) => (
                        <p key={index} className={line === '' ? 'h-1.5' : ''}>
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="savollar"
      className="relative scroll-mt-16 overflow-hidden py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-10 h-64 w-64 rounded-full bg-primary/5 blur-3xl dark:bg-primary/10"
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex rounded-full border border-zinc-200 bg-canvasLight px-3 py-1 text-xs font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-surfaceDark dark:text-zinc-300">
            Savol-javoblar
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
            Ko‘p so‘raladigan savollar
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
            Tizimdan foydalanish bo‘yicha eng muhim savollarga qisqa javoblar.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`overflow-hidden rounded-2xl border transition-colors ${
                  isOpen
                    ? 'border-primary/40 bg-white shadow-sm dark:border-primary/40 dark:bg-surfaceDark'
                    : 'border-zinc-200 bg-canvasLight/60 dark:border-zinc-800 dark:bg-surfaceDark/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                >
                  <span className="text-sm font-bold text-zinc-900 dark:text-white sm:text-base">
                    {item.q}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.18 }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-base font-semibold text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    +
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-zinc-100 px-5 pb-5 pt-3.5 text-sm leading-relaxed text-zinc-600 dark:border-zinc-800 dark:text-zinc-400 sm:px-6">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function LandingFooter({ user }) {
  return (
    <footer className="border-t border-zinc-200 bg-canvasLight py-10 dark:border-zinc-800 dark:bg-canvasDark">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest text-xs font-extrabold text-white dark:bg-primary">
              ND
            </span>
            <span className="text-base font-bold text-zinc-900 dark:text-white">
              Nasiya Daftar
            </span>
          </div>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            Do‘konlar uchun tartibli qarz hisobi va Telegram eslatma tizimi.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          <a href="#muammo-yechim" className="hover:text-zinc-900 dark:hover:text-white">
            Solishtirish
          </a>
          <a href="#scroll-story" className="hover:text-zinc-900 dark:hover:text-white">
            Bosqichlar
          </a>
          <a href="#telegram-bot" className="hover:text-zinc-900 dark:hover:text-white">
            Telegram bot
          </a>
          <a href="#savollar" className="hover:text-zinc-900 dark:hover:text-white">
            Savollar
          </a>
          {user ? (
            <Link
              href={getHomeRouteForRole(user.role)}
              className="font-semibold text-primary hover:underline"
            >
              Kabinetga o‘tish
            </Link>
          ) : (
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Kirish
            </Link>
          )}
        </nav>

        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          © 2026 Nasiya Daftar
        </p>
      </div>
    </footer>
  );
}
