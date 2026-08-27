import { useEffect, useState } from 'react';
import { FiCalendar, FiMapPin, FiUsers, FiCheck, FiX } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { portalApi, apiErrorMessage } from '../../api/client.js';
import { fmtDateTime } from '../../utils/format.js';

export default function PortalEvents() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setLoading(true);
    portalApi.get('/portal/events').then(({ data }) => setEvents(data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = async (eventId) => {
    setBusyId(eventId);
    try {
      await portalApi.post(`/portal/events/${eventId}/apply`);
      toast.success(t('portal.apply'));
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const withdraw = async (eventId) => {
    setBusyId(eventId);
    try {
      await portalApi.delete(`/portal/events/${eventId}/apply`);
      toast.success(t('portal.withdraw'));
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title={t('events.title')} subtitle={t('portal.upcomingEvents')} />

      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="card h-28" />)}</div>
      ) : events.length === 0 ? (
        <div className="card"><EmptyState icon={<FiCalendar />} message={t('portal.noEvents')} /></div>
      ) : (
        <div className="space-y-3">
          {events.map((e) => (
            <div key={e.id} className="card card-hover flex flex-wrap items-center gap-4 p-5">
              <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand text-white">
                <span className="text-lg leading-none font-bold">{new Date(e.startDate).getDate()}</span>
                <span className="text-[10px] font-semibold uppercase text-gold">
                  {new Date(e.startDate).toLocaleDateString(lang === 'bm' ? 'ms-MY' : 'en-MY', { month: 'short' })}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold text-stone-800 dark:text-zinc-100">{e.title}</h3>
                  {e.myRegistration && <StatusBadge status={e.myRegistration.status} />}
                </div>
                <p className="mt-0.5 text-xs text-stone-400 dark:text-zinc-500">
                  {fmtDateTime(e.startDate, lang)}
                  {e.endDate ? ` — ${fmtDateTime(e.endDate, lang)}` : ''}
                </p>
                {e.description && <p className="mt-1.5 line-clamp-2 text-sm text-stone-500 dark:text-zinc-400">{e.description}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-stone-400 dark:text-zinc-500">
                  {e.location && <span className="flex items-center gap-1"><FiMapPin /> {e.location}</span>}
                  <span className="flex items-center gap-1"><FiUsers /> {e._count?.registrations ?? 0}{e.maxVolunteers ? ` / ${e.maxVolunteers}` : ''}</span>
                  {e.department && <span className="badge badge-red">{e.department.name}</span>}
                  {e.program && <span className="badge badge-purple">{e.program.name}</span>}
                </div>
              </div>
              <div>
                {e.myRegistration ? (
                  <button
                    className="btn btn-secondary"
                    disabled={busyId === e.id}
                    onClick={() => withdraw(e.id)}
                  >
                    <FiX /> {t('portal.withdraw')}
                  </button>
                ) : (
                  <button
                    className="btn btn-primary"
                    disabled={busyId === e.id}
                    onClick={() => apply(e.id)}
                  >
                    <FiCheck /> {t('portal.apply')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
