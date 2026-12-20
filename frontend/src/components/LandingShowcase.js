'use client';

import Link from 'next/link';
import { useState } from 'react';
import { getHomeRouteForRole } from '../lib/routes';
import { formatMoney } from '../lib/format';

const names = ['Dilnoza Karimova', 'Akmal Sobirov', 'Sardor Aliyev'];
const initial = [185000, 320000, 95000];
const questions = [
  ['scroll-story', 'Nasiyani qanday yozaman?', 'Kabinetda “Yangi mijoz”ni bosing. Ism va telefon raqamini kiriting. Nima sotganingizni, summani va qaytarish muddatini yozib, saqlang.'],
  ['telegram-bot', 'Telegram orqali qanday eslataman?', 'Mijoz sahifasidagi ulanish havolasini xaridorga yuboring. U botni ishga tushirgach, qarz haqida eslatma yuborishingiz mumkin.'],
  ['customer', 'Xaridor ham qarzini ko‘ra oladimi?', 'Ha. Xaridor “Mijoz” sifatida do‘konga bergan telefon raqami bilan ro‘yxatdan o‘tadi va shaxsiy kabinetida qarzlarini ko‘radi.'],
];

export default function LandingShowcase({ user }) {
  const [balances, setBalances] = useState(initial);
  const [selected, select] = useState(0);
  const [last, setLast] = useState('');
  const payment = Math.min(50000, balances[selected]);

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
        </div>
        <div className="ledger" id="muammo-yechim">
          <div className="flex items-center justify-between">
            <span className="imprint">Namuna / 01</span>
            <button className="text-xs underline underline-offset-4" onClick={() => {
              setBalances(initial); select(0); setLast('');
            }}>Qayta boshlash</button>
          </div>
          <p className="mt-6 text-sm">Jami qolgan qarz</p>
          <strong className="block mb-5 text-3xl tracking-tight">{formatMoney(balances.reduce((a,b) => a+b,0))}</strong>
          {names.map((name,i) => (
            <button key={name} className="entry" aria-pressed={i === selected}
              onClick={() => { select(i); setLast(''); }}>
              <span>{name}</span><b>{balances[i] ? formatMoney(balances[i]) : 'Yopildi'}</b>
            </button>
          ))}
          <button className="ink-button mt-6 w-full" disabled={!payment} onClick={pay}>
            {payment ? formatMoney(payment) + ' to‘lovni sinash' : 'Qarz yopildi'}
          </button>
          <p className="text-center text-xs mt-3" role="status">{last || 'Mijozni tanlang va sinov to‘lovini kiriting.'}</p>
        </div>
      </section>
      <section className="notes" id="savollar">
        <h2>Daftar qanday ishlaydi?</h2>
        <div>{questions.map(([id,title,answer]) => (
          <details key={id} id={id} open={id === 'scroll-story'}>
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
