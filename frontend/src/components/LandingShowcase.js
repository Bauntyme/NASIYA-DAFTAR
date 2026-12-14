'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { getHomeRouteForRole } from '../lib/routes';

const HERO_WORDS = [
  'Oziq-ovqat do‘koni',
  'Mini-market',
  'Xo‘jalik mollari',
  'Savdo nuqtasi',
];

const TOP_MARQUEE_ITEMS = [
  { tag: 'Market', text: 'Oziq-ovqat do‘konlari — tezkor nasiya yozish' },
  { tag: 'Tezlik', text: 'Qisman to‘lov kiritilsa qoldiq o‘zi ayiriladi' },
  { tag: 'Mijoz', text: 'Xaridor telefonidan o‘z qarzini ko‘radi' },
  { tag: 'Bot', text: 'Telegram orqali bir bosishda eslatma' },
  { tag: 'Tartib', text: 'Yo‘qolgan daftar sahifalari endi bo‘lmaydi' },
  { tag: 'Qidiruv', text: 'Mijoz ismi yoki raqami bilan darhol topish' },
];

const BOTTOM_MARQUEE_ITEMS = [
  'Qog‘ozsiz hisob',
  'Sotuvchi va Mijoz kabineti',
  '24/7 telefon va kompyuterdan kirish',
  'To‘lov tarixi saqlanadi',
  'Muddat eslatmasi Telegramda',
  'Ochiq va shaffof qoldiq',
];

const SHOWCASE_TABS = [
  { id: 'seller', label: 'Sotuvchi paneli' },
  { id: 'customer', label: 'Mijoz kabineti' },
  { id: 'bot', label: 'Telegram bot' },
];

