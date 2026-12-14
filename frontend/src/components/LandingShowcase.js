'use client';

import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { warmBackend } from '../lib/api';
import { getHomeRouteForRole } from '../lib/routes';
import AnimatedNumber from './AnimatedNumber';
import SpotlightCard from './SpotlightCard';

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

const HERO_LIVE_STEPS = [
  {
    totalLeft: 145000,
    toastTitle: 'Eslatma yuborildi',
    toastMeta: 'Azizbek · 100 000 so‘m',
    rows: [
      {
        init: 'AK',
        name: 'Azizbek Karimov',
        note: 'Un, yog‘, shakar',
        sum: 100000,
        status: 'Qisman',
        tone: 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/60',
        active: true,
      },
      {
        init: 'MA',
        name: 'Madina Aliyeva',
        note: 'Non, sut mahsulotlari',
        sum: 45000,
        status: 'Faol',
        tone: 'text-zinc-700 bg-zinc-100 dark:text-zinc-300 dark:bg-zinc-800',
        active: false,
      },
      {
        init: 'JT',
        name: 'Jasur Toshev',
        note: 'Choy, shirinlik',
        sum: 0,
        status: 'To‘langan',
        tone: 'text-primaryDark bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/60',
        active: false,
      },
    ],
  },
  {
    totalLeft: 95000,
    toastTitle: 'To‘lov kiritildi',
    toastMeta: 'Azizbek · +50 000 so‘m',
    rows: [
      {
        init: 'AK',
        name: 'Azizbek Karimov',
        note: 'To‘lov: +50 000 so‘m',
        sum: 50000,
        status: 'Qisman',
        tone: 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/60',
        active: true,
      },
      {
        init: 'MA',
        name: 'Madina Aliyeva',
        note: 'Non, sut mahsulotlari',
        sum: 45000,
        status: 'Faol',
        tone: 'text-zinc-700 bg-zinc-100 dark:text-zinc-300 dark:bg-zinc-800',
        active: false,
      },
      {
        init: 'JT',
        name: 'Jasur Toshev',
        note: 'Choy, shirinlik',
        sum: 0,
        status: 'To‘langan',
        tone: 'text-primaryDark bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/60',
        active: false,
      },
    ],
  },
  {
    totalLeft: 50000,
    toastTitle: 'Qarz to‘liq yopildi',
    toastMeta: 'Madina · 45 000 so‘m',
    rows: [
      {
        init: 'MA',
        name: 'Madina Aliyeva',
        note: 'Barcha to‘lov yopildi',
        sum: 0,
        status: 'To‘langan',
        tone: 'text-primaryDark bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/60',
        active: true,
      },
      {
        init: 'AK',
        name: 'Azizbek Karimov',
        note: 'Un, yog‘, shakar',
        sum: 50000,
        status: 'Qisman',
        tone: 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/60',
        active: false,
      },
      {
        init: 'JT',
        name: 'Jasur Toshev',
        note: 'Choy, shirinlik',
        sum: 0,
        status: 'To‘langan',
        tone: 'text-primaryDark bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/60',
        active: false,
      },
    ],
  },
];

const LIVE_BOT_FEED = [
  {
    id: 'msg-1',
    tag: 'Sotuvchi yubordi',
    text: 'Baraka Market: yangi nasiya 120 000 so‘m (Un, yog‘). Muddat: 21-dekabr.',
  },
  {
    id: 'msg-2',
    tag: 'Avtomatik eslatma',
    text: 'Assalomu alaykum! Baraka Marketdagi qoldig‘ingiz 50 000 so‘m. Qaytarish sanasi ertaga.',
  },
  {
    id: 'msg-3',
    tag: 'Mijoz /qarzim bosdi',
    text: 'Sizda 1 ta faol do‘kon: Baraka Market — joriy qoldiq 50 000 so‘m.',
  },
];

