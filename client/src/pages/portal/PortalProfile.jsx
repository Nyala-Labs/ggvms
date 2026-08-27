import { useEffect, useState } from 'react';
import { FiEdit2, FiX, FiCheckCircle, FiClock, FiAlertCircle, FiSend } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import Avatar from '../../components/Avatar.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { usePortalAuth } from '../../context/PortalAuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { portalApi, apiErrorMessage } from '../../api/client.js';
import { fmtDate, fmtDateTime } from '../../utils/format.js';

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

export default function PortalProfile() {
  const { volunteer } = usePortalAuth();
  const { t, lang } = useLanguage();
  const toast = useToast();
  const [full, setFull] = useState(null);
  const [requests, setRequests] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);

  const load = () => {
    portalApi.get('/portal').then(({ data }) => setFull(data.volunteer)).catch(() => {});
    portalApi.get('/portal/profile/requests').then(({ data }) => setRequests(data)).catch(() => {});
  };
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const v = full || volunteer;
  const pending = requests.find((r) => r.status === 'PENDING');
  const recent = requests[0];

  const startEdit = () => {
    setForm({
      fullName: v?.fullName || '',
      preferredName: v?.preferredName || '',
      email: v?.email || '',
      phone: v?.phone || '',
      icNumber: v?.icNumber || '',
      company: v?.company || '',
      dateOfBirth: v?.dateOfBirth ? new Date(v.dateOfBirth).toISOString().slice(0, 10) : '',
      emergencyContact: v?.emergencyContact || '',
      emergencyPhone: v?.emergencyPhone || '',
      notes: v?.notes || '',
    });
    setEditing(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await portalApi.post('/portal/profile/requests', form);
      toast.success(t('profile.requestSent'));
      setEditing(false);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err, t('profile.requestError')));
    } finally {
      setBusy(false);
    }
  };

  const set = (key) => (ev) => setForm((f) => ({ ...f, [key]: ev.target.value }));

  const editableFields = [
    ['fullName', t('volunteers.fullName')],
    ['preferredName', t('volunteers.preferredName')],
    ['email', t('common.email')],
    ['phone', t('common.phone')],
    ['icNumber', t('volunteers.icNumber')],
    ['company', t('volunteers.company')],
    ['dateOfBirth', t('volunteers.dateOfBirth')],
    ['emergencyContact', t('volunteers.emergencyContact')],
    ['emergencyPhone', t('volunteers.emergencyPhone')],
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('portal.profile')}
        subtitle={t('portal.profileSubtitle')}
        actions={
          !editing && !pending ? (
            <button className="btn btn-primary" onClick={startEdit}>
              <FiEdit2 /> {t('profile.editProfile')}
            </button>
          ) : null
        }
      />

      {/* Pending request banner */}
      {pending && (
        <div className="animate-slide-up mb-4 flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-xl text-amber-600 dark:text-amber-300">
            <FiClock />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-800 dark:text-amber-200">{t('profile.pendingTitle')}</p>
            <p className="mt-0.5 text-xs text-amber-700/80 dark:text-amber-200/70">{t('profile.pendingHint')}</p>
          </div>
        </div>
      )}

      {/* Recent decision */}
      {!pending && recent && recent.status !== 'PENDING' && (
        <div className={`animate-slide-up mb-4 flex items-start gap-3 rounded-2xl border p-4 ${
          recent.status === 'APPROVED'
            ? 'border-emerald-300/60 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10'
            : 'border-red-300/60 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10'
        }`}>
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl ${
            recent.status === 'APPROVED' ? 'bg-emerald-400/20 text-emerald-600' : 'bg-red-400/20 text-red-600'
          } dark:text-emerald-300`}>
            {recent.status === 'APPROVED' ? <FiCheckCircle /> : <FiX />}
          </div>
          <div className="flex-1">
            <p className={`text-sm font-bold ${recent.status === 'APPROVED' ? 'text-emerald-800 dark:text-emerald-200' : 'text-red-800 dark:text-red-200'}`}>
              {recent.status === 'APPROVED' ? t('profile.approved') : t('profile.rejected')}
            </p>
            <p className="mt-0.5 text-xs opacity-70">
              {fmtDateTime(recent.reviewedAt || recent.createdAt, lang)}
              {recent.adminNote ? ` — ${recent.adminNote}` : ''}
            </p>
          </div>
        </div>
      )}

      <div className="card card-glow overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-brand to-brand-dark" />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex items-end gap-4">
            <Avatar name={v?.fullName} src={v?.avatarUrl} size={88} className="!ring-4 !ring-white dark:!ring-zinc-900" />
            <div className="pb-1">
              <h2 className="font-display text-2xl font-bold text-stone-800 dark:text-white">{v?.fullName}</h2>
              <p className="text-sm text-stone-400 dark:text-zinc-500">
                {v?.preferredName && `"${v.preferredName}" · `}
                {v?.email}
              </p>
            </div>
            <div className="ml-auto pb-1"><StatusBadge status={v?.status} /></div>
          </div>

          {editing ? (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {editableFields.map(([key, label]) => (
                  <div key={key}>
                    <label className="label">{label}</label>
                    <input
                      className="input"
                      type={key === 'dateOfBirth' ? 'date' : key === 'email' ? 'email' : 'text'}
                      value={form[key] ?? ''}
                      onChange={set(key)}
                    />
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="label">{t('volunteers.notes')}</label>
                  <textarea className="textarea" rows={3} value={form.notes ?? ''} onChange={set('notes')} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>{t('common.cancel')}</button>
                <button type="submit" disabled={busy} className="btn btn-primary">
                  <FiSend /> {busy ? t('common.saving') : t('profile.submitRequest')}
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <InfoRow label={t('volunteers.volunteerType')} value={t(`type.${v?.volunteerType}`)} />
                <InfoRow label={t('volunteers.icNumber')} value={v?.icNumber} />
                <InfoRow label={t('common.phone')} value={v?.phone} />
                <InfoRow label={t('volunteers.company')} value={v?.company} />
                <InfoRow label={t('volunteers.dateOfBirth')} value={fmtDate(v?.dateOfBirth, lang)} />
                <InfoRow label={t('volunteers.memberSince')} value={fmtDate(v?.createdAt, lang)} />
                <InfoRow label={t('volunteers.emergencyContact')} value={v?.emergencyContact} />
                <InfoRow label={t('volunteers.emergencyPhone')} value={v?.emergencyPhone} />
                <InfoRow label={t('portal.lastLogin')} value={v?.lastLoginAt ? fmtDateTime(v.lastLoginAt, lang) : t('volunteers.never')} />
              </div>

              <div className="mt-6">
                <p className="label">{t('volunteers.departments')}</p>
                <div className="flex flex-wrap gap-2">
                  {v?.departments?.length ? v.departments.map((d) => <span key={d.id} className="badge badge-red">{d.name}</span>) : <span className="text-xs text-stone-400">—</span>}
                </div>
              </div>
              <div className="mt-4">
                <p className="label">{t('volunteers.programs')}</p>
                <div className="flex flex-wrap gap-2">
                  {v?.programs?.length ? v.programs.map((p) => <span key={p.id} className="badge badge-purple">{p.name}</span>) : <span className="text-xs text-stone-400">—</span>}
                </div>
              </div>

              {v?.notes && (
                <div className="mt-6 rounded-xl bg-stone-50 p-4 text-sm text-stone-500 dark:bg-zinc-800 dark:text-zinc-400">
                  <span className="font-semibold">{t('volunteers.notes')}: </span>{v.notes}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* My requests history */}
      {requests.length > 0 && (
        <div className="mt-4 card p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-stone-700 dark:text-zinc-200">
            <FiAlertCircle className="text-brand" /> {t('profile.requestHistory')}
          </h3>
          <div className="space-y-2">
            {requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-stone-50 px-4 py-2.5 dark:bg-zinc-800/60">
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                  <StatusBadge status={r.status} />
                  <span>{fmtDateTime(r.createdAt, lang)}</span>
                  <span className="text-stone-400 dark:text-zinc-500">
                    {Object.keys(r.requestedData || {}).map((k) => t(FIELD_LABELS[k] || k) || k).join(', ')}
                  </span>
                </div>
                {r.status === 'REJECTED' && r.adminNote && (
                  <span className="text-xs text-red-500">{r.adminNote}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="rounded-xl bg-stone-50 px-4 py-3 dark:bg-zinc-800">
      <p className="text-[11px] font-bold tracking-wide text-stone-400 uppercase dark:text-zinc-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-stone-700 dark:text-zinc-200">{value || '—'}</p>
    </div>
  );
}
