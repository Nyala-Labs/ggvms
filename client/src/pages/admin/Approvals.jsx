import { useEffect, useState } from 'react';
import { FiCheck, FiX, FiUserCheck, FiClock, FiMessageSquare } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import Avatar from '../../components/Avatar.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';
import { fmtDateTime } from '../../utils/format.js';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];

const FIELD_LABELS = {
  fullName: 'volunteers.fullName',
  preferredName: 'volunteers.preferredName',
  email: 'common.email',
  phone: 'common.phone',
  icNumber: 'volunteers.icNumber',
  company: 'volunteers.company',
  dateOfBirth: 'volunteers.dateOfBirth',
  emergencyContact: 'volunteers.emergencyContact',
  emergencyPhone: 'volunteers.emergencyPhone',
  notes: 'volunteers.notes',
};

export default function Approvals() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('PENDING');
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    api.get(`/approvals?status=${status}`).then(({ data }) => setRequests(data)).catch(() => {});
  };
  useEffect(load, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  const review = async (id, action) => {
    setBusyId(id);
    try {
      await api.post(`/approvals/${id}/${action}`);
      toast.success(action === 'approve' ? t('approvals.approved') : t('approvals.rejected'));
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const label = (key) => (FIELD_LABELS[key] ? t(FIELD_LABELS[key]) : key);

  return (
    <div className="animate-fade-in">
      <PageHeader title={t('approvals.title')} subtitle={t('approvals.subtitle')} />

      {/* Status filter */}
      <div className="mb-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`btn btn-sm ${status === s ? 'btn-primary' : 'btn-secondary'}`}
          >
            {t(`approvals.${s.toLowerCase()}`)}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {requests.length === 0 ? (
          <div className="card"><EmptyState icon={<FiUserCheck />} message={t('approvals.noRequests')} /></div>
        ) : (
          requests.map((r) => (
            <div key={r.id} className="card card-glow p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={r.volunteer?.fullName} src={r.volunteer?.avatarUrl} size={40} />
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-stone-800 dark:text-zinc-100">
                      {r.volunteer?.fullName || '—'}
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-stone-400 dark:text-zinc-500">
                      <FiClock /> {fmtDateTime(r.createdAt, lang)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={r.status} />
              </div>

              {/* Diff table */}
              <div className="mt-4 overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-700">
                <table className="w-full">
                  <thead className="border-b border-stone-100 bg-stone-50 dark:border-zinc-800 dark:bg-zinc-800/60">
                    <tr>
                      <th className="th w-40">{t('approvals.field')}</th>
                      <th className="th">{t('approvals.current')}</th>
                      <th className="th">{t('approvals.requested')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
                    {Object.entries(r.requestedData || {}).map(([key, val]) => {
                      const current = key === 'dateOfBirth' && r.volunteer?.[key]
                        ? new Date(r.volunteer[key]).toLocaleDateString(lang === 'bm' ? 'ms-MY' : 'en-MY')
                        : r.volunteer?.[key] ?? '—';
                      const requested = key === 'dateOfBirth' && val
                        ? new Date(val).toLocaleDateString(lang === 'bm' ? 'ms-MY' : 'en-MY')
                        : (val ?? '—');
                      return (
                        <tr key={key} className="table-row">
                          <td className="td font-semibold">{label(key)}</td>
                          <td className="td text-stone-400 line-through decoration-red-300/70 dark:text-zinc-500">{current}</td>
                          <td className="td font-semibold text-brand dark:text-red-300">{requested}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {r.adminNote && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-gold/15 px-3 py-2 text-xs text-amber-800 dark:bg-gold/10 dark:text-amber-200">
                  <FiMessageSquare className="mt-0.5 shrink-0" />
                  <span><strong>{t('issues.adminNote')}:</strong> {r.adminNote}</span>
                </p>
              )}

              {r.status === 'PENDING' && (
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <button className="btn btn-danger btn-sm" disabled={busyId === r.id} onClick={() => review(r.id, 'reject')}>
                    <FiX /> {t('approvals.reject')}
                  </button>
                  <button className="btn btn-primary btn-sm" disabled={busyId === r.id} onClick={() => review(r.id, 'approve')}>
                    <FiCheck /> {t('approvals.approve')}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
