import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { FiUsers, FiUserCheck, FiClock, FiCalendar, FiArrowRight, FiAward } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import StatCard from '../../components/StatCard.jsx';
import Avatar from '../../components/Avatar.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { api } from '../../api/client.js';
import { fmtDate, monthLabel } from '../../utils/format.js';

const PIE_COLORS = ['#BE1A1A', '#F7D87F', '#D0311E', '#8F1111', '#E5B64B'];

export default function Dashboard() {
  const { t, lang } = useLanguage();
  const [data, setData] = useState(null);
  const [trends, setTrends] = useState(null);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    api.get('/reports/dashboard').then(({ data }) => setData(data)).catch(() => {});
    api.get('/reports/trends').then(({ data }) => setTrends(data)).catch(() => {});
    api.get('/events?upcoming=true').then(({ data }) => setEvents(data.slice(0, 5))).catch(() => {});
  }, []);

  if (!data) {
    return (
      <div>
        <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="card h-28" />
          ))}
        </div>
      </div>
    );
  }

  const pieData = (data.volunteerTypes || []).map((v) => ({
    name: t(`type.${v.volunteerType}`),
    value: v._count,
  }));

  const trendData = (trends?.hours || []).map((h) => ({
    label: monthLabel(h.month, lang),
    hours: h.hours,
  }));

  const signupData = (trends?.signups || []).map((s) => ({
    label: monthLabel(s.month, lang),
    count: s.count,
  }));

  return (
    <div className="animate-fade-in">
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />

      {/* Stat cards */}
      <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<FiUsers />} color="red" label={t('dashboard.totalVolunteers')} value={data.totalVolunteers} />
        <StatCard icon={<FiUserCheck />} color="green" label={t('dashboard.activeVolunteers')} value={data.activeVolunteers} />
        <StatCard icon={<FiClock />} color="gold" label={t('dashboard.totalHours')} value={data.totalHours} sub={`${data.eventsCount} ${t('dashboard.eventsCount').toLowerCase()}`} />
        <StatCard icon={<FiCalendar />} color="blue" label={t('dashboard.upcomingEvents')} value={data.upcomingEvents} sub={`${data.departmentsCount} ${t('dashboard.departments').toLowerCase()}`} />
      </div>

      {/* Charts */}
      <div className="stagger mt-6 grid gap-4 lg:grid-cols-3">
        <div className="card card-glow p-5 lg:col-span-2">
          <h3 className="mb-4 text-sm font-bold text-stone-700 dark:text-zinc-200">
            {t('dashboard.hoursTrend')}
          </h3>
          {trends ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={trendData} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#BE1A1A" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#BE1A1A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e0d8" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e5e0d8', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="hours" stroke="#BE1A1A" strokeWidth={2.5} fill="url(#hoursGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-16 text-center text-sm text-stone-400">{t('reports.noData')}</p>
          )}
        </div>

        <div className="card card-glow p-5">
          <h3 className="mb-2 text-sm font-bold text-stone-700 dark:text-zinc-200">
            {t('dashboard.volunteerBreakdown')}
          </h3>
          {pieData.length ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e5e0d8', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 space-y-1.5">
                {pieData.map((p, i) => (
                  <div key={p.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-stone-600 dark:text-zinc-300">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {p.name}
                    </span>
                    <span className="font-bold text-stone-700 dark:text-zinc-200">{p.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState icon={<FiAward />} message={t('reports.noData')} />
          )}
        </div>
      </div>

      {/* Recent + upcoming */}
      <div className="stagger mt-6 grid gap-4 lg:grid-cols-2">
        <div className="card card-glow overflow-hidden">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4 dark:border-zinc-800">
            <h3 className="text-sm font-bold text-stone-700 dark:text-zinc-200">
              {t('dashboard.recentRegistrations')}
            </h3>
          </div>
          {data.recentRegistrations?.length ? (
            <ul className="divide-y divide-stone-100 dark:divide-zinc-800">
              {data.recentRegistrations.map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={r.volunteer?.fullName} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-stone-700 dark:text-zinc-200">
                      {r.volunteer?.fullName || '—'}
                    </p>
                    <p className="truncate text-xs text-stone-400 dark:text-zinc-500">
                      {t('dashboard.registeredFor')} {r.event?.title}
                    </p>
                  </div>
                  <span className="text-[11px] text-stone-400 dark:text-zinc-500">
                    {fmtDate(r.appliedAt, lang)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={<FiUsers />} message={t('dashboard.noRegistrations')} />
          )}
        </div>

        <div className="card card-glow overflow-hidden">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4 dark:border-zinc-800">
            <h3 className="text-sm font-bold text-stone-700 dark:text-zinc-200">
              {t('dashboard.upcomingEvents')}
            </h3>
            <Link to="/events" className="flex items-center gap-1 text-xs font-semibold text-brand hover:underline dark:text-red-300">
              {t('events.viewAll')} <FiArrowRight />
            </Link>
          </div>
          {events.length ? (
            <ul className="divide-y divide-stone-100 dark:divide-zinc-800">
              {events.map((e) => (
                <li key={e.id}>
                  <Link to={`/events/${e.id}`} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-stone-50 dark:hover:bg-zinc-800/60">
                    <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-red-300">
                      <span className="text-sm leading-none font-bold">
                        {new Date(e.startDate).getDate()}
                      </span>
                      <span className="text-[9px] leading-none font-semibold uppercase">
                        {new Date(e.startDate).toLocaleDateString(lang === 'bm' ? 'ms-MY' : 'en-MY', { month: 'short' })}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-stone-700 dark:text-zinc-200">{e.title}</p>
                      <p className="truncate text-xs text-stone-400 dark:text-zinc-500">
                        {e.location || t('events.eventOn')} · {e._count?.registrations ?? 0} {t('events.registrations').toLowerCase()}
                      </p>
                    </div>
                    <FiArrowRight className="shrink-0 text-stone-300 dark:text-zinc-600" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={<FiCalendar />} message={t('dashboard.noUpcoming')} />
          )}
        </div>
      </div>
    </div>
  );
}
