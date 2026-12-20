'use client';

import Link from 'next/link';
import { useRef, useState, useEffect } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { getHomeRouteForRole } from '../lib/routes';
import { formatMoney } from '../lib/format';

const names = ['Dilnoza Karimova', 'Akmal Sobirov', 'Sardor Aliyev'];
const initial = [185000, 320000, 95000];
const questions = [
  ['first-debt', 'Nasiyani qanday yozaman?', 'Kabinetda “Yangi mijoz”ni bosing. Ism va telefon raqamini kiriting. Nima sotganingizni, summani va qaytarish muddatini yozib, saqlang.'],
  ['telegram-bot', 'Telegram orqali qanday eslataman?', 'Mijoz sahifasidagi ulanish havolasini xaridorga yuboring. U botni ishga tushirgach, qarz haqida eslatma yuborishingiz mumkin.'],
  ['customer', 'Xaridor ham qarzini ko‘ra oladimi?', 'Ha. Xaridor “Mijoz” sifatida do‘konga bergan telefon raqami bilan ro‘yxatdan o‘tadi va shaxsiy kabinetida qarzlarini ko‘radi.'],
];

const steps = [
  ['Nasiyani yozing', 'Dilnoza do‘kondan 185 000 so‘mlik mahsulot oldi. Xaridni uning nomiga yozamiz.', 'Nasiya', 185000],
  ['To‘lovni belgilang', 'Dilnoza 50 000 so‘m qaytardi. To‘lovni kiritganingizda qoldiq darhol yangilanadi.', 'Birinchi to‘lov', -50000],
  ['Hisobni yoping', 'Qolgan 135 000 so‘m ham to‘landi. Qarz yopildi, yozuvlar esa tarixda saqlanadi.', 'Oxirgi to‘lov', -135000],
];

function Guide() {
  const track = useRef(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 72px', 'end end'] });
  const compact = () => window.matchMedia('(max-height:680px)').matches;
  useMotionValueEvent(scrollYProgress, 'change', value => {
    if (!compact()) setStep(Math.round(value * (steps.length - 1)));
  });

  function jump(index) {
    if (compact()) return setStep(index);
    const rect = track.current.getBoundingClientRect();
    const distance = rect.height - window.innerHeight + 72;
    window.scrollTo({ top: window.scrollY + rect.top - 72 + distance * index / (steps.length - 1) });
  }

  const rows = steps.slice(0, step + 1);
  const balance = rows.reduce((sum, row) => sum + row[3], 0);
  return (
    <section ref={track} id="scroll-story" aria-label="Nasiya qanday ishlaydi" className="guide">
      <div className="guide-view">
        <div>
          <p className="imprint">Bir xarid tarixi　/　0{step + 1}</p>
          <div className="guide-copy" key={step}>
            <h2>{steps[step][0]}</h2>
            <p>{steps[step][1]}</p>
          </div>
          <div className="steps">
            {steps.map(([title], i) => (
              <button key={title} aria-label={title} aria-current={step === i ? 'step' : undefined}
                onClick={() => jump(i)}>0{i + 1}</button>
            ))}
            <a href="#savollar">Savollarga o‘tish ↓</a>
          </div>
        </div>
        <div className="receipt">
          <div className="flex justify-between items-center">
            <b>Dilnoza Karimova</b>
            {step === 2 && <span className="stamp">Yopildi</span>}
          </div>
          <div className="transactions">
            {rows.map(([, , label, amount]) => (
              <div key={label}><span>{label}</span><b>{formatMoney(amount)}</b></div>
            ))}
          </div>
          <div className="flex justify-between items-center"><span>Qoldiq</span>
            <strong className="amount" key={balance}>{formatMoney(balance)}</strong>
          </div>
        </div>
        <motion.div className="guide-progress" style={{ scaleX: scrollYProgress }} />
      </div>
    </section>
  );
}

export default function LandingShowcase({ user }) {
  const [balances, setBalances] = useState(initial);
  const [selected, select] = useState(0);
  const [last, setLast] = useState('');
  const payment = Math.min(50000, balances[selected]);

  useEffect(() => {
    function openQuestion() {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target?.matches('.notes details')) target.open = true;
    }
    openQuestion();
    window.addEventListener('hashchange', openQuestion);
    return () => window.removeEventListener('hashchange', openQuestion);
  }, []);

  const total = balances.reduce((a,b) => a+b,0);
  function pay() {
    setLast(names[selected] + ' · ' + formatMoney(payment) + ' qabul qilindi');
    setBalances(balances.map((v,i) => i === selected ? v - payment : v));
  }

  return (
    <div className="paper">
      <section className="spread">
        <div>
          <p className="imprint">Do‘konlar uchun elektron daftar</p>
          <h1>Kimdan qancha<br/><em>qoldi?</em></h1>
          <p className="intro">Nasiyani yozing, to‘lovni belgilang. Har bir mijozning qoldig‘i va qaytarish muddati bir joyda turadi.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link className="ink-button" href={user ? getHomeRouteForRole(user.role) : '/register?role=user'}>
              {user ? 'Kabinetga kirish' : 'Daftar ochish'}　→
            </Link>
            {!user && <Link className="underline underline-offset-4" href="/register?role=customer">Men xaridorman</Link>}
          </div>
          <a href="#scroll-story" className="guide-link">Qanday ishlaydi? <span>↓</span></a>
        </div>
        <div className="ledger" id="muammo-yechim">
          <div className="flex items-center justify-between">
            <span className="imprint">Namuna / 01</span>
            <button className="text-xs underline underline-offset-4" onClick={() => {
              setBalances(initial); select(0); setLast('');
            }}>Qayta boshlash</button>
          </div>
          <p className="mt-6 text-sm">Jami qolgan qarz</p>
          <strong className="block mb-5 text-3xl tracking-tight"><span className="amount" key={total}>{formatMoney(total)}</span></strong>
          {names.map((name,i) => (
            <button key={name} className="entry" aria-pressed={i === selected}
              onClick={() => { select(i); setLast(''); }}>
              <span>{name}</span><b className="amount" key={balances[i]}>{balances[i] ? formatMoney(balances[i]) : 'Yopildi'}</b>
            </button>
          ))}
          <button className="ink-button mt-6 w-full" disabled={!payment} onClick={pay}>
            {payment ? formatMoney(payment) + ' to‘lovni sinash' : 'Qarz yopildi'}
          </button>
          <p className="text-center text-xs mt-3" role="status">{last || 'Mijozni tanlang va sinov to‘lovini kiriting.'}</p>
        </div>
      </section>
      <Guide />
      <section className="notes" id="savollar">
        <h2>Ko‘p beriladigan savollar</h2>
        <div>{questions.map(([id,title,answer]) => (
          <details key={id} id={id} open={id === 'first-debt'}>
            <summary>{title}</summary><p>{answer}</p>
          </details>
        ))}</div>
      </section>
      <footer className="flex justify-between py-7 text-sm"><b>Nasiya Daftar</b>
        <Link href={user ? getHomeRouteForRole(user.role) : '/login'}>Kabinetga kirish →</Link>
      </footer>
    </div>
  );
}
