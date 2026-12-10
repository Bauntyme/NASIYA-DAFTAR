export default function StatusBadge({ status, isOverdue = false }) {
  if (isOverdue && status !== 'paid') {
    return (
      <span className="inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
        Muddati o‘tgan
      </span>
    );
  }

  if (status === 'paid') {
    return (
      <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
        To‘langan
      </span>
    );
  }

  if (status === 'partial') {
    return (
      <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
        Qisman to‘langan
      </span>
    );
  }

  return (
    <span className="inline-block rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
      To‘lanmagan
    </span>
  );
}
