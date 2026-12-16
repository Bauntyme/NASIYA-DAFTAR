'use client';

import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { warmBackend } from '../lib/api';
import { formatMoney } from '../lib/format';
import { getHomeRouteForRole } from '../lib/routes';
import AnimatedNumber from './AnimatedNumber';
import {
  ComparisonSection,
  FaqSection,
  LandingFooter,
  TelegramInteractiveSection,
} from './LandingSections';

const HERO_CUSTOMERS = [
  {
    id: 'c1',
    init: 'OT',
    name: 'Otabek Tursunov',
    item: 'Un, yog‘, shakar',
    amount: 250000,
    group: 'active',
    tag: 'Faol',
    tagClass: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  },
  {
    id: 'c2',
    init: 'DK',
    name: 'Dilnoza Karimova',
    item: 'Sut, non, choy',
    amount: 85000,
    group: 'active',
    tag: 'Qisman',
    tagClass: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  },
  {
    id: 'c3',
    init: 'SA',
    name: 'Sardor Alimov',
    item: 'Xo‘jalik mollari',
    amount: 0,
    group: 'paid',
    tag: 'To‘langan',
    tagClass: 'bg-emerald-50 text-primaryDark dark:bg-emerald-950/60 dark:text-emerald-300',
  },
];

const HERO_FILTERS = [
  { id: 'all', label: 'Hammasi' },
  { id: 'active', label: 'Qarzi borlar' },
  { id: 'paid', label: 'To‘langan' },
];

const STORY_STEPS = [
  {
    num: '01',
    title: 'Mijozni kiriting',
    text: 'Doimiy xaridorning ismi va telefon raqami bir marta yozib qo‘yiladi.',
  },
  {
    num: '02',
    title: 'Nasiyani belgilang',
    text: 'Olingan mahsulotlar, umumiy summa va qaytarish sanasi saqlanadi.',
  },
  {
    num: '03',
    title: 'Bo‘lib to‘lashni kiriting',
    text: 'Har safar pul tushganda qolgan qarz va holat avtomatik yangilanadi.',
  },
  {
    num: '04',
    title: 'Telegramdan eslating',
    text: 'Mijoz botga ulansa, qoldiq va muddat haqida xabar bir tugmada ketadi.',
  },
];

const MARQUEE_TOP = [
  'Oziq-ovqat do‘konlari',
  'Mini-marketlar',
  'Xo‘jalik mollari',
  'Qurilish mollari',
  'Dorixonalar',
  'Savdo nuqtalari',
];

const MARQUEE_BOTTOM = [
  'Qisman to‘lov hisobi',
  'Mijoz shaxsiy kabineti',
  'Telegram eslatmalar',
  'Tezkor qidiruv va filtr',
  'Aniq qoldiq tarixi',
  'Telefon va kompyuterga mos',
];

const SAMPLE_CLIENTS = [
  { name: 'Otabek Tursunov', phone: '+998 90 123 45 67', note: 'Doimiy xaridor' },
  { name: 'Dilnoza Karimova', phone: '+998 93 456 78 90', note: '14-uy, qo‘shni' },
];

const PRESET_AMOUNTS = [150000, 250000, 500000];

