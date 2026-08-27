import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiClock, FiCalendar, FiUsers, FiArrowRight } from 'react-icons/fi';
import StatCard from '../../components/StatCard.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { usePortalAuth } from '../../context/PortalAuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { portalApi } from '../../api/client.js';
import { fmtDateTime } from '../../utils/format.js';

export default function PortalDashboard() {
  const { volunteer } = usePortalAuth();
  const { t, lang } = useLanguage();
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    portalApi.get('/portal').then(({ data }) => setStats(data.stats)).catch(() => {});
    portalApi.get('/portal/events').then(({ data }) => setEvents(data.slice(0, 4))).catch(() => {});
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-stone-800 dark:text-white">
          {t('portal.welcome')}, {volunteer?.fullName?.split(' ')[0]} 👋
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">{t('portal.dashboardSubtitle')}</p>
      </div>

      <div className="stagger grid gap-4 sm:grid-cols-3">
        <StatCard icon={<FiClock />} color="red" label={t('portal.myHours')} value={stats?.totalHours ?? '—'} />
        <StatCard icon={<FiCalendar />} color="green" label={t('portal.eventsAttended')} value={stats?.eventsAttended ?? '—'} />
        <StatCard icon={<FiUsers />} color="blue" label={t('portal.myRegistrations')} value={stats?.registrations ?? '—'} />
      </div>

      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-sm font-bold text-stone-700 dark:text-zinc-200">{t('portal.upcomingEvents')}</h2>
        <Link to="/portal/events" className="flex items-center gap-1 text-xs font-semibold text-brand hover:underline dark:text-red-300">
          {t('portal.browseEvents')} <FiArrowRight />
        </Link>
      </div>

      <div className="mt-3 space-y-3">
        {events.length === 0 ? (
          <div className="card"><EmptyState icon={<FiCalendar />} message={t('portal.noEvents')} /></div>
        ) : (
          events.map((e) => (
            <Link key={e.id} to="/portal/events" className="card card-hover flex flex-wrap items-center gap-4 p-4">
              <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-red-300">
                <span className="text-base leading-none font-bold">{new Date(e.startDate).getDate()}</span>
                <span className="text-[9px] font-semibold uppercase">
                  {new Date(e.startDate).toLocaleDateString(lang === 'bm' ? 'ms-MY' : 'en-MY', { month: 'short' })}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-stone-800 dark:text-zinc-100">{e.title}</p>
                <p className="truncate text-xs text-stone-400 dark:text-zinc-500">
                  {fmtDateTime(e.startDate, lang)}
                  {e.location ? ` · ${e.location}` : ''}
                </p>
              </div>
              {e.myRegistration ? (
                <StatusBadge status={e.myRegistration.status} />
              ) : (
                <span className="badge badge-gray">{t('portal.applied')} —</span>
              )}
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
