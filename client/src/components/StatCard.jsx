import AnimatedNumber from './AnimatedNumber.jsx';

const COLORS = {
  red: 'border-l-brand',
  gold: 'border-l-amber-400',
  green: 'border-l-emerald-500',
  blue: 'border-l-sky-500',
  purple: 'border-l-violet-500',
  orange: 'border-l-orange-500',
};

const ICON_BG = {
  red: 'bg-brand/10 text-brand dark:bg-brand/20 dark:text-red-300',
  gold: 'bg-amber-400/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300',
  green: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  blue: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
  purple: 'bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  orange: 'bg-orange-500/10 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300',
};

export default function StatCard({ icon, label, value, color = 'red', sub, animate = true }) {
  const isNumeric = typeof value === 'number' || (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value)));

  return (
    <div
      className={`card card-hover group relative overflow-hidden border-l-4 pl-5 ${COLORS[color] || COLORS.red}`}
    >
      {/* subtle diagonal sheen on hover */}
      <div className="pointer-events-none absolute -top-16 -right-16 h-32 w-32 rounded-full bg-gradient-to-br from-white/60 to-transparent opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100 dark:from-white/10" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-stone-500 uppercase dark:text-zinc-400">
            {label}
          </p>
          <p className="mt-1.5 font-display text-3xl font-bold text-stone-800 tabular-nums dark:text-white">
            {animate && isNumeric ? <AnimatedNumber value={value} /> : value}
          </p>
          {sub && <p className="mt-1 text-xs text-stone-400 dark:text-zinc-500">{sub}</p>}
        </div>
        <div className={`icon-spin flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${ICON_BG[color] || ICON_BG.red}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