export default function LandingShowcase({ user }) {
  const [heroFilter, setHeroFilter] = useState('all');
  const [selectedHeroId, setSelectedHeroId] = useState('c1');

  const [activeStage, setActiveStage] = useState(0);
  const [sampleClientIdx, setSampleClientIdx] = useState(0);
  const [sampleDebtSum, setSampleDebtSum] = useState(250000);
  const [simPaid, setSimPaid] = useState(100000);
  const [botSentDemo, setBotSentDemo] = useState(false);

  const [roleView, setRoleView] = useState('seller');
  const [showTopBtn, setShowTopBtn] = useState(false);

  const simTotal = sampleDebtSum;
  const clampedPaid = Math.min(simPaid, simTotal);
  const simRemaining = Math.max(0, simTotal - clampedPaid);
  const simPercent = simTotal > 0 ? Math.round((clampedPaid / simTotal) * 100) : 0;

  const heroPanelRef = useRef(null);
  const storyRef = useRef(null);

  const { scrollY, scrollYProgress } = useScroll();
  const topProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroPanelRef,
    offset: ['start end', 'end start'],
  });
  const heroPanelY = useTransform(heroScroll, [0, 0.5, 1], [16, 0, -24]);
  const heroPanelScale = useTransform(heroScroll, [0, 0.5, 1], [0.98, 1.01, 0.99]);
  const heroGlowY = useTransform(heroScroll, [0, 1], [-24, 44]);

  const { scrollYProgress: storyProgress } = useScroll({
    target: storyRef,
    offset: ['start center', 'end center'],
  });
  const storyScaleY = useSpring(storyProgress, { stiffness: 200, damping: 30 });

  useEffect(() => {
    warmBackend();
  }, []);

  useEffect(() => {
    const unsubY = scrollY.on('change', (latest) => {
      setShowTopBtn(latest > 450);
    });
    const unsubStory = storyProgress.on('change', (val) => {
      if (val < 0.25) {
        setActiveStage(0);
      } else if (val < 0.52) {
        setActiveStage(1);
      } else if (val < 0.78) {
        setActiveStage(2);
      } else {
        setActiveStage(3);
      }
    });

    return () => {
      unsubY();
      unsubStory();
    };
  }, [scrollY, storyProgress]);

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  const visibleHeroCustomers = HERO_CUSTOMERS.filter((item) => {
    if (heroFilter === 'all') return true;
    return item.group === heroFilter;
  });

  const heroTotalLeft = visibleHeroCustomers.reduce((acc, item) => acc + item.amount, 0);
  const activeHeroCustomer =
    HERO_CUSTOMERS.find((item) => item.id === selectedHeroId) || HERO_CUSTOMERS[0];

  return (
    <div className="overflow-x-clip">
      {/* Yuqoridagi scroll chizig'i */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: topProgress }}
        className="fixed left-0 right-0 top-0 z-50 h-0.5 origin-left bg-primary"
      />

      {/* 1. Assimetrik Interaktiv Hero (fon naqshlari, yonuvchi yorug'lik va tortiladigan karta) */}
      <section className="relative overflow-hidden py-10 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-ledger-grid mask-fade-edges pointer-events-none absolute inset-0"
        />
        <motion.div
          aria-hidden="true"
          style={{ y: heroGlowY }}
          className="pointer-events-none absolute right-[6%] top-6 h-72 w-72 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15 sm:h-96 sm:w-96"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-emerald-200/35 blur-3xl dark:bg-emerald-950/30"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-semibold text-primaryDark shadow-sm dark:border-emerald-900/60 dark:bg-surfaceDark dark:text-emerald-300"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span>Do‘konlar va xaridorlar uchun • Telegram bot bilan</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.04 }}
              className="text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-zinc-900 dark:text-white sm:text-5xl lg:text-6xl"
            >
              Do‘kon nasiyasi uchun tartibli daftar.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="mt-5 max-w-lg text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg"
            >
              Qarz yozish, bo‘lib to‘lash va Telegramda eslatish — telefonda ham, kompyuterda ham
              tez va aniq ishlaydi.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.14 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => scrollToSection('scroll-story')}
                className="inline-flex items-center gap-2 rounded-xl bg-forest px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-primaryDark dark:bg-primary"
              >
                <span>Qanday ishlashini ko‘ring</span>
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
                  Kirish yoki ro‘yxatdan o‘tish
                </button>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.22 }}
              className="mt-10 grid grid-cols-3 gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800"
            >
              <div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">Tez qidiruv</p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Ism va raqamdan</p>
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">Aniq qoldiq</p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">O‘zi ayiriladi</p>
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">Telegram bot</p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Bir tugmada xabar</p>
              </div>
            </motion.div>
          </div>

          {/* O'ng ustun: Interaktiv filtrlanadigan daftar oynasi + tortib qo'yiladigan Telegram karta */}
          <div ref={heroPanelRef} className="relative lg:col-span-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 z-0 rotate-[-1.5deg] rounded-3xl border border-emerald-200/70 bg-emerald-50/50 dark:border-emerald-900/40 dark:bg-emerald-950/15"
            />
            <motion.div
              style={{ y: heroPanelY, scale: heroPanelScale }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16 }}
              className="relative z-10 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-lg shadow-zinc-200/50 dark:border-zinc-800 dark:bg-surfaceDark dark:shadow-none"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 bg-canvasLight px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/60">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-forest text-[11px] font-bold text-white dark:bg-primary">
                    ND
                  </span>
                  <span className="text-xs font-bold text-zinc-900 dark:text-white">
                    Sotuvchi daftari
                  </span>
                </div>
                <span className="tabular-nums text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  Jami: <AnimatedNumber value={heroTotalLeft} />
                </span>
              </div>

              {/* Interaktiv filtr tugmalari */}
              <div className="flex gap-1.5 border-b border-zinc-100 px-5 py-2.5 dark:border-zinc-800">
                {HERO_FILTERS.map((tab) => {
                  const active = heroFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setHeroFilter(tab.id)}
                      className={`relative rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                        active
                          ? 'text-white'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="heroFilterPill"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-forest dark:bg-primary"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                <AnimatePresence mode="popLayout">
                  {visibleHeroCustomers.map((row) => {
                    const selected = row.id === selectedHeroId;
                    return (
                      <motion.button
                        layout
                        key={row.id}
                        type="button"
                        onClick={() => setSelectedHeroId(row.id)}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        className={`flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors ${
                          selected
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/25'
                            : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/40'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                            {row.init}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                              {row.name}
                            </p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">{row.item}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="tabular-nums text-sm font-bold text-zinc-900 dark:text-white">
                            {formatMoney(row.amount)}
                          </p>
                          <span
                            className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${row.tagClass}`}
                          >
                            {row.tag}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Tortib ko'rish mumkin bo'lgan (drag) suzuvchi Telegram kartochkasi */}
            <motion.div
              drag
              dragConstraints={{ left: -12, right: 12, top: -12, bottom: 12 }}
              dragElastic={0.25}
              whileHover={{ scale: 1.02 }}
              whileDrag={{ scale: 1.04, cursor: 'grabbing' }}
              title="Ushlab tortib ko‘rishingiz mumkin"
              className="relative z-10 mt-3 flex cursor-grab items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 shadow-lg shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none sm:ml-auto sm:max-w-xs lg:-mt-4 lg:mr-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21.8 4.4L18.5 19.8c-.2 1.1-.9 1.4-1.8.9l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5L17.8 6.6c.4-.3-.1-.5-.6-.2L6 13.5l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.2 3.2c.9-.3 1.7.2 1.6 1.2z" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-bold text-zinc-900 dark:text-white">
                    {activeHeroCustomer.name}
                  </p>
                  <p className="tabular-nums text-[11px] text-zinc-500 dark:text-zinc-400">
                    Qoldiq: {formatMoney(activeHeroCustomer.amount)}
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-semibold text-primary">Tortib ko‘ring</span>
            </motion.div>
          </div>
        </div>
        </div>
      </section>

      {/* 2. Doimiy aylanib turuvchi ikki tomonlama lenta */}
      <section
        aria-label="Qulayliklar lentasi"
        className="border-y border-zinc-200 bg-white py-5 dark:border-zinc-800 dark:bg-surfaceDark"
      >
        <div className="marquee-wrap">
          <div className="marquee-track items-center gap-8 px-4">
            {[...MARQUEE_TOP, ...MARQUEE_TOP].map((label, idx) => (
              <div
                key={`${label}-${idx}`}
                aria-hidden={idx >= MARQUEE_TOP.length}
                className="flex shrink-0 items-center gap-8 text-sm font-bold tracking-tight text-zinc-800 dark:text-zinc-200 sm:text-base"
              >
                <span>{label}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              </div>
            ))}
          </div>
        </div>

        <div className="marquee-wrap mt-3">
          <div className="marquee-track-reverse items-center gap-8 px-4">
            {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map((label, idx) => (
              <div
                key={`${label}-${idx}`}
                aria-hidden={idx >= MARQUEE_BOTTOM.length}
                className="flex shrink-0 items-center gap-8 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm"
              >
                <span>{label}</span>
                <span className="h-1 w-1 rounded-full bg-zinc-400 dark:bg-zinc-600" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Qog'oz daftar va Nasiya Daftar solishtirmasi */}
      <ComparisonSection />

      {/* 4. Sticky Interaktiv Scroll Hikoyasi (4 bosqichning barchasi interaktiv) */}
      <section id="scroll-story" className="relative scroll-mt-16 overflow-hidden py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="bg-ledger-grid mask-fade-edges pointer-events-none absolute inset-0 opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[10%] top-24 h-80 w-80 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <span className="inline-flex rounded-full border border-zinc-200 bg-canvasLight px-3 py-1 text-xs font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-surfaceDark dark:text-zinc-300">
              Bosqichma-bosqich
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              Pastga aylantiring va har bir bosqichni sinab ko‘ring
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
              Scroll qilganingiz sari o‘ngdagi ekran yangilanadi — ichidagi tugmalar ham jonli ishlaydi.
            </p>
          </div>

          <div ref={storyRef} className="mt-12 grid items-start gap-10 lg:grid-cols-12">
            {/* Chap ustun */}
            <div className="space-y-4 lg:col-span-5 lg:space-y-28 lg:py-10">
            {STORY_STEPS.map((item, idx) => {
              const isActive = activeStage === idx;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  className={`block w-full border-l-2 py-3 pl-5 text-left transition-all duration-200 ${
                    isActive
                      ? 'border-primary opacity-100'
                      : 'border-zinc-200 opacity-50 hover:opacity-80 dark:border-zinc-800'
                  }`}
                >
                  <span className="text-xs font-bold text-primary">{item.num}</span>
                  <h3 className="mt-1 text-lg font-bold text-zinc-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.text}
                  </p>
                </button>
              );
            })}
          </div>

          {/* O'ng ustun: Sticky qotirilgan interaktiv ekran */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <div className="flex gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-surfaceDark sm:p-7">
              <div
                aria-hidden="true"
                className="hidden w-1 shrink-0 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800 sm:block"
              >
                <motion.div
                  style={{ scaleY: storyScaleY }}
                  className="h-full w-full origin-top rounded-full bg-primary"
                />
              </div>

              <div className="min-h-[280px] flex-1">
                <AnimatePresence mode="wait">
                  {activeStage === 0 && (
                    <motion.div
                      key="stage-0"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary">01 · Mijoz kartasi</span>
                        <div className="flex gap-1.5">
                          {SAMPLE_CLIENTS.map((client, cIdx) => (
                            <button
                              key={client.name}
                              type="button"
                              onClick={() => setSampleClientIdx(cIdx)}
                              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                sampleClientIdx === cIdx
                                  ? 'bg-forest text-white dark:bg-primary'
                                  : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                              }`}
                            >
                              {client.name.split(' ')[0]}
                            </button>
                          ))}
                        </div>
                      </div>
                      <h4 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Mijoz ma’lumotini tanlab ko‘ring
                      </h4>
                      <motion.div
                        key={sampleClientIdx}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                        className="space-y-2.5 rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark"
                      >
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-500 dark:text-zinc-400">Ism:</span>
                          <span className="font-semibold text-zinc-900 dark:text-white">
                            {SAMPLE_CLIENTS[sampleClientIdx].name}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-500 dark:text-zinc-400">Telefon:</span>
                          <span className="font-semibold text-zinc-900 dark:text-white">
                            {SAMPLE_CLIENTS[sampleClientIdx].phone}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-500 dark:text-zinc-400">Izoh:</span>
                          <span className="text-zinc-700 dark:text-zinc-300">
                            {SAMPLE_CLIENTS[sampleClientIdx].note}
                          </span>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}

                  {activeStage === 1 && (
                    <motion.div
                      key="stage-1"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <span className="text-xs font-bold text-primary">02 · Nasiya summasi</span>
                      <h4 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Qarz summasini tanlab ko‘ring
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {PRESET_AMOUNTS.map((sum) => (
                          <motion.button
                            key={sum}
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            onClick={() => {
                              setSampleDebtSum(sum);
                              setSimPaid((prev) => Math.min(prev, sum));
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                              sampleDebtSum === sum
                                ? 'bg-forest text-white dark:bg-primary'
                                : 'border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                            }`}
                          >
                            {formatMoney(sum)}
                          </motion.button>
                        ))}
                      </div>
                      <div className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-zinc-900 dark:text-white">
                              {SAMPLE_CLIENTS[sampleClientIdx].name}
                            </p>
                            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                              Un, yog‘, choy · Muddat: 25-dekabr
                            </p>
                          </div>
                          <span className="tabular-nums text-lg font-extrabold text-zinc-900 dark:text-white">
                            <AnimatedNumber value={sampleDebtSum} />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeStage === 2 && (
                    <motion.div
                      key="stage-2"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <span className="text-xs font-bold text-primary">
                        03 · Bo‘lib to‘lash (surib yoki bosib sinang)
                      </span>
                      <div className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-zinc-900 dark:text-white">
                            {SAMPLE_CLIENTS[sampleClientIdx].name}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                              simRemaining === 0
                                ? 'bg-emerald-100 text-primaryDark dark:bg-emerald-950 dark:text-emerald-300'
                                : clampedPaid > 0
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}
                          >
                            {simRemaining === 0
                              ? 'To‘langan'
                              : clampedPaid > 0
                              ? 'Qisman to‘langan'
                              : 'To‘lanmagan'}
                          </span>
                        </div>

                        <div className="tabular-nums mt-3 flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                          <span>
                            To‘landi: <AnimatedNumber value={clampedPaid} />
                          </span>
                          <span className="font-bold text-zinc-900 dark:text-white">
                            Qoldi: <AnimatedNumber value={simRemaining} />
                          </span>
                        </div>

                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                          <motion.div
                            animate={{ width: `${simPercent}%` }}
                            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                            className="h-full rounded-full bg-primary"
                          />
                        </div>

                        <label htmlFor="demoPayRange" className="sr-only">
                          To‘lov miqdori slayderi
                        </label>
                        <input
                          id="demoPayRange"
                          type="range"
                          min={0}
                          max={simTotal}
                          step={25000}
                          value={clampedPaid}
                          onChange={(e) => setSimPaid(Number(e.target.value))}
                          className="mt-3 w-full accent-primary cursor-pointer"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          type="button"
                          disabled={simRemaining === 0}
                          onClick={() => setSimPaid((prev) => Math.min(simTotal, prev + 50000))}
                          className="rounded-lg bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-primaryDark disabled:opacity-40 dark:bg-primary"
                        >
                          +50 000 so‘m to‘lash
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          type="button"
                          disabled={simRemaining === 0}
                          onClick={() => setSimPaid(simTotal)}
                          className="rounded-lg border border-zinc-200 px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                          To‘liq yopish
                        </motion.button>
                        <button
                          type="button"
                          onClick={() => setSimPaid(0)}
                          className="px-2 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
                        >
                          Qayta
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {activeStage === 3 && (
                    <motion.div
                      key="stage-3"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-4"
                    >
                      <span className="text-xs font-bold text-primary">04 · Telegram bot</span>
                      <h4 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Eslatma xabarini yuborib ko‘ring
                      </h4>
                      <div className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark">
                        <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                          Nasiya Daftar Bot
                        </p>
                        <p className="mt-2 rounded-lg bg-white p-3 text-xs leading-relaxed text-zinc-700 shadow-sm dark:bg-surfaceDark dark:text-zinc-200">
                          Assalomu alaykum, {SAMPLE_CLIENTS[sampleClientIdx].name.split(' ')[0]}!
                          Do‘kondagi joriy nasiya qoldig‘ingiz:{' '}
                          <strong>{formatMoney(simRemaining || 150000)}</strong>. Qaytarish sanasi:
                          25-dekabr.
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          type="button"
                          onClick={() => {
                            setBotSentDemo(true);
                            setTimeout(() => setBotSentDemo(false), 2600);
                          }}
                          className="rounded-lg bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-primaryDark dark:bg-primary"
                        >
                          Test eslatma yuborish
                        </motion.button>
                        <AnimatePresence>
                          {botSentDemo && (
                            <motion.span
                              initial={{ opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0 }}
                              className="text-xs font-semibold text-primary"
                            >
                              Telegramga yetkazildi ✓
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* 5. Telegram Bot bilan jonli ishlash */}
      <TelegramInteractiveSection />

      {/* 6. Ikkala rol uchun qulay ko'rinish */}
      <section className="relative overflow-hidden border-t border-zinc-200 bg-canvasLight py-14 dark:border-zinc-800/80 dark:bg-[#080B0A] sm:py-20">
        <div aria-hidden="true" className="bg-dot-matrix mask-fade-edges pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-surfaceDark sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-zinc-100 pb-4 dark:border-zinc-800 sm:flex-row sm:items-center">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
              Sotuvchi va Mijoz uchun alohida kabinet
            </h2>
            <div className="flex gap-5">
              {[
                { id: 'seller', label: 'Sotuvchi' },
                { id: 'customer', label: 'Mijoz' },
              ].map((tab) => {
                const active = roleView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRoleView(tab.id)}
                    className={`relative pb-1.5 text-sm font-semibold transition-colors ${
                      active
                        ? 'text-zinc-900 dark:text-white'
                        : 'text-zinc-400 hover:text-zinc-700 dark:text-zinc-500'
                    }`}
                  >
                    {tab.label}
                    {active && (
                      <motion.span
                        layoutId="roleToggleLine"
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
              key={roleView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="mt-5 grid gap-4 sm:grid-cols-3"
            >
              {(roleView === 'seller'
                ? [
                    {
                      title: 'Mijozlar bazasi',
                      desc: 'Ism yoki telefon bo‘yicha tez qidirish, holat filtri va tahrirlash.',
                    },
                    {
                      title: 'Bo‘lib to‘lash',
                      desc: 'Har bir to‘lov kiritilganda qoldiq va foiz avtomatik hisoblanadi.',
                    },
                    {
                      title: 'Telegram /qarzdorlar',
                      desc: 'Do‘kon egasi botda faol qarzdorlar ro‘yxatini ko‘ra oladi.',
                    },
                  ]
                : [
                    {
                      title: 'Barcha do‘konlar bir joyda',
                      desc: 'Telefon raqamingiz yozilgan barcha do‘konlardagi qarzlaringiz chiqadi.',
                    },
                    {
                      title: 'Ochiq to‘lov tarixi',
                      desc: 'Qancha to‘laganingiz va qancha qolgani aniq foiz bilan ko‘rinadi.',
                    },
                    {
                      title: 'Telegram /qarzim',
                      desc: 'Botga ulanganingizda eslatma va qarz holatini oson tekshirasiz.',
                    },
                  ]
              ).map((card) => (
                <motion.div
                  key={card.title}
                  whileHover={{ y: -3 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark"
                >
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{card.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {card.desc}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 7. Ko'p so'raladigan savollar */}
      <FaqSection />

      {/* 8. Yakuniy Kirish / Ro'yxatdan o'tish bo'limi */}
      <section id="boshlash" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-20 pt-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35 }}
          className="relative overflow-hidden rounded-3xl bg-forest p-6 text-white dark:border dark:border-emerald-900/70 dark:bg-[#0D1E17] sm:p-12"
        >
          <div
            aria-hidden="true"
            className="bg-ledger-grid-dark mask-fade-edges pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full border border-emerald-400/15"
          />
          <div className="relative z-10">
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
          </div>
        </motion.div>
      </section>

      {/* 9. Pastki qism (Footer) */}
      <LandingFooter user={user} />

      {/* Tepaga qaytish tugmasi */}
      <AnimatePresence>
        {showTopBtn && (
          <motion.button
            initial={{ opacity: 0, y: 14, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.9 }}
            whileHover={{ scale: 1.06 }}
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
