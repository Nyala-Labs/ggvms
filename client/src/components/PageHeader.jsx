import Breadcrumbs from './Breadcrumbs.jsx';

export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6">
      <Breadcrumbs />
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-800 dark:text-white">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
