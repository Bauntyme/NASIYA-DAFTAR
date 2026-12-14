'use client';

import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { warmBackend } from '../lib/api';
import { getHomeRouteForRole } from '../lib/routes';
import AnimatedNumber from './AnimatedNumber';

const HERO_WORDS = [
  'oziq-ovqat do‘koni',
  'mini-market',
  'xo‘jalik mollari',
  'savdo nuqtasi',
];

const MARKET_TAGS = [
  'Oziq-ovqat do‘konlari',
  'Qisman to‘lov hisobi',
  'Mijoz telefonidan kiradi',
  'Telegram eslatma',
  'Tezkor qidiruv',
  'Qoldiq avtomatik ayiriladi',
];

const ACTION_TAGS = [
  'Sotuvchi kabineti',
  'Mijoz kabineti',
  'Muddati o‘tganlar nazorati',
  'Telefon va kompyuterga mos',
  'Aniq sana va izohlar',
  'Qog‘oz daftarsiz tartib',
];

const PREVIEW_TABS = [
  { id: 'seller', label: 'Sotuvchi' },
  { id: 'customer', label: 'Mijoz' },
  { id: 'bot', label: 'Telegram bot' },
];

export default function LandingShowcase({ user }) {
  const [wordIndex, setWordIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('seller');
  const [simPaid, setSimPaid] = useState(150000);

  const simTotal = 300000;
  const simRemaining = Math.max(0, simTotal - simPaid);
  const simPercent = Math.round((simPaid / simTotal) * 100);

  const heroPreviewRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const kineticX = useTransform(scrollYProgress, [0, 1], ['4%', '-14%']);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroPreviewRef,
    offset: ['start end', 'end start'],
  });
  const cardLeftY = useTransform(heroScroll, [0, 1], [18, -22]);
  const cardCenterY = useTransform(heroScroll, [0, 1], [6, -34]);
  const cardRightY = useTransform(heroScroll, [0, 1], [22, -16]);

  useEffect(() => {
    warmBackend();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % HERO_WORDS.length);
    }, 2400);

    return () => clearInterval(timer);
  }, []);

  function scrollToSection(sectionId) {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <div className="overflow-x-hidden">
      {/* Yuqoridagi Framer Motion scroll chizig'i */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed left-0 right-0 top-0 z-50 h-1 origin-left bg-gradient-to-r from-primary to-emerald-400"
      />

      {/* 1. Kirish va ro'yxatdan o'tish tugmalari chiqishidan oldingi asosiy sahna */}
      <section className="mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-center px-4 pb-12 pt-12 sm:px-6 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-primaryDark dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            Do‘kon va xaridorlar uchun
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl"
          >
            Qog‘oz daftarsiz{' '}
            <span className="inline-flex min-h-[1.25em] items-center justify-center align-bottom">
              <AnimatePresence mode="wait">
                <motion.span
                  key={wordIndex}
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -14, scale: 0.96 }}
                  transition={{ duration: 0.28 }}
                  className="mx-1 inline-block rounded-2xl bg-emerald-100 px-3.5 py-0.5 text-primaryDark dark:bg-emerald-950 dark:text-emerald-300"
                >
                  {HERO_WORDS[wordIndex]}
                </motion.span>
              </AnimatePresence>
            </span>{' '}
            uchun nasiya hisobi
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg"
          >
            Qarz yozish, to‘lovlarni ayirish va mijozga Telegramda eslatish — barchasi bitta sahifada.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => scrollToSection('qanday-ishlaydi')}
              className="btn-shine inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 hover:bg-primaryDark"
            >
              <span>Qanday ishlashini ko‘rish</span>
              <span aria-hidden="true" className="scroll-cue inline-block">
                ↓
              </span>
            </motion.button>

            {user ? (
              <Link
                href={getHomeRouteForRole(user.role)}
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-300 bg-white px-6 py-3.5 text-sm font-semibold text-primaryDark hover:bg-emerald-50 dark:border-emerald-700 dark:bg-surfaceDark dark:text-emerald-300"
              >
                Kabinetga o‘tish
              </Link>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => scrollToSection('boshlash')}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-200"
              >
                Ro‘yxatdan o‘tishga o‘tish
              </motion.button>
            )}
          </motion.div>
        </div>

        {/* Scroll bilan siljiydigan va hoverda tekislanadigan jonli kartochkalar */}
        <div ref={heroPreviewRef} className="mx-auto mt-12 grid w-full max-w-4xl gap-4 md:grid-cols-3">
          <motion.div
            style={{ y: cardLeftY }}
            initial={{ opacity: 0, y: 26, rotate: -1.5 }}
            animate={{ opacity: 1, y: 0, rotate: -1.5 }}
            whileHover={{ y: -6, rotate: 0, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Baraka Market</span>
              <span className="rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                Qisman
              </span>
            </div>
            <p className="mt-2 font-bold text-slate-900 dark:text-white">Azizbek Karimov</p>
            <p className="mt-1 text-sm font-semibold text-primary">100 000 so‘m qoldi</p>
          </motion.div>

          <motion.div
            style={{ y: cardCenterY }}
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -8, scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.05 }}
            className="rounded-2xl border border-emerald-300 bg-emerald-50/80 p-4 shadow-md shadow-emerald-600/10 dark:border-emerald-800 dark:bg-emerald-950/40"
          >
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
              <span>To‘lov qismi</span>
              <span className="font-bold text-primaryDark dark:text-emerald-300">67%</span>
            </div>
            <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
              200 000 so‘m to‘landi
            </p>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white dark:bg-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '67%' }}
                transition={{ duration: 0.9, delay: 0.3 }}
                className="h-full rounded-full bg-primary"
              />
            </div>
          </motion.div>

          <motion.div
            style={{ y: cardRightY }}
            initial={{ opacity: 0, y: 26, rotate: 1.5 }}
            animate={{ opacity: 1, y: 0, rotate: 1.5 }}
            whileHover={{ y: -6, rotate: 0, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.1 }}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">Telegram bot</p>
            <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
              Eslatma xabari yuborildi
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Qaytarish sanasi: 20-dekabr
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. Ikki tomonga yurib turuvchi market lentasi */}
      <section
        aria-label="Asosiy qulayliklar"
        className="border-y border-slate-200/80 bg-white/80 py-5 dark:border-slate-800 dark:bg-slate-900/50"
      >
        <div className="marquee-wrap">
          <div className="marquee-track gap-3 px-2">
            {[...MARKET_TAGS, ...MARKET_TAGS].map((label, idx) => (
              <div
                key={`${label}-${idx}`}
                aria-hidden={idx >= MARKET_TAGS.length}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-200"
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        <div className="marquee-wrap mt-3">
          <div className="marquee-track-reverse gap-3 px-2">
            {[...ACTION_TAGS, ...ACTION_TAGS].map((label, idx) => (
              <div
                key={`${label}-${idx}`}
                aria-hidden={idx >= ACTION_TAGS.length}
                className="shrink-0 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-white shadow-sm"
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scrollga bog'langan harakatlanuvchi katta yozuv (scroll parallax) */}
      <div aria-hidden="true" className="overflow-hidden py-6 select-none">
        <motion.p
          style={{ x: kineticX }}
          className="whitespace-nowrap text-center text-3xl font-black tracking-tight text-slate-200/80 dark:text-slate-800/70 sm:text-5xl"
        >
          QOG‘OZ DAFTARSIZ • ANIQ QOLDIQ • TELEGRAM ESLATMA • TEZ QIDIRUV • SHAFFOF HISOB
        </motion.p>
      </div>

      {/* 3. Qog'oz daftar vs Nasiya Daftar (whileInView chapdan va o'ngdan) */}
      <section id="qanday-ishlaydi" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            Qog‘oz daftar va Nasiya Daftar farqi
          </h2>
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            Oddiy savdoda har kuni uchraydigan muammolar uchun qulay yechim.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -36 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            whileHover={{ y: -4 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-surfaceDark sm:p-8"
          >
            <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Qog‘oz daftar
            </span>
            <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
              An’anaviy usul
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <li>Daftar sahifasi yirtilishi yoki yo‘qolishi mumkin</li>
              <li>Qisman to‘lov bo‘lganda qo‘lda ayirishda xato chiqadi</li>
              <li>Mijoz qancha qolganini bilish uchun do‘konga qo‘ng‘iroq qiladi</li>
              <li>Qarzdorlarni bitta-bitta eslatishga vaqt ketadi</li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 36 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            whileHover={{ y: -4 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.06 }}
            className="rounded-3xl border-2 border-emerald-500/40 bg-emerald-50/70 p-6 shadow-sm dark:border-emerald-700/60 dark:bg-emerald-950/30 sm:p-8"
          >
            <span className="inline-block rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
              Nasiya Daftar
            </span>
            <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
              Raqamli hisob
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <li>Barcha mijozlar va yozuvlar bazada saqlanadi</li>
              <li>To‘lov kiritilsa qoldiq va status avtomatik yangilanadi</li>
              <li>Mijoz o‘z raqami bilan kirib qoldiqni ko‘rib turadi</li>
              <li>Telegram bot orqali bir bosishda eslatma ketadi</li>
            </ul>
          </motion.div>
        </div>
      </section>

      {/* 4. Framer Motion layoutId tablari + Jonli sinov simulyatori */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-surfaceDark sm:p-10"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                Har bir tomon uchun qulay ekran
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Bo‘limni tanlab ko‘rinishini va jonli hisobini sinab ko‘ring.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Tizim bo‘limlari"
              className="flex flex-wrap gap-1.5 rounded-2xl bg-slate-100 p-1.5 dark:bg-slate-900"
            >
              {PREVIEW_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="landingTabPill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-primary shadow-sm"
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
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mt-7 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60 sm:p-7"
            >
              {activeTab === 'seller' && (
                <div className="grid gap-6 md:grid-cols-2 md:items-center">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Sotuvchi kabineti — jonli sinov
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Pastdagi tugmalarni bosib ko‘ring: to‘lov kiritilganda qoldiq summa, foiz va
                      holat bir zumda avtomatik o‘zgaradi.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        disabled={simRemaining === 0}
                        onClick={() => setSimPaid((prev) => Math.min(simTotal, prev + 50000))}
                        className="rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-primaryDark disabled:opacity-40"
                      >
                        +50 000 so‘m to‘lov
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        disabled={simRemaining === 0}
                        onClick={() => setSimPaid(simTotal)}
                        className="rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-primaryDark hover:bg-emerald-50 disabled:opacity-40 dark:border-emerald-800 dark:bg-surfaceDark dark:text-emerald-300"
                      >
                        To‘liq yopish
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={() => setSimPaid(0)}
                        className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-200"
                      >
                        Boshidan
                      </motion.button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Baraka Market</p>
                        <p className="font-bold text-slate-900 dark:text-white">Azizbek Karimov</p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          simRemaining === 0
                            ? 'bg-emerald-100 text-primaryDark dark:bg-emerald-950 dark:text-emerald-300'
                            : simPaid > 0
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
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
                      <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                        <span>
                          To‘landi: <AnimatedNumber value={simPaid} />
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          Qoldi: <AnimatedNumber value={simRemaining} />
                        </span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <motion.div
                          animate={{ width: `${simPercent}%` }}
                          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                          className="h-full rounded-full bg-primary"
                        />
                      </div>
                      <p className="mt-2 text-right text-[11px] font-semibold text-primary">
                        {simPercent}%
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'customer' && (
                <div className="grid gap-6 md:grid-cols-2 md:items-center">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Mijoz kabineti
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Xaridor o‘z telefon raqami bilan ro‘yxatdan o‘tib, qaysi do‘konda qancha qarzi
                      borligini istalgan vaqtda tekshiradi.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Baraka Market</p>
                        <p className="font-bold text-slate-900 dark:text-white">Ro‘zg‘or mahsulotlari</p>
                      </div>
                      <span className="text-sm font-bold text-primary">120 000 so‘m</span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Oila Market</p>
                        <p className="font-bold text-slate-900 dark:text-white">Avvalgi nasiya</p>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                        To‘langan
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'bot' && (
                <div className="grid gap-6 md:grid-cols-2 md:items-center">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Telegram bot eslatmalari
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Mijoz botga ulansa, sotuvchi bir tugma bilan aniq summa va muddatni
                      Telegramdan yuboradi.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm dark:border-emerald-900 dark:bg-surfaceDark">
                    <p className="border-b border-slate-100 pb-2 text-sm font-bold text-slate-900 dark:border-slate-800 dark:text-white">
                      Nasiya Daftar Bot
                    </p>
                    <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-emerald-950/50 dark:text-slate-200">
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

      {/* 5. Qisqa 3 qadam */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              step: '1-qadam',
              title: 'Hisob oching',
              text: 'Do‘kon egasi Sotuvchi, xaridor esa Mijoz bo‘lib email orqali tasdiqlaydi.',
            },
            {
              step: '2-qadam',
              title: 'Qarzlarni kiriting',
              text: 'Mijoz ismi, telefoni, summa va qaytarish muddatini yozib boring.',
            },
            {
              step: '3-qadam',
              title: 'Telegramda eslating',
              text: 'Ulangan mijozlarga eslatma bir bosishda Telegramga boradi.',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              whileHover={{ y: -5, scale: 1.01 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24, delay: idx * 0.06 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-surfaceDark"
            >
              <span className="inline-block rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                {item.step}
              </span>
              <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6. Scroll oxiridagi Kirish / Ro'yxatdan o'tish qismi */}
      <section id="boshlash" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 pt-8 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: 'spring', stiffness: 240, damping: 24 }}
          className="rounded-3xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-50 via-white to-emerald-50/70 p-6 shadow-md dark:border-emerald-800/60 dark:from-slate-900 dark:via-surfaceDark dark:to-emerald-950/30 sm:p-10"
        >
          {user ? (
            <div className="mx-auto max-w-xl text-center">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                Xush kelibsiz, {user.name}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Davom etish uchun shaxsiy kabinetingizga o‘ting.
              </p>
              <div className="mt-6">
                <Link
                  href={getHomeRouteForRole(user.role)}
                  className="btn-shine inline-flex items-center justify-center rounded-2xl bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-primaryDark"
                >
                  Kabinetga kirish
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="mx-auto max-w-2xl text-center">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
                  Endi boshlashingiz mumkin
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                  O‘zingizga mos bo‘limni tanlab ro‘yxatdan o‘ting yoki tizimga kiring.
                </p>
              </div>

              <div className="mt-8 grid gap-5 md:grid-cols-2">
                <motion.div
                  whileHover={{ y: -5, scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="flex flex-col justify-between rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm dark:border-emerald-800/70 dark:bg-slate-950/70"
                >
                  <div>
                    <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                      Do‘kon uchun
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                      Sotuvchi sifatida ro‘yxatdan o‘tish
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      Mijozlar qo‘shing, qarz va to‘lovlarni yuriting, Telegram orqali eslatma
                      yuboring.
                    </p>
                  </div>
                  <Link
                    href="/register?role=user"
                    className="btn-shine mt-6 inline-flex items-center justify-center rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primaryDark"
                  >
                    Sotuvchi bo‘lib boshlash
                  </Link>
                </motion.div>

                <motion.div
                  whileHover={{ y: -5, scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-950/70"
                >
                  <div>
                    <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Xaridor uchun
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                      Mijoz sifatida ro‘yxatdan o‘tish
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      Telefon raqamingiz orqali kirib, do‘konlardagi nasiya qoldig‘ingizni kuzating.
                    </p>
                  </div>
                  <Link
                    href="/register?role=customer"
                    className="mt-6 inline-flex items-center justify-center rounded-2xl border-2 border-primary bg-white px-5 py-3 text-sm font-semibold text-primaryDark hover:bg-emerald-50 dark:bg-surfaceDark dark:text-emerald-300 dark:hover:bg-slate-800"
                  >
                    Mijoz bo‘lib ro‘yxatdan o‘tish
                  </Link>
                </motion.div>
              </div>

              <div className="mt-7 text-center">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-200"
                >
                  Akkauntingiz bormi? Kirish
                </Link>
              </div>
            </div>
          )}
        </motion.div>
      </section>
    </div>
  );
}