export default function LandingShowcase({ user }) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [heroStep, setHeroStep] = useState(0);
  const [botIdx, setBotIdx] = useState(0);
  const [bentoRole, setBentoRole] = useState('seller');
  const [simPaid, setSimPaid] = useState(150000);
  const [showTopBtn, setShowTopBtn] = useState(false);

  const simTotal = 300000;
  const simRemaining = Math.max(0, simTotal - simPaid);
  const simPercent = Math.round((simPaid / simTotal) * 100);

  const heroRef = useRef(null);
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const kineticXLeft = useTransform(scrollYProgress, [0, 1], ['2%', '-16%']);
  const kineticXRight = useTransform(scrollYProgress, [0, 1], ['-12%', '4%']);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start end', 'end start'],
  });
  const mockupY = useTransform(heroProgress, [0, 1], [12, -26]);
  const mockupRotateX = useTransform(heroProgress, [0, 0.5, 1], [5, 0, -3]);
  const mockupScale = useTransform(heroProgress, [0, 0.5, 1], [0.97, 1.01, 0.99]);

  useEffect(() => {
    warmBackend();
  }, []);

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setShowTopBtn(latest > 420);
    });
  }, [scrollY]);

  useEffect(() => {
    const phraseTimer = setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % HERO_PHRASES.length);
    }, 2400);

    const ledgerTimer = setInterval(() => {
      setHeroStep((prev) => (prev + 1) % HERO_LIVE_STEPS.length);
    }, 3000);

    const botTimer = setInterval(() => {
      setBotIdx((prev) => (prev + 1) % LIVE_BOT_FEED.length);
    }, 2800);

    return () => {
      clearInterval(phraseTimer);
      clearInterval(ledgerTimer);
      clearInterval(botTimer);
    };
  }, []);

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  const currentHero = HERO_LIVE_STEPS[heroStep];

  return (
    <div className="overflow-x-hidden">
      {/* Yuqoridagi scroll progress */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed left-0 right-0 top-0 z-50 h-0.5 origin-left bg-primary"
      />

      {/* 1. Editorial Asymmetric Hero + 3D scroll egilishli jonli daftar */}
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
                    initial={{ opacity: 0, y: 26, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -26, filter: 'blur(4px)' }}
                    transition={{ duration: 0.3 }}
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
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => scrollToSection('jonli-imkoniyatlar')}
                className="inline-flex items-center gap-2 rounded-xl bg-forest px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-primaryDark dark:bg-primary dark:hover:bg-primaryDark"
              >
                <span>Jonli ko‘rish</span>
                <span aria-hidden="true" className="scroll-cue inline-block">
                  ↓
                </span>
              </motion.button>

              {user ? (
                <Link
                  href={getHomeRouteForRole(user.role)}
                  className="group inline-flex items-center gap-1 text-sm font-semibold text-zinc-900 underline decoration-zinc-300 underline-offset-4 hover:decoration-primary dark:text-white"
                >
                  <span>Kabinetga o‘tish</span>
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => scrollToSection('boshlash')}
                  className="group inline-flex items-center gap-1 text-sm font-semibold text-zinc-700 underline decoration-zinc-300 underline-offset-4 hover:text-primary hover:decoration-primary dark:text-zinc-300"
                >
                  <span>Ro‘yxatdan o‘tish</span>
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </button>
              )}
            </motion.div>
          </div>

          {/* Right: 3D Scroll Perspective + Live Activity Ledger */}
          <div ref={heroRef} style={{ perspective: 1100 }} className="relative lg:col-span-6">
            <motion.div
              style={{ y: mockupY, rotateX: mockupRotateX, scale: mockupScale }}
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
                  Qoldiq: <AnimatedNumber value={currentHero.totalLeft} />
                </span>
              </div>

              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                <AnimatePresence mode="popLayout">
                  {currentHero.rows.map((row) => (
                    <motion.div
                      layout
                      key={row.name}
                      initial={{ opacity: 0.6, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      className={`flex items-center justify-between gap-3 px-5 py-3.5 transition-colors ${
                        row.active ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''
                      }`}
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
                          <AnimatedNumber value={row.sum} />
                        </p>
                        <span
                          className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${row.tone}`}
                        >
                          {row.status}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Suzib turuvchi jonli Telegram xabari */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 shadow-lg shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none sm:ml-auto sm:max-w-xs lg:-mt-4 lg:mr-4"
            >
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <motion.span
                    animate={{ scale: [1, 1.7], opacity: [0.55, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-full bg-primary"
                  />
                  <svg className="relative h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21.9 4.6L18.4 20.1c-.3 1.2-1 1.5-2 .9l-5.5-4.1-2.6 2.6c-.3.3-.5.5-1.1.5l.4-5.6L17.9 5.1c.4-.4-.1-.6-.7-.2L4.5 12.9l-5.4-1.7c-1.2-.4-1.2-1.2.3-1.8L20.5 3.3c1-.4 1.8.2 1.4 1.3z" />
                  </svg>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={heroStep}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">
                      {currentHero.toastTitle}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {currentHero.toastMeta}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <span className="text-[10px] font-semibold text-primary">Jonli</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Ikki yo'nalishda yuruvchi market lentasi */}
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

      {/* Ikki tomonga siljiydigan Scroll Parallax qatorlari */}
      <div aria-hidden="true" className="space-y-1 overflow-hidden py-7 select-none">
        <motion.p
          style={{ x: kineticXLeft }}
          className="whitespace-nowrap text-center text-2xl font-extrabold tracking-[-0.02em] text-zinc-200 dark:text-zinc-800/80 sm:text-4xl"
        >
          QOG‘OZ DAFTARSIZ — ANIQ QOLDIQ — TELEGRAM ESLATMA — SHAFFOF HISOB
        </motion.p>
        <motion.p
          style={{ x: kineticXRight }}
          className="whitespace-nowrap text-center text-lg font-bold tracking-[0.06em] text-emerald-600/20 dark:text-emerald-400/15 sm:text-2xl"
        >
          SOTUVCHI PANELI • MIJOZ KABINETI • TEZ QIDIRUV • AVTOMATIK QOLDIQ
        </motion.p>
      </div>

      {/* 3. Kursor nurli Spotlight Bento Grid */}
      <section
        id="jonli-imkoniyatlar"
        className="mx-auto max-w-6xl scroll-mt-16 px-4 py-8 sm:px-6"
      >
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Chap karta: Jonli To'lov Simulyatori */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="lg:col-span-7"
          >
            <SpotlightCard
              hoverLift={-4}
              className="h-full rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-surfaceDark sm:p-8"
            >
              <div className="flex h-full flex-col justify-between">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
                    Qisman to‘lovni sinab ko‘ring
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                    To‘lov kiritilgan zahoti qoldiq va status bir vaqtda yangilanadi.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      disabled={simRemaining === 0}
                      onClick={() => setSimPaid((prev) => Math.min(simTotal, prev + 50000))}
                      className="rounded-xl bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-primaryDark disabled:opacity-40 dark:bg-primary"
                    >
                      +50 000 so‘m to‘lov
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      disabled={simRemaining === 0}
                      onClick={() => setSimPaid(simTotal)}
                      className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      To‘liq yopish
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={() => setSimPaid(0)}
                      className="rounded-xl px-3 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
                    >
                      Boshidan
                    </motion.button>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-zinc-200 bg-canvasLight p-5 dark:border-zinc-800 dark:bg-canvasDark">
                  <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
                    <div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">Baraka Market</p>
                      <p className="font-bold text-zinc-900 dark:text-white">Azizbek Karimov</p>
                    </div>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={simRemaining === 0 ? 'paid' : simPaid > 0 ? 'partial' : 'unpaid'}
                        initial={{ opacity: 0, scale: 0.88 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.88 }}
                        transition={{ duration: 0.16 }}
                        className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                          simRemaining === 0
                            ? 'bg-emerald-100 text-primaryDark dark:bg-emerald-950 dark:text-emerald-300'
                            : simPaid > 0
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        {simRemaining === 0
                          ? 'To‘langan ✓'
                          : simPaid > 0
                          ? 'Qisman to‘langan'
                          : 'To‘lanmagan'}
                      </motion.span>
                    </AnimatePresence>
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
            </SpotlightCard>
          </motion.div>

          {/* O'ng karta: Doimiy almashib turadigan Telegram chat oqimi */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <SpotlightCard
              hoverLift={-4}
              spotlightColor="rgba(52, 211, 153, 0.14)"
              className="h-full rounded-2xl bg-forest p-6 text-white dark:border dark:border-emerald-900/70 dark:bg-[#0D1E17] sm:p-8"
            >
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      Telegram bot
                    </span>
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                      <span className="flex gap-0.5">
                        {[0, 0.2, 0.4].map((d) => (
                          <motion.span
                            key={d}
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1.2, repeat: Infinity, delay: d }}
                            className="h-1 w-1 rounded-full bg-emerald-400"
                          />
                        ))}
                      </span>
                      Jonli oqim
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-extrabold tracking-tight">
                    Xabarlar bir tugmada ketadi
                  </h2>
                </div>

                <div className="mt-6 space-y-2.5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={LIVE_BOT_FEED[botIdx].id}
                      initial={{ opacity: 0, y: 12, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.97 }}
                      transition={{ duration: 0.25 }}
                      className="rounded-xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                        {LIVE_BOT_FEED[botIdx].tag}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-100">
                        {LIVE_BOT_FEED[botIdx].text}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <div className="flex items-center gap-1.5 pt-2">
                    {LIVE_BOT_FEED.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={item.tag}
                        onClick={() => setBotIdx(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === botIdx ? 'w-6 bg-emerald-400' : 'w-2 bg-white/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Pastki keng karta: Sotuvchi vs Mijoz almashuvi */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-surfaceDark sm:p-8 lg:col-span-12"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-zinc-100 pb-4 dark:border-zinc-800 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  Ikkala tomon ham o‘z kabinetida ko‘radi
                </h2>
                <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                  Sotuvchi va Mijoz paneli orasida almashib ko‘ring.
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900">
                {[
                  { id: 'seller', label: 'Sotuvchi ko‘rinishi' },
                  { id: 'customer', label: 'Mijoz kabineti' },
                ].map((tab) => {
                  const active = bentoRole === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setBentoRole(tab.id)}
                      className={`relative rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'text-zinc-900 dark:text-white'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="bentoRolePill"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-zinc-800"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={bentoRole}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="mt-5 grid gap-4 sm:grid-cols-3"
              >
                {(bentoRole === 'seller'
                  ? [
                      { top: 'Mijozlar', val: '12 ta faol', sub: 'Tez qidiruv va filtr' },
                      { top: 'Jami qolgan', val: '1 450 000 so‘m', sub: 'To‘lovlardan avtomatik' },
                      { top: 'Muddat nazorati', val: '2 ta yaqin', sub: 'Telegramda 1 tugma' },
                    ]
                  : [
                      { top: 'Baraka Market', val: '50 000 so‘m', sub: 'Muddat: 21-dekabr' },
                      { top: 'Oila Market', val: '0 so‘m', sub: 'To‘liq yopilgan' },
                      { top: 'Telegram /qarzim', val: 'Ulangan', sub: 'Har kuni aniq holat' },
                    ]
                ).map((card) => (
                  <SpotlightCard
                    key={card.top}
                    hoverLift={-3}
                    className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark"
                  >
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {card.top}
                    </p>
                    <p className="tabular-nums mt-1 text-lg font-extrabold text-zinc-900 dark:text-white">
                      {card.val}
                    </p>
                    <p className="mt-1 text-xs text-primary">{card.sub}</p>
                  </SpotlightCard>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 4. Scroll oxiridagi Kirish / Ro'yxatdan o'tish bo'limi */}
      <section id="boshlash" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-20 pt-10 sm:px-6">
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
                  Hisob ochish yoki kirish
                </h2>
                <p className="mt-2 text-sm text-zinc-300 sm:text-base">
                  O‘zingizga mos bo‘limni tanlab ro‘yxatdan o‘ting yoki mavjud hisobingizga kiring.
                </p>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-2">
                <SpotlightCard
                  hoverLift={-4}
                  className="rounded-2xl bg-white p-6 text-zinc-900"
                >
                  <div className="flex h-full flex-col justify-between">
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
                  </div>
                </SpotlightCard>

                <SpotlightCard
                  hoverLift={-4}
                  spotlightColor="rgba(52, 211, 153, 0.16)"
                  className="rounded-2xl border border-white/15 bg-white/5 p-6 text-white"
                >
                  <div className="flex h-full flex-col justify-between">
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
                  </div>
                </SpotlightCard>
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

      {/* Tepaga qaytish suzuvchi tugmasi */}
      <AnimatePresence>
        {showTopBtn && (
          <motion.button
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            type="button"
            aria-label="Sahifaning yuqorisiga qaytish"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 right-6 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white/95 text-sm font-bold text-zinc-800 shadow-lg backdrop-blur dark:border-zinc-800 dark:bg-surfaceDark/95 dark:text-white"
          >
            ↑
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
