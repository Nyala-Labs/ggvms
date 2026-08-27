export default function EmptyState({ icon, message, sub }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/5 text-3xl text-brand/50 dark:bg-brand/10 dark:text-red-300/60">
        {icon}
      </div>
      <p className="text-sm font-semibold text-stone-600 dark:text-zinc-300">{message}</p>
      {sub && <p className="max-w-sm text-xs text-stone-400 dark:text-zinc-500">{sub}</p>}
    </div>
  );
}
