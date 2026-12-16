'use client';

import { addDaysToInputDate, formatMoneyInput } from '../lib/format';

const QUICK_AMOUNTS = [50000, 100000, 250000];
const QUICK_DAYS = [
  { days: 7, label: '+7 kun' },
  { days: 14, label: '+14 kun' },
  { days: 30, label: '+1 oy' },
];

export function AmountPresets({ onSelect }) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {QUICK_AMOUNTS.map((amount) => (
        <button
          key={amount}
          type="button"
          onClick={() => onSelect(formatMoneyInput(amount))}
          className="rounded-md border border-zinc-200 bg-canvasLight px-2 py-0.5 text-[11px] font-semibold text-zinc-600 hover:border-primary hover:text-primary dark:border-zinc-800 dark:bg-canvasDark dark:text-zinc-300"
        >
          {formatMoneyInput(amount)}
        </button>
      ))}
    </div>
  );
}

export function DueDatePresets({ onSelect }) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {QUICK_DAYS.map((item) => (
        <button
          key={item.days}
          type="button"
          onClick={() => onSelect(addDaysToInputDate(item.days))}
          className="rounded-md border border-zinc-200 bg-canvasLight px-2 py-0.5 text-[11px] font-semibold text-zinc-600 hover:border-primary hover:text-primary dark:border-zinc-800 dark:bg-canvasDark dark:text-zinc-300"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
