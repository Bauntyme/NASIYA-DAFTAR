export default function DashboardLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="shimmer-box h-7 w-44 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
            <div className="shimmer-box h-4 w-56 rounded bg-zinc-200/80 dark:bg-zinc-800" />
          </div>
          <div className="shimmer-box h-9 w-32 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
        </div>

        <div className="shimmer-box h-24 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-surfaceDark" />
        <div className="shimmer-box h-72 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-surfaceDark" />
      </div>
    </div>
  );
}
