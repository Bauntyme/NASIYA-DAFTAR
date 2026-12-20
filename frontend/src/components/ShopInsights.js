'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

const months = 'Yanvar Fevral Mart Aprel May Iyun Iyul Avgust Sentabr Oktabr Noyabr Dekabr'.split(' ');
const money = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const sum = (rows, key) => rows.reduce((total, row) => total + BigInt(row[key]), 0n);
const pad = n => String(n).padStart(2, '0');
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tashkent' }).format(new Date());

function useReport(token, path) {
  const [result, setResult] = useState({});
  const [version, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    apiRequest('/customers/insights?' + path, { token })
      .then(data => { if (active) setResult({ data, path, version }); })
      .catch(error => { if (active) setResult({ error, path, version }); });
    return () => { active = false; };
  }, [path, token, version]);
  const current = result.path === path && result.version === version;
  return {
    data: current ? result.data : null,
    status: current && result.error
      ? <p role="alert">Ma’lumot yuklanmadi. <button className="underline" onClick={() => refresh(v => v+1)}>Qayta urinish</button></p>
      : <p role="status">Yuklanmoqda…</p>,
  };
}

function Period({ label, change, year, first, last }) {
  return <div className="period">
    <button disabled={first} aria-label="Oldingi" onClick={() => change(-1)}>‹</button>
    <strong>{label || year}</strong>
    <button disabled={last} aria-label="Keyingi" onClick={() => change(1)}>›</button>
  </div>;
}

export function Calendar({ token }) {
  const [day, setDay] = useState(today);
  const [page, setPage] = useState(1);
  const [y, m, d] = day.split('-').map(Number);
  const count = new Date(y, m, 0).getDate();
  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const { data, status } = useReport(token, 'day=' + day + '&page=' + page);
  const selected = data?.days.find(row => row.day === day);
  const pages = Math.ceil((selected?.entries || 0) / 6);
  const now = today();

  function choose(date) {
    setDay(date);
    setPage(1);
  }
  function move(delta) {
    const start = new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
    choose(now.startsWith(start) ? now : start + '-01');
  }

  return <section className="desk-panel">
    <div className="desk-heading">
      <h2>To‘lov taqvimi</h2>
      <button className="desk-button" onClick={() => choose(now)}>Bugun</button>
    </div>
    <p className="desk-hint">Nuqtali kunlarda qaytarilishi kerak bo‘lgan nasiya bor. Sanani tanlang.</p>
    <div className="schedule">
      <div>
        <Period label={months[m - 1] + ' ' + y} change={move}
          first={y === 1900 && m === 1} last={y === 2199 && m === 12} />
        <div className="calendar-grid">
          {['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(w => <span key={w}>{w}</span>)}
          {Array.from({length: count}, (_, i) => {
            const date = day.slice(0,8) + pad(i+1);
            const row = data?.days.find(r => r.day === date);
            return <button key={date} style={i ? undefined : {gridColumnStart: offset+1}}
              aria-label={date + (row ? ', ' + money(row.balance) + ' so‘m' : '')}
              aria-pressed={date === day} aria-current={date === now ? 'date' : undefined}
              onClick={() => choose(date)}>
              {i+1}{row && <i />}
            </button>;
          })}
        </div>
        {data && <div className="month-total">Oydagi jami qoldiq <b>{money(sum(data.days, 'balance'))} so‘m</b></div>}
      </div>
      <div className="agenda" aria-live="polite">
        <h3>{d}-{months[m-1].toLowerCase()} · {y}</h3>
        {!data ? status : <>
          <strong>{money(selected?.balance || 0)} so‘m</strong>
          {!selected && <p>Bu kunga to‘lanmagan nasiya yo‘q.</p>}
          {selected && <p>{selected.entries} ta nasiya · To‘lov yozish uchun mijozni tanlang.</p>}
          {data.items.map(item => <Link key={item.id} href={'/customers/' + item.customer}>
            <span>{item.name}<small>{item.title}</small></span>
            <b>{money(item.balance)} so‘m ›</b>
          </Link>)}
          {pages > 1 && <Period label={page + ' / ' + pages} first={page === 1} last={page >= pages}
            change={delta => setPage(page + delta)} />}
        </>}
      </div>
    </div>
  </section>;
}

function download(rows, year) {
  const lines = [['Oy','Nasiyalar soni','Berilgan (UZS)','To‘langan (UZS)','Qoldiq (UZS)'],
    ...rows.map(row => [year + '-' + pad(row.month), row.entries, row.amount, row.paid, row.balance])];
  const file = new Blob(['\uFEFF' + lines.map(line => line.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'nasiya-' + year + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export function Reports({ token }) {
  const [year, setYear] = useState(() => Number(today().slice(0,4)));
  const { data, status } = useReport(token, 'year=' + year);
  const rows = data?.months || [];
  const max = Math.max(1, ...rows.map(row => Number(row.amount)));
  const total = sum(rows, 'amount');
  const paid = sum(rows, 'paid');
  return <section className="desk-panel">
    <div className="desk-heading">
      <h2>Yillik hisobot</h2>
      <Period year={year} change={delta => setYear(year + delta)} first={year === 1900} last={year === 2199}/>
      <button disabled={!rows.length} className="desk-button" onClick={() => download(rows, year)}>CSV yuklash ↓</button>
    </div>
    <p className="desk-hint">Nasiyalar yozilgan oyi bo‘yicha guruhlangan. To‘langan summa keyinchalik qaytarilgan pullarni ham o‘z ichiga oladi.</p>
    {!data ? status : !rows.length ? <p>Bu yilda nasiya yozilmagan.</p> : <>
      <div className="annual">
        <div>Jami nasiya<b>{money(total)} so‘m</b></div>
        <div>To‘langan · {total ? String(paid * 100n / total) : 0}%<b>{money(paid)} so‘m</b></div>
        <div>Qoldiq<b>{money(sum(rows, 'balance'))} so‘m</b></div>
      </div>
      <div className="chart" aria-label="Oylar bo‘yicha nasiya summalari">
        {months.map((name, i) => {
          const row = rows.find(r => r.month === i+1);
          return <div key={name} title={name + ' · ' + money(row?.amount || 0) + ' so‘m'}>
            <i style={{height: row ? Math.max(2, Number(row.amount) / max * 130) : 0}}>
              {row && <span style={{height: Number(row.paid) / Number(row.amount) * 100 + '%'}} />}
            </i>
            {name.slice(0,3)}
          </div>;
        })}
      </div>
      <div className="chart-key"><span>To‘langan</span><span>Qoldiq</span></div>
      <table className="month-table">
        <thead><tr><th>Oy</th><th>Nasiya (so‘m)</th><th>To‘langan</th><th>Qoldiq</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.month}>
          <th>{months[row.month-1]} · {row.entries} ta</th>
          <td data-label="Nasiya">{money(row.amount)}</td>
          <td data-label="To‘langan">{money(row.paid)}</td>
          <td data-label="Qoldiq">{money(row.balance)}</td>
        </tr>)}</tbody>
      </table>
    </>}
  </section>;
}
