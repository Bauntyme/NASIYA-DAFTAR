export default function AlertBanner({ type = 'error', message, onClose }) {
  if (!message) return null;

  const isSuccess = type === 'success';
  const styles = isSuccess
    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
    : 'border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-200';

  return (
    <div
      role="alert"
      className={`fade-up flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${styles}`}
    >
      <p>{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 font-medium underline hover:opacity-80"
        >
          Yopish
        </button>
      )}
    </div>
  );
}
