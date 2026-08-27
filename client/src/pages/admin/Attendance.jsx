import { useEffect, useState } from 'react';
import { FiDownload, FiTrash2, FiClock } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import Avatar from '../../components/Avatar.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';
import { fmtDateTime, downloadCSV } from '../../utils/format.js';

export default function Attendance() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [events, setEvents] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [eventId, setEventId] = useState('');
  const [volunteerId, setVolunteerId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/events').then(({ data }) => setEvents(data)).catch(() => {});
    api.get('/volunteers').then(({ data }) => setVolunteers(data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (eventId) params.set('eventId', eventId);
    if (volunteerId) params.set('volunteerId', volunteerId);
    api
      .get(`/attendance?${params}`)
      .then(({ data }) => setRecords(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [eventId, volunteerId]);

  const remove = async (id) => {
    try {
      await api.delete(`/attendance/${id}`);
      setRecords((rs) => rs.filter((r) => r.id !== id));
      toast.success(t('common.delete'));
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const exportCsv = () => {
    const rows = records.map((r) => ({
      [t('attendance.volunteer')]: r.volunteer?.fullName || '',
      [t('attendance.event')]: r.event?.title || '',
      [t('attendance.role')]: r.role?.name || '',
      [t('attendance.hours')]: r.hoursLogged,
      [t('attendance.loggedAt')]: new Date(r.loggedAt).toISOString().slice(0, 10),
    }));
    downloadCSV(t('attendance.csvName'), rows);
  };

  const total = records.reduce((s, r) => s + (r.hoursLogged || 0), 0);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('attendance.title')}
        subtitle={t('attendance.subtitle')}
        actions={
          <button className="btn btn-secondary" onClick={exportCsv} disabled={!records.length}>
            <FiDownload /> {t('common.exportCsv')}
          </button>
        }
      />

      <div className="card mb-4 flex flex-wrap items-center gap-3 p-4">
        <select className="select w-auto min-w-52" value={eventId} onChange={(e) => setEventId(e.target.value)}>
          <option value="">{t('attendance.filterEvent')}</option>
          {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
        <select className="select w-auto min-w-52" value={volunteerId} onChange={(e) => setVolunteerId(e.target.value)}>
          <option value="">{t('attendance.filterVolunteer')}</option>
          {volunteers.map((v) => <option key={v.id} value={v.id}>{v.fullName}</option>)}
        </select>
        <div className="ml-auto flex items-center gap-2 text-sm font-semibold text-stone-600 dark:text-zinc-300">
          {t('common.total')}: <span className="font-display text-xl font-bold text-brand dark:text-red-300">{total}</span> {t('common.hours').toLowerCase()}
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-6">
            {[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-12" />)}
          </div>
        ) : records.length === 0 ? (
          <EmptyState icon={<FiClock />} message={t('attendance.noRecords')} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px]">
              <thead className="border-b border-stone-100 dark:border-zinc-800">
                <tr>
                  <th className="th">{t('attendance.volunteer')}</th>
                  <th className="th">{t('attendance.event')}</th>
                  <th className="th">{t('attendance.role')}</th>
                  <th className="th">{t('attendance.hours')}</th>
                  <th className="th">{t('attendance.loggedAt')}</th>
                  <th className="th" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
                {records.map((r) => (
                  <tr key={r.id} className="table-row">
                    <td className="td">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={r.volunteer?.fullName} src={r.volunteer?.avatarUrl} size={30} />
                        <span className="font-semibold">{r.volunteer?.fullName || '—'}</span>
                      </div>
                    </td>
                    <td className="td">{r.event?.title || '—'}</td>
                    <td className="td"><span className="badge badge-purple">{r.role?.name}</span></td>
                    <td className="td font-bold">{r.hoursLogged}</td>
                    <td className="td text-xs">{fmtDateTime(r.loggedAt, lang)}</td>
                    <td className="td text-right">
                      <button className="btn btn-ghost btn-sm" onClick={() => remove(r.id)}>
                        <FiTrash2 className="text-red-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
