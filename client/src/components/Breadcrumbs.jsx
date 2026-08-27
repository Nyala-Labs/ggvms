import { Link, useLocation } from 'react-router-dom';
import { FiChevronRight, FiHome } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext.jsx';

const SEGMENT_LABELS = {
  volunteers: 'sidebar.volunteers',
  events: 'sidebar.events',
  attendance: 'sidebar.attendance',
  reports: 'sidebar.reports',
  documents: 'sidebar.documents',
  issues: 'sidebar.issues',
  new: 'common.add',
  edit: 'common.edit',
  schedule: 'portal.schedule',
  profile: 'portal.profile',
  admin: 'sidebar.issues',
};

function segmentLabel(segment, t) {
  const key = SEGMENT_LABELS[segment];
  if (key) return t(key);
  // IDs / unknown segments
  if (/^[a-z0-9]{20,}$/i.test(segment)) return t('common.details');
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

export default function Breadcrumbs() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);
  const crumbs = [{ label: <FiHome className="text-sm" />, to: '/' }];

  let acc = '';
  const display = segments.filter((s) => s !== 'admin');
  segments.forEach((seg) => {
    acc += `/${seg}`;
    if (seg === 'admin') return; // path-only segment (e.g. /admin/issues)
    const last = display[display.length - 1] === seg;
    crumbs.push({ label: segmentLabel(seg, t), to: acc, last });
  });

  return (
    <nav className="flex flex-wrap items-center gap-1 text-xs text-stone-400 dark:text-zinc-500">
      {crumbs.map((c, i) => (
        <span key={c.to + i} className="flex items-center gap-1">
          {i > 0 && <FiChevronRight className="text-[10px]" />}
          {c.last ? (
            <span className="font-semibold text-brand dark:text-red-300">{c.label}</span>
          ) : (
            <Link to={c.to} className="transition-colors hover:text-stone-700 dark:hover:text-zinc-200">
              {c.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
