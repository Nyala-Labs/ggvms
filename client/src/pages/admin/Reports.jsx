import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { FiDownload, FiAward, FiUsers, FiClock, FiTrendingUp } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { api } from '../../api/client.js';
import { monthLabel, downloadCSV } from '../../utils/format.js';

const TABS = ['trends', 'top', 'retention', 'hours'];

export default function Reports() {
  const { t, lang } = useLanguage();
  const [tab, setTab] = useState('trends');
  const [trends, setTrends] = useState(null);
  const [top, setTop] = useState([]);
  const [retention, setRetention] = useState([]);
  const [hours, setHours] = useState([]);
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState({ search: '', eventId: '', from: '', to: '' });

  useEffect(() => {
    api.get('/reports/trends').then(({ data }) => setTrends(data)).catch(() => {});
    api.get('/reports/top-volunteers').then(({ data }) => setTop(data)).catch(() => {});
    api.get('/reports/retention').then(({ data }) => setRetention(data)).catch(() => {});
    api.get('/events').then(({ data }) => setEvents(data)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.eventId) params.set('eventId', filters.eventId);
    if (filters.from) params.set('from', filters.from);
    if (filters.to) params.set('to', filters.to);
    api.get(`/reports/hours?${params}`).then(({ data }) => setHours(data.rows || [])).catch(() => {});
  }, [filters]);

  const tooltipStyle = { borderRadius: 12, border: '1px solid #e5e0d8', fontSize: 12 };

  const exportHours = () => {
    const rows = hours.map((r) => ({
      [t('reports.volunteer')]: r.name,
      [t('common.email')]: r.email,
      [t('reports.totalHours')]: r.totalHours,
      [t('reports.eventsCount')]: r.eventsCount,
      [t('reports.roles')]: r.roles,
    }));
    downloadCSV('hours-report', rows);
  };

  const trendHours = (trends?.hours || []).map((h) => ({ label: monthLabel(h.month, lang), hours: h.hours }));
  const trendSignups = (trends?.signups || []).map((s) => ({ label: monthLabel(s.month, lang), signups: s.count }));
  const retentionData = retention.map((r) => ({
    label: monthLabel(r.month, lang),
    joined: r.joined,
    [t('reports.activeNow')]: r.activeNow,
  }));

  return (
    <div className="animate-fade-in">
      <PageHeader title={t('reports.title')} subtitle={t('reports.subtitle')} />

      {/* Tabs */}
      <div className="mb-4 flex flex-wrap gap-1 rounded-xl bg-stone-100 p-1 dark:bg-zinc-800">
        {TABS.map((tb) => (
          <button
            key={tb}
            onClick={() => setTab(tb)}
            className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
              tab === tb ? 'bg-white text-brand shadow-sm dark:bg-zinc-900 dark:text-red-300' : 'text-stone-500 hover:text-stone-700 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            {t(`reports.tab${tb.charAt(0).toUpperCase() + tb.slice(1)}`)}
          </button>
        ))}
      </div>

      {tab === 'trends' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-stone-700 dark:text-zinc-200">
              <FiClock className="text-brand" /> {t('reports.hoursByMonth')}
            </h3>
            {trendHours.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={trendHours}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#BE1A1A" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#BE1A1A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e0d8" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="hours" stroke="#BE1A1A" strokeWidth={2.5} fill="url(#g1)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : <EmptyState icon={<FiClock />} message={t('reports.noData')} />}
          </div>
          <div className="card p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-stone-700 dark:text-zinc-200">
              <FiUsers className="text-brand" /> {t('reports.newVolunteers')}
            </h3>
            {trendSignups.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={trendSignups}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e0d8" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="signups" fill="#F7D87F" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyState icon={<FiUsers />} message={t('reports.noData')} />}
          </div>
        </div>
      )}

      {tab === 'top' && (
        <div className="card p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-stone-700 dark:text-zinc-200">
            <FiAward className="text-brand" /> {t('reports.topVolunteers')}
          </h3>
          {top.length ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={top} layout="vertical" margin={{ left: 24, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e0d8" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="hours" fill="#BE1A1A" radius={[0, 6, 6, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
              <div className="divide-y divide-stone-100 dark:divide-zinc-800">
                {top.slice(0, 8).map((v, i) => (
                  <div key={v.volunteerId} className="flex items-center gap-3 py-2.5">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i < 3 ? 'bg-gold text-stone-900' : 'bg-stone-100 text-stone-500 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                      {i + 1}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-stone-700 dark:text-zinc-200">{v.name}</p>
                      <p className="text-xs text-stone-400 dark:text-zinc-500">{v.events} {t('reports.eventsCount').toLowerCase()}</p>
                    </div>
                    <p className="font-display text-lg font-bold text-brand dark:text-red-300">{v.hours}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : <EmptyState icon={<FiAward />} message={t('reports.noData')} />}
        </div>
      )}

      {tab === 'retention' && (
        <div className="card p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-stone-700 dark:text-zinc-200">
            <FiTrendingUp className="text-brand" /> {t('reports.retention')}
          </h3>
          {retentionData.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={retentionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e0d8" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Line type="monotone" dataKey="joined" name={t('reports.newVolunteers')} stroke="#F7D87F" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey={t('reports.activeNow')} name={t('reports.activeNow')} stroke="#BE1A1A" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyState icon={<FiTrendingUp />} message={t('reports.noData')} />}
        </div>
      )}

      {tab === 'hours' && (
        <div className="space-y-4">
          <div className="card flex flex-wrap items-end gap-3 p-4">
            <div className="min-w-48 flex-1">
              <label className="label">{t('common.search')}</label>
              <input
                className="input"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">{t('attendance.filterEvent')}</label>
              <select className="select w-auto min-w-44" value={filters.eventId} onChange={(e) => setFilters((f) => ({ ...f, eventId: e.target.value }))}>
                <option value="">—</option>
                {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('reports.from')}</label>
              <input type="date" className="input" value={filters.from} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} />
            </div>
            <div>
              <label className="label">{t('reports.to')}</label>
              <input type="date" className="input" value={filters.to} onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))} />
            </div>
            <button className="btn btn-secondary" onClick={exportHours} disabled={!hours.length}>
              <FiDownload /> {t('common.exportCsv')}
            </button>
          </div>

          <div className="card overflow-hidden">
            {hours.length === 0 ? (
              <EmptyState icon={<FiClock />} message={t('reports.noData')} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px]">
                  <thead className="border-b border-stone-100 dark:border-zinc-800">
                    <tr>
                      <th className="th">{t('reports.volunteer')}</th>
                      <th className="th">{t('common.email')}</th>
                      <th className="th">{t('reports.eventsCount')}</th>
                      <th className="th">{t('reports.roles')}</th>
                      <th className="th text-right">{t('reports.totalHours')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
                    {hours.map((r) => (
                      <tr key={r.volunteerId} className="table-row">
                        <td className="td font-semibold">{r.name}</td>
                        <td className="td text-xs">{r.email}</td>
                        <td className="td">{r.eventsCount}</td>
                        <td className="td text-xs">{r.roles}</td>
                        <td className="td text-right font-display font-bold text-brand dark:text-red-300">{r.totalHours}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
