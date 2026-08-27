import { useEffect, useState } from 'react';
import { FiCalendar, FiClock } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { portalApi } from '../../api/client.js';
import { fmtDate, fmtDateTime } from '../../utils/format.js';

export default function PortalSchedule() {
  const { t, lang } = useLanguage();
  const [registrations, setRegistrations] = useState([]);
  const [hours, setHours] = useState(null);

  useEffect(() => {
    portalApi.get('/portal/my-registrations').then(({ data }) => setRegistrations(data)).catch(() => {});
    portalApi.get('/portal/my-hours').then(({ data }) => setHours(data)).catch(() => {});
  }, []);

  return (
    <div className="animate-fade-in">
      <PageHeader title={t('portal.schedule')} subtitle={t('portal.scheduleSubtitle')} />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Registrations */}
        <div className="card overflow-hidden">
          <div className="border-b border-stone-100 px-5 py-4 dark:border-zinc-800">
            <h3 className="text-sm font-bold text-stone-700 dark:text-zinc-200">{t('portal.myRegistrations')}</h3>
          </div>
          {registrations.length === 0 ? (
            <EmptyState icon={<FiCalendar />} message={t('portal.noRegistrations')} />
          ) : (
            <ul className="divide-y divide-stone-100 dark:divide-zinc-800">
              {registrations.map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-stone-700 dark:text-zinc-200">{r.event?.title}</p>
                    <p className="mt-0.5 text-xs text-stone-400 dark:text-zinc-500">
                      {t('portal.registeredOn')} {fmtDateTime(r.appliedAt, lang)}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Hours history */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4 dark:border-zinc-800">
            <h3 className="text-sm font-bold text-stone-700 dark:text-zinc-200">{t('portal.myHours')}</h3>
            <span className="font-display text-xl font-bold text-brand dark:text-red-300">{hours?.totalHours ?? 0}</span>
          </div>
          {!hours?.assignments?.length ? (
            <EmptyState icon={<FiClock />} message={t('portal.noHistory')} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-stone-100 dark:border-zinc-800">
                  <tr>
                    <th className="th">{t('attendance.event')}</th>
                    <th className="th">{t('attendance.role')}</th>
                    <th className="th">{t('attendance.hours')}</th>
                    <th className="th">{t('portal.loggedOn')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
                  {hours.assignments.map((a) => (
                    <tr key={a.id} className="table-row">
                      <td className="td font-semibold">{a.event?.title}</td>
                      <td className="td"><span className="badge badge-purple">{a.role?.name}</span></td>
                      <td className="td font-bold">{a.hoursLogged}</td>
                      <td className="td text-xs">{fmtDate(a.loggedAt, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
