export default function AdminLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="shimmer-box h-7 w-40 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
          <div className="shimmer-box h-4 w-64 rounded bg-zinc-200/80 dark:bg-zinc-800" />
        </div>

        <div className="shimmer-box h-24 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-surfaceDark" />
        <div className="shimmer-box h-72 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-surfaceDark" />
      </div>
    </div>
  );
}