function ScrollReveal({ children, className = '', variant = 'reveal', delayMs = 0 }) {
  const boxRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = boxRef.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0] && entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`${variant} ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

function CountUp({ target, suffix = '' }) {
  const numRef = useRef(null);
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const node = numRef.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setStarted(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0] && entries[0].isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return undefined;

    let frameId = null;
    const duration = 850;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    }

    frameId = requestAnimationFrame(step);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [started, target]);

  return (
    <span ref={numRef}>
      {value}
      {suffix}
    </span>
  );
}

export default function LandingShowcase({ user }) {
  const [wordIndex, setWordIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('seller');
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % HERO_WORDS.length);
    }, 2400);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function handleScroll() {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setScrollPercent(0);
        return;
      }
      const next = Math.min(100, Math.max(0, (window.scrollY / total) * 100));
      setScrollPercent(Math.round(next));
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  function scrollToSection(sectionId) {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <div className="overflow-x-hidden">
      {/* Yuqoridagi scroll progress chizig'i */}
      <div
        aria-hidden="true"
        className="fixed left-0 top-0 z-50 h-1 bg-slate-200/40 dark:bg-slate-800/40"
        style={{ width: '100%' }}
      >
        <div
          className="h-full bg-gradient-to-r from-primary to-emerald-400 transition-[width] duration-150"
          style={{ width: `${scrollPercent}%` }}
        />
      </div>

      {/* 1. Kirish va ro'yxatdan o'tishdan oldingi asosiy animatsiyali bosh ekran */}
      <section className="mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-center px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="fade-up inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-primaryDark dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Do‘konlar va xaridorlar uchun raqamli nasiya tizimi
          </div>

          <h1 className="fade-up stagger-1 mt-6 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
            Qog‘oz daftar o‘rniga{' '}
            <span
              key={wordIndex}
              className="pop-in my-1 inline-block rounded-2xl bg-emerald-100 px-3.5 py-1 text-primaryDark dark:bg-emerald-950 dark:text-emerald-300"
            >
              {HERO_WORDS[wordIndex]}
            </span>{' '}
            uchun aniq hisob
          </h1>

          <p className="fade-up stagger-2 mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            Nasiya yozing, qisman to‘lovlarni avtomatik ayiring, mijozga shaffof kabinet bering va
            Telegram bot orqali bir bosishda eslatma yuboring.
          </p>

          <div className="fade-up stagger-3 mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('qanday-ishlaydi')}
              className="btn-shine inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 hover:bg-primaryDark"
            >
              <span>Tizim bilan tanishish</span>
              <span aria-hidden="true" className="scroll-cue inline-block">
                ↓
              </span>
            </button>

            {user ? (
              <Link
                href={getHomeRouteForRole(user.role)}
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-300 bg-white px-6 py-3.5 text-sm font-semibold text-primaryDark hover:bg-emerald-50 dark:border-emerald-700 dark:bg-surfaceDark dark:text-emerald-300"
              >
                Kabinetga o‘tish →
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => scrollToSection('boshlash')}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-200"
              >
                Darhol boshlash qismiga
              </button>
            )}
          </div>
        </div>

        {/* Dekorativ suzib turuvchi qisqa kartochkalar */}
        <div className="fade-up stagger-4 mx-auto mt-10 grid max-w-4xl gap-3 sm:grid-cols-3">
          <div className="float-slow rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-surfaceDark/90">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Sotuvchi</p>
            <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
              Mijoz va qarzni 5 soniyada kiriting
            </p>
          </div>
          <div className="float-alt rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 shadow-sm backdrop-blur dark:border-emerald-900 dark:bg-emerald-950/40">
            <p className="text-xs font-semibold uppercase tracking-wide text-primaryDark dark:text-emerald-300">
              Mijoz
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
              O‘z telefonidan qancha qolganini ko‘radi
            </p>
          </div>
          <div className="float-slow rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-surfaceDark/90">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Telegram bot
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
              Qarz eslatmasi darhol yetib boradi
            </p>
          </div>
        </div>
      </section>

      {/* 2. Doimiy yurib turuvchi market lentasi (Marquee) */}
      <section aria-label="Imkoniyatlar lentasi" className="border-y border-slate-200/80 bg-white/80 py-5 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="marquee-wrap">
          <div className="marquee-track gap-4 px-2">
            {[...TOP_MARQUEE_ITEMS, ...TOP_MARQUEE_ITEMS].map((item, idx) => (
              <div
                key={`${item.tag}-${idx}`}
                aria-hidden={idx >= TOP_MARQUEE_ITEMS.length}
                className="flex shrink-0 items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-surfaceDark"
              >
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                  {item.tag}
                </span>
                <span className="font-medium text-slate-700 dark:text-slate-200">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="marquee-wrap mt-3">
          <div className="marquee-track-reverse gap-3 px-2">
            {[...BOTTOM_MARQUEE_ITEMS, ...BOTTOM_MARQUEE_ITEMS].map((text, idx) => (
              <div
                key={`${text}-${idx}`}
                aria-hidden={idx >= BOTTOM_MARQUEE_ITEMS.length}
                className="flex shrink-0 items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-white shadow-sm"
              >
                <span aria-hidden="true">✓</span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Scroll bo'lganda chiqadigan taqqoslash: Qog'oz daftar vs Nasiya Daftar */}
      <section id="qanday-ishlaydi" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20">
        <ScrollReveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Nega kerak?
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            Qog‘oz daftar muammolarini bir marta hal qiling
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            Pastga aylantirganingiz sayin eski va yangi usul o‘rtasidagi farq yaqqol ko‘rinadi.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <ScrollReveal variant="reveal-left">
            <div className="card-hover h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-surfaceDark sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                Eski usul
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                Qog‘oz daftar va chatlar
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-red-500" aria-hidden="true">✕</span>
                  <span>Daftar yo‘qolishi, yirtilishi yoki yozuv tushunarsiz bo‘lib qolishi</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-red-500" aria-hidden="true">✕</span>
                  <span>Qisman to‘lov bo‘lganda qo‘lda qayta hisoblashdagi xatolar</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-red-500" aria-hidden="true">✕</span>
                  <span>Mijoz o‘zida qancha qarz qolganini bilmay qayta-qayta so‘raydi</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-red-500" aria-hidden="true">✕</span>
                  <span>Har bir qarzdorga alohida qo‘ng‘iroq qilishga ko‘p vaqt ketadi</span>
                </li>
              </ul>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="reveal-right" delayMs={100}>
            <div className="card-hover h-full rounded-3xl border-2 border-emerald-500/40 bg-emerald-50/70 p-6 shadow-sm dark:border-emerald-700/60 dark:bg-emerald-950/30 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
                Yangi usul
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                Nasiya Daftar platformasi
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-bold text-primary" aria-hidden="true">✓</span>
                  <span>Barcha mijozlar va qarzlar xavfsiz bazada doimiy saqlanadi</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-bold text-primary" aria-hidden="true">✓</span>
                  <span>Qisman to‘lov yozilsa, qoldiq va status avtomatik yangilanadi</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-bold text-primary" aria-hidden="true">✓</span>
                  <span>Mijoz o‘z telefon raqami bilan kirib barcha do‘kon qarzini ko‘radi</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-bold text-primary" aria-hidden="true">✓</span>
                  <span>Telegram bot orqali bir bosishda aniq xabarnoma yuboriladi</span>
                </li>
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Interaktiv bozor ko'rinishi (Tablar orqali almashadigan namuna) */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <ScrollReveal variant="reveal-scale">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-surfaceDark sm:p-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  Interaktiv namuna
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                  Har bir foydalanuvchi uchun alohida qulaylik
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Tizim ko‘rinishlari"
                className="flex flex-wrap gap-2 rounded-2xl bg-slate-100 p-1.5 dark:bg-slate-900"
              >
                {SHOWCASE_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                        isActive
                          ? 'bg-primary text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div key={activeTab} className="pop-in mt-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60 sm:p-7">
              {activeTab === 'seller' && (
                <div className="grid gap-6 md:grid-cols-2 md:items-center">
                  <div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                      Sotuvchi ko‘rinishi (Namuna)
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                      Do‘koningiz qarzlari bir ekranda
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Mijoz qo‘shasiz, mahsulot summasini yozasiz, to‘lov kelganda qisman yoki to‘liq
                      qilib belgilaysiz. Qidiruv va sahifalash katta ro‘yxatlarda ham tez ishlaydi.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Namuna mijoz</p>
                        <p className="font-bold text-slate-900 dark:text-white">Azizbek Karimov</p>
                      </div>
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        Qisman to‘langan
                      </span>
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                        <span>To‘langan qism: 67%</span>
                        <span>Qoldiq: 100 000 so‘m</span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div className="bar-grow h-full w-2/3 rounded-full bg-primary" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'customer' && (
                <div className="grid gap-6 md:grid-cols-2 md:items-center">
                  <div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                      Mijoz kabineti (Namuna)
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                      Qaysi do‘konda qancha qarz — hammasi shaffof
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Xaridor alohida mijoz sifatida ro‘yxatdan o‘tadi va telefon raqami biriktirilgan
                      barcha do‘konlardagi nasiya qoldiqlarini ko‘ra oladi.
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
                        <p className="font-bold text-slate-900 dark:text-white">Avvalgi nasiya yopildi</p>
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
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                      Telegram integratsiya (Namuna)
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                      Eslatma yuborish endi noqulay emas
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Mijoz botda /start bosib telefon raqamini ulaydi. Sotuvchi bir tugmani bossa,
                      bot aniq summa va do‘kon nomini chiroyli qilib yuboradi.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm dark:border-emerald-900 dark:bg-surfaceDark">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                        TG
                      </span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        Nasiya Daftar Bot
                      </span>
                    </div>
                    <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-emerald-950/50 dark:text-slate-200">
                      Assalomu alaykum! <strong>Baraka Market</strong> do‘konidagi joriy nasiya
                      qoldig‘ingiz: <strong>120 000 so‘m</strong>. Qaytarish sanasi yaqinlashmoqda.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 5. Raqamlarda imkoniyatlar (CountUp) */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <ScrollReveal>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="card-hover rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
              <p className="text-3xl font-extrabold text-primary sm:text-4xl">
                <CountUp target={2} suffix=" ta" />
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">Alohida rol</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Sotuvchi va Mijoz kabineti
              </p>
            </div>

            <div className="card-hover rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
              <p className="text-3xl font-extrabold text-primary sm:text-4xl">
                <CountUp target={24} suffix="/7" />
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">Doimiy kirish</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Telefon va kompyuterda mos
              </p>
            </div>

            <div className="card-hover rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
              <p className="text-3xl font-extrabold text-primary sm:text-4xl">
                <CountUp target={100} suffix="%" />
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">Aniq qoldiq</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                To‘lovlardan avtomatik hisob
              </p>
            </div>

            <div className="card-hover rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
              <p className="text-3xl font-extrabold text-primary sm:text-4xl">
                <CountUp target={1} suffix=" klik" />
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">Bot eslatmasi</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Telegramga tez xabar yuborish
              </p>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 6. 3 qadamda boshlash jarayoni */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <ScrollReveal className="text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            3 oddiy qadamda ishga tushing
          </h2>
        </ScrollReveal>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <ScrollReveal delayMs={0}>
            <div className="card-hover h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-sm font-extrabold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                01
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Rolni tanlab kiring
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Do‘kon egasi bo‘lsangiz Sotuvchi, qarzingizni tekshirmoqchi bo‘lsangiz Mijoz
                sifatida hisob oching.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={120}>
            <div className="card-hover h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-sm font-extrabold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                02
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Mijoz va qarz yozing
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Summani va qaytarish muddatini kiriting. Qisman to‘lov bo‘lganda bir tugma bilan
                kamaytiring.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={240}>
            <div className="card-hover h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-surfaceDark">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-sm font-extrabold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                03
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Telegramda eslating
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Bot ulangan xaridorlarga eslatma bir bosishda yetib boradi va to‘lov tezroq qaytadi.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 7. Yakuniy qism: Kirish va Ro'yxatdan o'tish faqat shu scroll oxirida ochiladi */}
      <section id="boshlash" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 pt-8 sm:px-6">
        <ScrollReveal variant="reveal-scale">
          <div className="rounded-3xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-50 via-white to-emerald-50/70 p-6 shadow-md dark:border-emerald-800/60 dark:from-slate-900 dark:via-surfaceDark dark:to-emerald-950/30 sm:p-10">
            {user ? (
              <div className="mx-auto max-w-xl text-center">
                <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                  Faol akkaunt
                </span>
                <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                  Xush kelibsiz, {user.name}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Ishingizni davom ettirish uchun shaxsiy kabinetingizga o‘ting.
                </p>
                <div className="mt-6">
                  <Link
                    href={getHomeRouteForRole(user.role)}
                    className="btn-shine inline-flex items-center justify-center rounded-2xl bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-primaryDark"
                  >
                    Kabinetga kirish →
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                <div className="mx-auto max-w-2xl text-center">
                  <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
                    Boshlash vaqti keldi
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
                    Endi o‘zingizga mos rolni tanlang
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                    Tanishuv yakunlandi — ro‘yxatdan o‘ting yoki mavjud hisobingizga kiring.
                  </p>
                </div>

                <div className="mt-8 grid gap-5 md:grid-cols-2">
                  <div className="card-hover flex flex-col justify-between rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm dark:border-emerald-800/70 dark:bg-slate-950/70">
                    <div>
                      <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-primaryDark dark:bg-emerald-950 dark:text-emerald-300">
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
                  </div>

                  <div className="card-hover flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-950/70">
                    <div>
                      <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Xaridor uchun
                      </span>
                      <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                        Mijoz sifatida ro‘yxatdan o‘tish
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        Telefon raqamingiz orqali kirib, do‘konlardagi nasiya qoldig‘ingizni aniq
                        kuzating.
                      </p>
                    </div>
                    <Link
                      href="/register?role=customer"
                      className="mt-6 inline-flex items-center justify-center rounded-2xl border-2 border-primary bg-white px-5 py-3 text-sm font-semibold text-primaryDark hover:bg-emerald-50 dark:bg-surfaceDark dark:text-emerald-300 dark:hover:bg-slate-800"
                    >
                      Mijoz bo‘lib ro‘yxatdan o‘tish
                    </Link>
                  </div>
                </div>

                <div className="mt-7 text-center">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-surfaceDark dark:text-slate-200"
                  >
                    Allaqachon akkauntingiz bormi? Kirish →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
