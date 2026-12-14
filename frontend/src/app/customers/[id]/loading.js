export default function CustomerDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="shimmer-box h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="shimmer-box h-7 w-52 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="flex gap-2">
            <div className="shimmer-box h-9 w-36 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="shimmer-box h-9 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="shimmer-box h-24 rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>

        <div className="shimmer-box h-64 rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900" />
      </div>
    </div>
  );
}
