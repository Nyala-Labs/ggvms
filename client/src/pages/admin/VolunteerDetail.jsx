import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import {
  FiArrowLeft, FiEdit2, FiClock, FiCalendar, FiUserPlus, FiKey,
  FiCheckCircle, FiXCircle, FiUsers, FiEye, FiEyeOff,
} from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import Avatar from '../../components/Avatar.jsx';
import StatCard from '../../components/StatCard.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import Modal from '../../components/Modal.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';
import { fmtDate, fmtDateTime, monthLabel } from '../../utils/format.js';

export default function VolunteerDetail() {
  const { id } = useParams();
  const { t, lang } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  const [v, setV] = useState(null);
  const [error, setError] = useState('');
  const [portalModal, setPortalModal] = useState(null); // 'enable' | 'reset' | null
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmActivate, setConfirmActivate] = useState(false);
  const [activating, setActivating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const load = () => {
    api.get(`/volunteers/${id}`).then(({ data }) => setV(data)).catch(() => setError(t('common.notFound')));
  };
  useEffect(load, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const hoursData = useMemo(() => {
    if (!v) return [];
    const map = {};
    for (const a of v.assignments || []) {
      const key = new Date(a.loggedAt).toISOString().slice(0, 7);
      map[key] = (map[key] || 0) + (a.hoursLogged || 0);
    }
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([m, hours]) => ({ label: monthLabel(m, lang), hours }));
  }, [v, lang]);

  const handlePortal = async () => {
    setBusy(true);
    try {
      const body = password ? { password } : {};
      const url = portalModal === 'reset' ? `/volunteer-auth/reset/${id}` : `/volunteer-auth/enable/${id}`;
      const { data } = await api[portalModal === 'reset' ? 'patch' : 'post'](url, body);
      toast.success(data.message);
      setPortalModal(null);
      setPassword('');
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleActivate = async () => {
    setActivating(true);
    try {
      const { data } = await api.post('/volunteers/bulk-activate', { ids: [v.id] });
      toast.success(t('volunteers.activated').replace('{count}', data.activated));
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setActivating(false);
    }
  };

  if (error) {
    return (
      <div className="card mt-10 p-10 text-center">
        <p className="text-sm text-stone-500">{error}</p>
        <Link to="/volunteers" className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">
          ← {t('sidebar.volunteers')}
        </Link>
      </div>
    );
  }
  if (!v) {
    return (
      <div>
        <PageHeader title={t('volunteers.profile')} />
        <div className="space-y-4">
          <div className="card h-40" />
          <div className="grid gap-4 sm:grid-cols-3">{<div className="card h-24" />}{<div className="card h-24" />}{<div className="card h-24" />}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('volunteers.profile')}
        actions={
          <>
            <button className="btn btn-secondary" onClick={() => navigate(-1)}>
              <FiArrowLeft /> {t('common.back')}
            </button>
            <Link to={`/volunteers/${v.id}/edit`} className="btn btn-primary">
              <FiEdit2 /> {t('common.edit')}
            </Link>
          </>
        }
      />

      {/* Header card */}
      <div className="card card-glow animate-rise overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-brand to-brand-dark" />
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <Avatar name={v.fullName} src={v.avatarUrl} size={84} className="!ring-4 !ring-white dark:!ring-zinc-900" />
              <div className="pb-1">
                <h2 className="font-display text-2xl font-bold text-stone-800 dark:text-white">{v.fullName}</h2>
                <p className="text-sm text-stone-400 dark:text-zinc-500">
                  {v.preferredName && `"${v.preferredName}" · `}
                  {v.email || '—'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pb-1">
              <StatusBadge status={v.status} />
              <span className="badge badge-blue">{t(`type.${v.volunteerType}`)}</span>
              {v.shirtReceived && <span className="badge badge-gold">{t('volunteers.shirt')} ✓</span>}
              {v.status === 'PENDING' && (
                <button
                  className="btn btn-primary"
                  style={{
                    backgroundColor: '#16a34a',
                    borderColor: '#16a34a',
                    color: '#fff',
                    padding: '0.6rem 1.5rem',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(22,163,74,0.3)',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#15803d';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(22,163,74,0.45)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#16a34a';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(22,163,74,0.3)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                  onClick={() => setConfirmActivate(true)}
                  disabled={activating}
                >
                  <FiCheckCircle /> {t('volunteers.activate')}
                </button>
              )}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {(v.departments || []).map((d) => (
              <span key={d.id} className="badge badge-red">{d.name}</span>
            ))}
            {(v.programs || []).map((p) => (
              <span key={p.id} className="badge badge-purple">{p.name}</span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-stone-500 sm:grid-cols-4 dark:text-zinc-400">
            <div><span className="font-semibold text-stone-700 dark:text-zinc-200">{t('volunteers.ic')}:</span> {v.icNumber || '—'}</div>
            <div><span className="font-semibold text-stone-700 dark:text-zinc-200">{t('common.phone')}:</span> {v.phone || '—'}</div>
            <div><span className="font-semibold text-stone-700 dark:text-zinc-200">{t('volunteers.memberSince')}:</span> {fmtDate(v.createdAt, lang)}</div>
            <div><span className="font-semibold text-stone-700 dark:text-zinc-200">{t('volunteers.orientation')}:</span> {fmtDate(v.orientationDate, lang)}</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stagger mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard icon={<FiClock />} color="red" label={t('volunteers.totalHours')} value={v.totalHours} />
        <StatCard icon={<FiCalendar />} color="green" label={t('volunteers.eventsJoined')} value={v.assignments?.length || 0} />
        <StatCard icon={<FiUsers />} color="blue" label={t('volunteers.registrations')} value={v.registrations?.length || 0} />
      </div>

      <div className="stagger mt-4 grid gap-4 lg:grid-cols-2">
        {/* Hours chart */}
        <div className="card card-glow p-5">
          <h3 className="mb-4 text-sm font-bold text-stone-700 dark:text-zinc-200">{t('volunteers.hoursByMonth')}</h3>
          {hoursData.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={hoursData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="hoursBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#BE1A1A" />
                    <stop offset="100%" stopColor="#E35A4B" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e0d8" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e5e0d8', fontSize: 12 }} cursor={{ fill: 'rgba(190,26,26,0.06)' }} />
                <Bar dataKey="hours" fill="url(#hoursBar)" radius={[6, 6, 0, 0]} animationDuration={800} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon={<FiClock />} message={t('volunteers.noHistory')} />
          )}
        </div>

        {/* Portal panel */}
        <div className="card card-glow p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-700 dark:text-zinc-200">{t('volunteers.portalPanel')}</h3>
            {v.portalEnabled ? (
              <span className="badge badge-green"><FiCheckCircle /> {t('volunteers.portalEnabled')}</span>
            ) : (
              <span className="badge badge-gray"><FiXCircle /> {t('volunteers.portalDisabled')}</span>
            )}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-stone-400 dark:text-zinc-500">
            {v.portalEnabled ? t('volunteers.lastLogin') + ': ' + (v.lastLoginAt ? fmtDateTime(v.lastLoginAt, lang) : t('volunteers.never')) : t('volunteers.portalDisabledHint')}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {!v.portalEnabled && (
              <button className="btn btn-gold btn-sm" onClick={() => setPortalModal('enable')}>
                <FiUserPlus /> {t('volunteers.enablePortal')}
              </button>
            )}
            {v.portalEnabled && (
              <button className="btn btn-secondary btn-sm" onClick={() => setPortalModal('reset')}>
                <FiKey /> {t('volunteers.resetPortalPassword')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Event history */}
      <div className="card card-glow animate-rise mt-4 overflow-hidden" style={{ animationDelay: '0.1s' }}>
        <div className="border-b border-stone-100 px-5 py-4 dark:border-zinc-800">
          <h3 className="text-sm font-bold text-stone-700 dark:text-zinc-200">{t('volunteers.eventHistory')}</h3>
        </div>
        {v.assignments?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <thead className="border-b border-stone-100 dark:border-zinc-800">
                <tr>
                  <th className="th">{t('attendance.event')}</th>
                  <th className="th">{t('attendance.role')}</th>
                  <th className="th">{t('attendance.hours')}</th>
                  <th className="th">{t('attendance.loggedAt')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
                {v.assignments.map((a) => (
                  <tr key={a.id} className="table-row">
                    <td className="td font-semibold">{a.event?.title}</td>
                    <td className="td"><span className="badge badge-purple">{a.role?.name}</span></td>
                    <td className="td font-bold">{a.hoursLogged}</td>
                    <td className="td">{fmtDate(a.loggedAt, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<FiCalendar />} message={t('volunteers.noHistory')} />
        )}
      </div>

      {/* Activate confirmation modal */}
      <ConfirmModal
        open={confirmActivate}
        onClose={() => setConfirmActivate(false)}
        onConfirm={handleActivate}
        title={t('volunteers.activate')}
        message={t('volunteers.activateConfirm')}
      />

      {/* Portal password modal */}
      <Modal
        open={!!portalModal}
        onClose={() => { setPortalModal(null); setPassword(''); }}
        title={portalModal === 'reset' ? t('volunteers.resetPortalPassword') : t('volunteers.enablePortal')}
      >
        <div className="space-y-4">
          <p className="text-sm text-stone-500 dark:text-zinc-400">
            {t('volunteers.setPortalPassword')} — {t('volunteers.tempPasswordHint')}
          </p>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className="input pr-11"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-stone-400 transition-all hover:scale-110 hover:text-stone-600"
              aria-label="Toggle password"
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          <div className="flex justify-end gap-2">
            <button className="btn btn-secondary" onClick={() => { setPortalModal(null); setPassword(''); }}>
              {t('common.cancel')}
            </button>
            <button className="btn btn-primary" disabled={busy} onClick={handlePortal}>
              {busy ? t('common.saving') : t('common.confirm')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
