import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlus, FiCalendar, FiList, FiMapPin, FiUsers, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { api } from '../../api/client.js';
import { fmtDate, fmtDateTime } from '../../utils/format.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Events() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [view, setView] = useState('list');
  const [viewDate, setViewDate] = useState(() => new Date());

  useEffect(() => {
    setLoading(true);
    api
      .get(`/events${upcomingOnly ? '?upcoming=true' : ''}`)
      .then(({ data }) => setEvents(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [upcomingOnly]);

  const calendarCells = useMemo(() => {
    const y = viewDate.getFullYear();
    const m = viewDate.getMonth();
    const first = new Date(y, m, 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startPad; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewDate]);

  const eventsByDay = useMemo(() => {
    const map = {};
    for (const e of events) {
      const d = new Date(e.startDate);
      if (d.getMonth() === viewDate.getMonth() && d.getFullYear() === viewDate.getFullYear()) {
        const day = d.getDate();
        map[day] = map[day] || [];
        map[day].push(e);
      }
    }
    return map;
  }, [events, viewDate]);

  const changeMonth = (delta) => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + delta, 1));
  const today = new Date();
  const isToday = (d) => d === today.getDate() && viewDate.getMonth() === today.getMonth() && viewDate.getFullYear() === today.getFullYear();

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('events.title')}
        subtitle={t('events.subtitle')}
        actions={
          <>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-stone-600 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={upcomingOnly}
                onChange={(e) => setUpcomingOnly(e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              {t('common.upcoming')}
            </label>
            <div className="flex overflow-hidden rounded-xl border border-stone-300 dark:border-zinc-600">
              <button
                onClick={() => setView('list')}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors ${
                  view === 'list' ? 'bg-brand text-white' : 'bg-white text-stone-600 hover:bg-stone-50 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
              >
                <FiList /> {t('events.listView')}
              </button>
              <button
                onClick={() => setView('calendar')}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors ${
                  view === 'calendar' ? 'bg-brand text-white' : 'bg-white text-stone-600 hover:bg-stone-50 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
              >
                <FiCalendar /> {t('events.calendarView')}
              </button>
            </div>
            <button className="btn btn-primary" onClick={() => navigate('/events/new')}>
              <FiPlus /> {t('events.add')}
            </button>
          </>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="card h-44" />)}
        </div>
      ) : view === 'list' ? (
        events.length === 0 ? (
          <div className="card"><EmptyState icon={<FiCalendar />} message={t('events.noEvents')} /></div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {events.map((e) => (
              <Link key={e.id} to={`/events/${e.id}`} className="card card-hover group flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-stone-800 transition-colors group-hover:text-brand dark:text-zinc-100 dark:group-hover:text-red-300">
                      {e.title}
                    </h3>
                    <p className="mt-1 text-xs text-stone-400 dark:text-zinc-500">{fmtDateTime(e.startDate, lang)}</p>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-red-300">
                    <span className="text-sm leading-none font-bold">{new Date(e.startDate).getDate()}</span>
                    <span className="text-[9px] font-semibold uppercase">
                      {new Date(e.startDate).toLocaleDateString(lang === 'bm' ? 'ms-MY' : 'en-MY', { month: 'short' })}
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {e.department && <span className="badge badge-red">{e.department.name}</span>}
                  {e.program && <span className="badge badge-purple">{e.program.name}</span>}
                </div>
                <div className="mt-auto flex items-center gap-4 pt-4 text-xs text-stone-400 dark:text-zinc-500">
                  {e.location && <span className="flex items-center gap-1"><FiMapPin /> {e.location}</span>}
                  <span className="flex items-center gap-1">
                    <FiUsers /> {e._count?.registrations ?? 0}
                    {e.maxVolunteers ? ` / ${e.maxVolunteers}` : ''}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )
      ) : (
        <div className="card p-5">
          {/* Calendar header */}
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-stone-800 capitalize dark:text-white">
              {viewDate.toLocaleDateString(lang === 'bm' ? 'ms-MY' : 'en-MY', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex items-center gap-1">
              <button className="btn btn-secondary btn-sm" onClick={() => changeMonth(-1)}><FiChevronLeft /></button>
              <button className="btn btn-secondary btn-sm" onClick={() => setViewDate(new Date())}>{t('common.today')}</button>
              <button className="btn btn-secondary btn-sm" onClick={() => changeMonth(1)}><FiChevronRight /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1 text-[11px] font-bold tracking-wide text-stone-400 uppercase">{d}</div>
            ))}
            {calendarCells.map((day, i) => (
              <div
                key={i}
                className={`min-h-20 rounded-xl border p-1.5 text-left transition-colors ${
                  day ? 'border-stone-100 dark:border-zinc-800' : 'border-transparent'
                } ${isToday(day) ? 'bg-brand/5 ring-1 ring-brand/40 dark:bg-brand/10' : ''}`}
              >
                {day && (
                  <>
                    <span className={`text-xs font-bold ${isToday(day) ? 'text-brand dark:text-red-300' : 'text-stone-500 dark:text-zinc-400'}`}>
                      {day}
                    </span>
                    <div className="mt-1 space-y-1">
                      {(eventsByDay[day] || []).slice(0, 2).map((e) => (
                        <Link
                          key={e.id}
                          to={`/events/${e.id}`}
                          className="block truncate rounded-md bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white dark:bg-brand/25 dark:text-red-200"
                        >
                          {e.title}
                        </Link>
                      ))}
                      {(eventsByDay[day] || []).length > 2 && (
                        <span className="px-1.5 text-[10px] font-semibold text-stone-400">
                          +{(eventsByDay[day] || []).length - 2}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
