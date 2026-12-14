export default function AdminLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="shimmer-box h-7 w-40 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="shimmer-box h-4 w-64 rounded bg-slate-200 dark:bg-slate-800" />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="shimmer-box h-20 rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>

        <div className="shimmer-box h-72 rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900" />
      </div>
    </div>
  );
}
