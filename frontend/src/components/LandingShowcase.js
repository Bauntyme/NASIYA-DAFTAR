'use client';

import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { warmBackend } from '../lib/api';
import { getHomeRouteForRole } from '../lib/routes';
import AnimatedNumber from './AnimatedNumber';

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

const SCROLL_ROW_TOP = [
  'Oziq-ovqat do‘konlari',
  'Mini-marketlar',
  'Xo‘jalik mollari',
  'Qurilish mollari',
  'Dorixonalar',
  'Savdo nuqtalari',
];

const SCROLL_ROW_BOTTOM = [
  'Tezkor qidiruv va filtr',
  'Sotuvchi va Mijoz kabineti',
  'Qisman to‘lov hisobi',
  'Telegram /qarzim buyrug‘i',
  'Muddati o‘tganlar ro‘yxati',
  'Telefon va kompyuterga mos',
];

export default function LandingShowcase({ user }) {
  const [activeStage, setActiveStage] = useState(0);
  const [simPaid, setSimPaid] = useState(100000);
  const [roleView, setRoleView] = useState('seller');
  const [showTopBtn, setShowTopBtn] = useState(false);

  const simTotal = 250000;
  const simRemaining = Math.max(0, simTotal - simPaid);
  const simPercent = Math.round((simPaid / simTotal) * 100);

  const heroCardsRef = useRef(null);
  const storyRef = useRef(null);
  const trackRef = useRef(null);

  const { scrollY, scrollYProgress } = useScroll();
  const topProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  // Hero ikkita oynasi scroll qilganda yonlarga silliq siljishi
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroCardsRef,
    offset: ['start end', 'end start'],
  });
  const leftCardY = useTransform(heroScroll, [0, 0.5, 1], [24, 0, -18]);
  const leftCardX = useTransform(heroScroll, [0, 0.5, 1], [12, 0, -12]);
  const rightCardY = useTransform(heroScroll, [0, 0.5, 1], [36, 0, -28]);
  const rightCardX = useTransform(heroScroll, [0, 0.5, 1], [-12, 0, 12]);

  // Sticky scroll hikoyasi (4 bosqichni scroll foiziga bog'lash)
  const { scrollYProgress: storyProgress } = useScroll({
    target: storyRef,
    offset: ['start center', 'end center'],
  });
  const storyScaleY = useSpring(storyProgress, { stiffness: 200, damping: 30 });

  // G'ildirak bilan chap-o'ngga yuruvchi ikki qator
  const { scrollYProgress: trackProgress } = useScroll({
    target: trackRef,
    offset: ['start end', 'end start'],
  });
  const trackLeftX = useTransform(trackProgress, [0, 1], [50, -150]);
  const trackRightX = useTransform(trackProgress, [0, 1], [-150, 50]);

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

  return (
    <div className="overflow-x-clip">
      {/* Yuqoridagi scroll chizig'i */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: topProgress }}
        className="fixed left-0 right-0 top-0 z-50 h-0.5 origin-left bg-primary"
      />

      {/* 1. Bosh ekran — Kirish va ro'yxatdan o'tish kartalari pastda */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-zinc-900 dark:text-white sm:text-5xl lg:text-6xl"
          >
            Do‘kon nasiyasi uchun tartibli daftar.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg"
          >
            Qarz yozish, bo‘lib to‘lash va Telegramda eslatish — ortiqcha murakkabliksiz, telefonda
            ham, kompyuterda ham tez ishlaydi.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-4"
          >
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => scrollToSection('scroll-story')}
              className="inline-flex items-center gap-2 rounded-xl bg-forest px-6 py-3.5 text-sm font-semibold text-white hover:bg-primaryDark dark:bg-primary"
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
                className="text-sm font-semibold text-zinc-600 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
              >
                Kirish yoki ro‘yxatdan o‘tish
              </button>
            )}
          </motion.div>
        </div>

        {/* Scroll qilganda yonlarga ochiladigan ikkita ekran namunasi */}
        <div
          ref={heroCardsRef}
          className="mx-auto mt-14 grid max-w-5xl items-start gap-6 md:grid-cols-12"
        >
          <motion.div
            style={{ y: leftCardY, x: leftCardX }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-surfaceDark md:col-span-7"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 bg-canvasLight px-5 py-3 dark:border-zinc-800 dark:bg-zinc-900/60">
              <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                Sotuvchi daftari
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">Namuna ko‘rinish</span>
            </div>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {[
                { name: 'Otabek Tursunov', item: 'Un, yog‘, shakar', sum: '250 000 so‘m', tag: 'Faol' },
                { name: 'Dilnoza Karimova', item: 'Sut, non, choy', sum: '85 000 so‘m', tag: 'Qisman' },
                { name: 'Sardor Alimov', item: 'Xo‘jalik mollari', sum: '0 so‘m', tag: 'Yopilgan' },
              ].map((row) => (
                <div key={row.name} className="flex items-center justify-between px-5 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">{row.name}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{row.item}</p>
                  </div>
                  <div className="text-right">
                    <p className="tabular-nums text-sm font-bold text-zinc-900 dark:text-white">
                      {row.sum}
                    </p>
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      {row.tag}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            style={{ y: rightCardY, x: rightCardX }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24 }}
            className="rounded-2xl border border-zinc-200 bg-forest p-5 text-white dark:border-emerald-900/60 dark:bg-[#0D1E17] md:col-span-5"
          >
            <p className="text-xs font-semibold text-emerald-400">Mijoz kabineti va Telegram</p>
            <p className="mt-2 text-lg font-bold leading-snug">
              Xaridor ham o‘z telefonidan qancha qarzi qolganini ko‘rib turadi.
            </p>
            <div className="mt-4 rounded-xl bg-white/10 p-3.5 text-xs leading-relaxed text-zinc-200">
              “Assalomu alaykum! Do‘kondagi joriy nasiya qoldig‘ingiz: 85 000 so‘m.”
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Scroll g'ildiragiga bog'liq siljiydigan ikki qator */}
      <section
        ref={trackRef}
        aria-label="Qulayliklar"
        className="border-y border-zinc-200 bg-white py-5 dark:border-zinc-800 dark:bg-surfaceDark"
      >
        <div className="overflow-hidden">
          <motion.div style={{ x: trackLeftX }} className="flex w-max items-center gap-6 px-4">
            {[...SCROLL_ROW_TOP, ...SCROLL_ROW_TOP].map((label, idx) => (
              <span
                key={`${label}-${idx}`}
                className="flex shrink-0 items-center gap-6 text-sm font-bold tracking-tight text-zinc-800 dark:text-zinc-200 sm:text-base"
              >
                <span>{label}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
            ))}
          </motion.div>
        </div>

        <div className="mt-3 overflow-hidden">
          <motion.div style={{ x: trackRightX }} className="flex w-max items-center gap-6 px-4">
            {[...SCROLL_ROW_BOTTOM, ...SCROLL_ROW_BOTTOM].map((label, idx) => (
              <span
                key={`${label}-${idx}`}
                className="flex shrink-0 items-center gap-6 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm"
              >
                <span>{label}</span>
                <span className="h-1 w-1 rounded-full bg-zinc-400 dark:bg-zinc-600" />
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 3. Sticky Interaktiv Scroll Hikoyasi (pastga aylantirganda o'ng oyna o'zgaradi) */}
      <section id="scroll-story" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
            Qanday ishlashini pastga aylantirib ko‘ring
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
            Har bir bosqichga tushganingizda o‘ngdagi ekran o‘sha holatga o‘tadi (yoki bosqichni
            o‘zingiz bosing).
          </p>
        </div>

        <div ref={storyRef} className="mt-10 grid items-start gap-10 lg:grid-cols-12">
          {/* Chap ustun: Scroll bosqichlari */}
          <div className="space-y-4 lg:col-span-5 lg:space-y-20 lg:py-8">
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
              {/* Chapda vertical scroll progress chizig'i */}
              <div
                aria-hidden="true"
                className="hidden w-1 shrink-0 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800 sm:block"
              >
                <motion.div
                  style={{ scaleY: storyScaleY }}
                  className="h-full w-full origin-top rounded-full bg-primary"
                />
              </div>

              <div className="min-h-[260px] flex-1">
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
                      <span className="text-xs font-bold text-primary">01 · Yangi mijoz</span>
                      <h4 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Mijoz ma’lumoti bazaga saqlanadi
                      </h4>
                      <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark">
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-500 dark:text-zinc-400">Ism:</span>
                          <span className="font-semibold text-zinc-900 dark:text-white">
                            Otabek Tursunov
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-500 dark:text-zinc-400">Telefon:</span>
                          <span className="font-semibold text-zinc-900 dark:text-white">
                            +998 90 123 45 67
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-500 dark:text-zinc-400">Izoh:</span>
                          <span className="text-zinc-700 dark:text-zinc-300">Doimiy xaridor</span>
                        </div>
                      </div>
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
                      <span className="text-xs font-bold text-primary">02 · Nasiya yozish</span>
                      <h4 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Summa va qaytarish muddati kiritiladi
                      </h4>
                      <div className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-zinc-900 dark:text-white">
                              Un, yog‘, choy
                            </p>
                            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                              Qaytarish sanasi: 25-dekabr
                            </p>
                          </div>
                          <span className="tabular-nums text-lg font-extrabold text-zinc-900 dark:text-white">
                            250 000 so‘m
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
                        03 · Bo‘lib to‘lash (sinab ko‘ring)
                      </span>
                      <div className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-zinc-900 dark:text-white">
                            Otabek Tursunov
                          </span>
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

                        <div className="tabular-nums mt-3 flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                          <span>
                            To‘landi: <AnimatedNumber value={simPaid} />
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
                        Xaridor telefoni botga ulansa, xabar darhol boradi
                      </h4>
                      <div className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark">
                        <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                          Nasiya Daftar Bot
                        </p>
                        <p className="mt-2 rounded-lg bg-white p-3 text-xs leading-relaxed text-zinc-700 shadow-sm dark:bg-surfaceDark dark:text-zinc-200">
                          Assalomu alaykum, Otabek! Do‘kondagi joriy nasiya qoldig‘ingiz:{' '}
                          <strong>150 000 so‘m</strong>. Qaytarish sanasi: 25-dekabr.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Ikkala rol uchun qulay ko'rinish */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-surfaceDark sm:p-8">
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
                <div
                  key={card.title}
                  className="rounded-xl border border-zinc-200 bg-canvasLight p-4 dark:border-zinc-800 dark:bg-canvasDark"
                >
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{card.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {card.desc}
                  </p>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 5. Yakuniy Kirish / Ro'yxatdan o'tish bo'limi */}
      <section id="boshlash" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-20 pt-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35 }}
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
