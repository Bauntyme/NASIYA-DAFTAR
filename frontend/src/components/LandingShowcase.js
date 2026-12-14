'use client';

import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { warmBackend } from '../lib/api';
import { getHomeRouteForRole } from '../lib/routes';
import AnimatedNumber from './AnimatedNumber';

const HERO_PHRASES = ['Aniq hisob.', 'Tez to‘lov.', 'Oson nazorat.'];

const STORE_TYPES = [
  'Oziq-ovqat do‘koni',
  'Mini-market',
  'Xo‘jalik mollari',
  'Qurilish mollari',
  'Dorixona',
  'Savdo nuqtasi',
];

const FEATURES_TICKER = [
  'Qog‘oz daftarsiz tartib',
  'Qisman to‘lov avtomatik ayiriladi',
  'Mijoz telefonidan ko‘radi',
  'Telegram bot eslatmasi',
  'Tezkor qidiruv',
  'Aniq qoldiq tarixi',
];

const PREVIEW_TABS = [
  { id: 'seller', label: 'Sotuvchi' },
  { id: 'customer', label: 'Mijoz' },
  { id: 'bot', label: 'Telegram bot' },
];

export default function LandingShowcase({ user }) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('seller');
  const [simPaid, setSimPaid] = useState(150000);

  const simTotal = 300000;
  const simRemaining = Math.max(0, simTotal - simPaid);
  const simPercent = Math.round((simPaid / simTotal) * 100);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const kineticX = useTransform(scrollYProgress, [0, 1], ['2%', '-14%']);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start end', 'end start'],
  });
  const mockupY = useTransform(heroProgress, [0, 1], [10, -24]);
  const toastY = useTransform(heroProgress, [0, 1], [24, -40]);

  useEffect(() => {
    warmBackend();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % HERO_PHRASES.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="overflow-x-hidden">
      {/* Scroll progress */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed left-0 right-0 top-0 z-50 h-0.5 origin-left bg-primary"
      />

      {/* 1. Editorial Asymmetric Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="text-xs font-bold uppercase tracking-[0.18em] text-primary"
            >
              Savdo va nasiya hisobi
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-zinc-900 dark:text-white sm:text-5xl lg:text-6xl"
            >
              Daftarsiz savdo.
              <span className="mt-1 block h-[1.15em] overflow-hidden text-primary">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={phraseIdx}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -24 }}
                    transition={{ duration: 0.28 }}
                    className="block"
                  >
                    {HERO_PHRASES[phraseIdx]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12 }}
              className="mt-5 max-w-lg text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg"
            >
              Do‘kondagi har bir nasiya, qisman to‘lov va mijoz qoldig‘i bitta tizimda. Qog‘oz
              daftar yo‘qolmaydi, hisob adashmaydi.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => scrollToSection('qanday-ishlaydi')}
                className="inline-flex items-center gap-2 rounded-xl bg-forest px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-primaryDark dark:bg-primary dark:hover:bg-primaryDark"
              >
                <span>Tanishib chiqish</span>
                <span aria-hidden="true" className="scroll-cue inline-block">
                  ↓
                </span>
              </motion.button>

              {user ? (
                <Link
                  href={getHomeRouteForRole(user.role)}
                  className="text-sm font-semibold text-zinc-900 underline decoration-zinc-300 underline-offset-4 hover:decoration-primary dark:text-white"
                >
                  Kabinetga o‘tish →
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => scrollToSection('boshlash')}
                  className="text-sm font-semibold text-zinc-700 underline decoration-zinc-300 underline-offset-4 hover:text-primary hover:decoration-primary dark:text-zinc-300"
                >
                  Ro‘yxatdan o‘tish →
                </button>
              )}
            </motion.div>
          </div>

          {/* Right: Live Mini Ledger App Window */}
          <div ref={heroRef} className="relative lg:col-span-6">
            <motion.div
              style={{ y: mockupY }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl shadow-zinc-200/60 dark:border-zinc-800 dark:bg-surfaceDark dark:shadow-none"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-white">
                    BM
                  </span>
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">
                    Baraka Market
                  </span>
                </div>
                <span className="tabular-nums text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Jami qoldiq: 145 000 so‘m
                </span>
              </div>

              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {[
                  {
                    init: 'AK',
                    name: 'Azizbek Karimov',
                    note: 'Un, yog‘, shakar',
                    sum: '100 000 so‘m',
                    status: 'Qisman',
                    tone: 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/60',
                  },
                  {
                    init: 'MA',
                    name: 'Madina Aliyeva',
                    note: 'Non, sut mahsulotlari',
                    sum: '45 000 so‘m',
                    status: 'Faol',
                    tone: 'text-zinc-700 bg-zinc-100 dark:text-zinc-300 dark:bg-zinc-800',
                  },
                  {
                    init: 'JT',
                    name: 'Jasur Toshev',
                    note: 'Choy, shirinlik',
                    sum: '0 so‘m',
                    status: 'To‘langan',
                    tone: 'text-primaryDark bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/60',
                  },
                ].map((row, idx) => (
                  <motion.div
                    key={row.name}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.25 + idx * 0.08 }}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {row.init}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                          {row.name}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">{row.note}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-sm font-bold text-zinc-900 dark:text-white">
                        {row.sum}
                      </p>
                      <span
                        className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${row.tone}`}
                      >
                        {row.status}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Floating Telegram Notification Pill */}
            <motion.div
              style={{ y: toastY }}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.45 }}
              className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 shadow-lg shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none sm:ml-auto sm:max-w-xs lg:-mt-4 lg:mr-4"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21.9 4.6L18.4 20.1c-.3 1.2-1 1.5-2 .9l-5.5-4.1-2.6 2.6c-.3.3-.5.5-1.1.5l.4-5.6L17.9 5.1c.4-.4-.1-.6-.7-.2L4.5 12.9l-5.4-1.7c-1.2-.4-1.2-1.2.3-1.8L20.5 3.3c1-.4 1.8.2 1.4 1.3z" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-bold text-zinc-900 dark:text-white">
                    Eslatma yuborildi
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Azizbek · 100 000 so‘m
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-semibold text-primary">Hozir</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Clean Editorial Typographic Marquee */}
      <section
        aria-label="Savdo yo‘nalishlari"
        className="border-y border-zinc-200/80 bg-canvasLight py-4 dark:border-zinc-800 dark:bg-zinc-950/60"
      >
        <div className="marquee-wrap">
          <div className="marquee-track items-center gap-8 px-4">
            {[...STORE_TYPES, ...STORE_TYPES].map((label, idx) => (
              <div
                key={`${label}-${idx}`}
                aria-hidden={idx >= STORE_TYPES.length}
                className="flex shrink-0 items-center gap-8 text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
              >
                <span>{label}</span>
                <span className="h-1.5 w-1.5 bg-primary" />
              </div>
            ))}
          </div>
        </div>

        <div className="marquee-wrap mt-2.5">
          <div className="marquee-track-reverse items-center gap-8 px-4">
            {[...FEATURES_TICKER, ...FEATURES_TICKER].map((label, idx) => (
              <div
                key={`${label}-${idx}`}
                aria-hidden={idx >= FEATURES_TICKER.length}
                className="flex shrink-0 items-center gap-8 text-xs font-medium text-zinc-500 dark:text-zinc-400"
              >
                <span>{label}</span>
                <span className="h-1 w-1 rounded-full bg-zinc-400 dark:bg-zinc-600" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scroll-Driven Parallax Type */}
      <div aria-hidden="true" className="overflow-hidden py-7 select-none">
        <motion.p
          style={{ x: kineticX }}
          className="whitespace-nowrap text-center text-2xl font-extrabold tracking-[-0.02em] text-zinc-200 dark:text-zinc-800/80 sm:text-4xl"
        >
          QOG‘OZ DAFTARSIZ — ANIQ QOLDIQ — TELEGRAM ESLATMA — SHAFFOF HISOB
        </motion.p>
      </div>

      {/* 3. High-Contrast Editorial Comparison */}
      <section id="qanday-ishlaydi" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.35 }}
          className="max-w-2xl"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Taqqoslash</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
            Qog‘oz daftar va Nasiya Daftar farqi
          </h2>
        </motion.div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-surfaceDark sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">01</span>
              <span className="text-xs font-semibold text-zinc-500">Eski usul</span>
            </div>
            <h3 className="mt-5 text-xl font-bold text-zinc-900 dark:text-white">Qog‘oz daftar</h3>
            <ul className="mt-4 space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
              <li className="flex gap-3">
                <span className="text-zinc-400">—</span>
                <span>Daftar sahifasi yirtilishi yoki yo‘qolib qolishi mumkin</span>
              </li>
              <li className="flex gap-3">
                <span className="text-zinc-400">—</span>
                <span>Qisman to‘lov bo‘lganda qo‘lda hisoblashda xato chiqadi</span>
              </li>
              <li className="flex gap-3">
                <span className="text-zinc-400">—</span>
                <span>Mijoz qancha qarzi qolganini bilish uchun do‘konga boradi</span>
              </li>
              <li className="flex gap-3">
                <span className="text-zinc-400">—</span>
                <span>Qarzdorlarga bitta-bitta qo‘ng‘iroq qilishga vaqt ketadi</span>
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.06 }}
            className="rounded-2xl bg-forest p-6 text-white dark:border dark:border-emerald-900/70 dark:bg-[#0D1E17] sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                02
              </span>
              <span className="text-xs font-semibold text-emerald-300">Yangi tartib</span>
            </div>
            <h3 className="mt-5 text-xl font-bold text-white">Nasiya Daftar</h3>
            <ul className="mt-4 space-y-3 text-sm text-zinc-200">
              <li className="flex gap-3">
                <span className="font-bold text-emerald-400">+</span>
                <span>Barcha mijozlar va qarz yozuvlari bazada xavfsiz saqlanadi</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-emerald-400">+</span>
                <span>To‘lov kiritilsa qoldiq va status avtomatik yangilanadi</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-emerald-400">+</span>
                <span>Mijoz o‘z telefon raqami bilan kirib qarzini ko‘rib turadi</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-emerald-400">+</span>
                <span>Telegram bot orqali bir bosishda tayyor eslatma ketadi</span>
              </li>
            </ul>
          </motion.div>
        </div>
      </section>

      {/* 4. Segmented Showcase Tabs + Live Payment Simulator */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-surfaceDark sm:p-10"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Tizim ichidan ko‘rinish
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Bo‘limni tanlang va jonli to‘lov hisobini sinab ko‘ring.
              </p>
            </div>

            <div role="tablist" aria-label="Tizim bo‘limlari" className="flex gap-5">
              {PREVIEW_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative pb-2 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'text-zinc-900 dark:text-white'
                        : 'text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300'
                    }`}
                  >
                    {tab.label}
                    {isActive && (
                      <motion.span
                        layoutId="landingUnderline"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="mt-6"
            >
              {activeTab === 'seller' && (
                <div className="grid gap-6 md:grid-cols-2 md:items-center">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                      Qisman to‘lovni kiritib ko‘ring
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      Tugmalarni bosganingizda qoldiq summa, to‘lov foizi va holat bir vaqtda
                      yangilanadi.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        disabled={simRemaining === 0}
                        onClick={() => setSimPaid((prev) => Math.min(simTotal, prev + 50000))}
                        className="rounded-lg bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-primaryDark disabled:opacity-40 dark:bg-primary"
                      >
                        +50 000 so‘m to‘lov
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        disabled={simRemaining === 0}
                        onClick={() => setSimPaid(simTotal)}
                        className="rounded-lg border border-zinc-200 px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        To‘liq yopish
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => setSimPaid(0)}
                        className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
                      >
                        Boshidan
                      </motion.button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-200 bg-canvasLight p-5 dark:border-zinc-800 dark:bg-canvasDark">
                    <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
                      <div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Baraka Market</p>
                        <p className="font-bold text-zinc-900 dark:text-white">Azizbek Karimov</p>
                      </div>
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                          simRemaining === 0
                            ? 'bg-emerald-100 text-primaryDark dark:bg-emerald-950 dark:text-emerald-300'
                            : simPaid > 0
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        {simRemaining === 0
                          ? 'To‘langan'
                          : simPaid > 0
                          ? 'Qisman to‘langan'
                          : 'To‘lanmagan'}
                      </span>
                    </div>
                    <div className="mt-4">
                      <div className="tabular-nums flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                        <span>
                          To‘landi: <AnimatedNumber value={simPaid} />
                        </span>
                        <span className="font-bold text-zinc-900 dark:text-white">
                          Qoldi: <AnimatedNumber value={simRemaining} />
                        </span>
                      </div>
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                        <motion.div
                          animate={{ width: `${simPercent}%` }}
                          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                          className="h-full rounded-full bg-primary"
                        />
                      </div>
                      <p className="tabular-nums mt-2 text-right text-xs font-bold text-primary">
                        {simPercent}%
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'customer' && (
                <div className="grid gap-6 md:grid-cols-2 md:items-center">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                      Mijoz o‘z telefonidan ko‘radi
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      Xaridor telefon raqami bilan ro‘yxatdan o‘tadi va biriktirilgan barcha
                      do‘konlardagi qarzlari qoldig‘ini kuzatadi.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-canvasLight px-4 py-3 dark:border-zinc-800 dark:bg-canvasDark">
                      <div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Baraka Market</p>
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">
                          Ro‘zg‘or mahsulotlari
                        </p>
                      </div>
                      <span className="tabular-nums text-sm font-bold text-zinc-900 dark:text-white">
                        120 000 so‘m
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-canvasLight px-4 py-3 dark:border-zinc-800 dark:bg-canvasDark">
                      <div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Oila Market</p>
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">
                          Avvalgi nasiya
                        </p>
                      </div>
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                        To‘langan
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'bot' && (
                <div className="grid gap-6 md:grid-cols-2 md:items-center">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                      Telegram orqali eslatma
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      Mijoz botda /start bosgan bo‘lsa, sotuvchi bir tugma bilan aniq summa va
                      do‘kon nomini yuborishi mumkin.
                    </p>
                  </div>

                  <div className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark">
                    <p className="text-xs font-bold uppercase tracking-wider text-primary">
                      Nasiya Daftar Bot
                    </p>
                    <p className="mt-2.5 rounded-lg bg-white p-3.5 text-xs leading-relaxed text-zinc-700 shadow-sm dark:bg-surfaceDark dark:text-zinc-200">
                      Assalomu alaykum! <strong>Baraka Market</strong> do‘konidagi joriy nasiya
                      qoldig‘ingiz: <strong>120 000 so‘m</strong>. Qaytarish sanasi yaqinlashmoqda.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      {/* 5. Clean Architectural 3-Column Steps */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              num: '01',
              title: 'Hisob oching',
              text: 'Do‘kon egasi Sotuvchi, xaridor esa Mijoz sifatida email orqali ro‘yxatdan o‘tadi.',
            },
            {
              num: '02',
              title: 'Qarzlarni kiriting',
              text: 'Mijoz ismi, telefoni, summa va qaytarish muddatini yozib boring.',
            },
            {
              num: '03',
              title: 'Telegramda eslating',
              text: 'Ulangan mijozlarga eslatma bir bosishda Telegramga boradi.',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="border-t-2 border-zinc-200 pt-5 dark:border-zinc-800"
            >
              <span className="text-xs font-bold tracking-wider text-primary">{item.num}</span>
              <h3 className="mt-2 text-base font-bold text-zinc-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {item.text}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6. Grand Finale CTA (#boshlash) */}
      <section id="boshlash" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-20 pt-8 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl bg-forest p-6 text-white dark:border dark:border-emerald-900/70 dark:bg-[#0D1E17] sm:p-10"
        >
          {user ? (
            <div className="mx-auto max-w-xl py-4 text-center">
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Xush kelibsiz, {user.name}
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                Ishni davom ettirish uchun kabinetingizga o‘ting.
              </p>
              <div className="mt-6">
                <Link
                  href={getHomeRouteForRole(user.role)}
                  className="inline-flex items-center justify-center rounded-xl bg-primary px-7 py-3 text-sm font-semibold text-white hover:bg-primaryDark"
                >
                  Kabinetga kirish →
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="max-w-xl">
                <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Endi boshlashingiz mumkin
                </h2>
                <p className="mt-2 text-sm text-zinc-300 sm:text-base">
                  O‘zingizga mos bo‘limni tanlab ro‘yxatdan o‘ting yoki tizimga kiring.
                </p>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-2">
                <motion.div
                  whileHover={{ y: -3 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="flex flex-col justify-between rounded-2xl bg-white p-6 text-zinc-900"
                >
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-primary">
                      Do‘kon uchun
                    </span>
                    <h3 className="mt-2 text-xl font-bold">Sotuvchi sifatida</h3>
                    <p className="mt-2 text-sm text-zinc-600">
                      Mijozlar qo‘shing, qarz va to‘lovlarni yuriting, Telegramdan eslatma yuboring.
                    </p>
                  </div>
                  <Link
                    href="/register?role=user"
                    className="mt-6 inline-flex items-center justify-center rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-primaryDark"
                  >
                    Sotuvchi bo‘lib boshlash
                  </Link>
                </motion.div>

                <motion.div
                  whileHover={{ y: -3 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-6 text-white"
                >
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      Xaridor uchun
                    </span>
                    <h3 className="mt-2 text-xl font-bold">Mijoz sifatida</h3>
                    <p className="mt-2 text-sm text-zinc-300">
                      Telefon raqamingiz orqali kirib, do‘konlardagi nasiya qoldig‘ingizni kuzating.
                    </p>
                  </div>
                  <Link
                    href="/register?role=customer"
                    className="mt-6 inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
                  >
                    Mijoz bo‘lib ro‘yxatdan o‘tish
                  </Link>
                </motion.div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-sm">
                <span className="text-zinc-400">Allaqachon akkauntingiz bormi?</span>
                <Link
                  href="/login"
                  className="font-semibold text-emerald-400 hover:text-emerald-300"
                >
                  Tizimga kirish →
                </Link>
              </div>
            </div>
          )}
        </motion.div>
      </section>
    </div>
  );
}
