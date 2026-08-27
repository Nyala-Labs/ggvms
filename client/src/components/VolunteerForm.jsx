import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { api } from '../api/client.js';
import { toYMD } from '../utils/format.js';

const TYPES = ['STUDENT', 'CORPORATE', 'INDIVIDUAL'];
const STATUSES = ['ACTIVE', 'INACTIVE', 'STOPPED', 'PENDING'];

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
        active
          ? 'bg-brand text-white shadow-sm'
          : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
      }`}
    >
      {children}
    </button>
  );
}

export default function VolunteerForm({ initial = {}, submitLabel, onSubmit, submitting }) {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    fullName: '',
    preferredName: '',
    icNumber: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    emergencyContact: '',
    emergencyPhone: '',
    volunteerType: 'STUDENT',
    company: '',
    status: 'ACTIVE',
    sourceOfAwareness: '',
    orientationDate: '',
    shirtReceived: false,
    notes: '',
    ...initial,
    dateOfBirth: initial.dateOfBirth ? toYMD(initial.dateOfBirth) : '',
    orientationDate: initial.orientationDate ? toYMD(initial.orientationDate) : '',
  });
  const [departmentIds, setDepartmentIds] = useState(initial.departmentIds || []);
  const [programIds, setProgramIds] = useState(initial.programIds || []);
  const [departments, setDepartments] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/meta/departments').then(({ data }) => setDepartments(data)).catch(() => {});
    api.get('/meta/programs').then(({ data }) => setPrograms(data)).catch(() => {});
  }, []);

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const toggle = (list, setList) => (id) =>
    setList((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    onSubmit({ ...form, departmentIds, programIds }).catch((err) => setError(err.message || t('common.error')));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card p-6">
        <h3 className="mb-4 text-sm font-bold text-stone-700 dark:text-zinc-200">{t('volunteers.profile')}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">
              {t('volunteers.fullName')} <span className="text-red-500">*</span>
            </label>
            <input required className="input" value={form.fullName} onChange={set('fullName')} />
          </div>
          <div>
            <label className="label">{t('volunteers.preferredName')}</label>
            <input className="input" value={form.preferredName} onChange={set('preferredName')} />
          </div>
          <div>
            <label className="label">{t('volunteers.icNumber')}</label>
            <input className="input" value={form.icNumber} onChange={set('icNumber')} placeholder="010101-10-1234" />
          </div>
          <div>
            <label className="label">{t('common.email')}</label>
            <input type="email" className="input" value={form.email} onChange={set('email')} />
          </div>
          <div>
            <label className="label">{t('common.phone')}</label>
            <input className="input" value={form.phone} onChange={set('phone')} placeholder="012-3456789" />
          </div>
          <div>
            <label className="label">{t('volunteers.dateOfBirth')}</label>
            <input type="date" className="input" value={form.dateOfBirth} onChange={set('dateOfBirth')} />
          </div>
          <div>
            <label className="label">{t('volunteers.volunteerType')}</label>
            <select className="select" value={form.volunteerType} onChange={set('volunteerType')}>
              {TYPES.map((tp) => (
                <option key={tp} value={tp}>{t(`type.${tp}`)}</option>
              ))}
            </select>
          </div>
          {form.volunteerType === 'CORPORATE' && (
            <div>
              <label className="label">{t('volunteers.company')}</label>
              <input className="input" value={form.company} onChange={set('company')} />
            </div>
          )}
          <div>
            <label className="label">{t('common.status')}</label>
            <select className="select" value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{t(`status.${s}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t('volunteers.sourceOfAwareness')}</label>
            <input className="input" value={form.sourceOfAwareness} onChange={set('sourceOfAwareness')} />
          </div>
          <div>
            <label className="label">{t('volunteers.orientationDate')}</label>
            <input type="date" className="input" value={form.orientationDate} onChange={set('orientationDate')} />
          </div>
          <div>
            <label className="label">{t('volunteers.emergencyContact')}</label>
            <input className="input" value={form.emergencyContact} onChange={set('emergencyContact')} />
          </div>
          <div>
            <label className="label">{t('volunteers.emergencyPhone')}</label>
            <input className="input" value={form.emergencyPhone} onChange={set('emergencyPhone')} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-2 flex cursor-pointer items-center gap-2 text-sm font-medium text-stone-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={form.shirtReceived}
                onChange={set('shirtReceived')}
                className="h-4 w-4 accent-brand"
              />
              {t('volunteers.shirtReceived')}
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t('volunteers.notes')}</label>
            <textarea className="textarea" rows={3} value={form.notes} onChange={set('notes')} />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="mb-1 text-sm font-bold text-stone-700 dark:text-zinc-200">{t('volunteers.departments')}</h3>
        <p className="mb-3 text-xs text-stone-400 dark:text-zinc-500">{t('common.optional')}</p>
        <div className="flex flex-wrap gap-2">
          {departments.map((d) => (
            <Chip key={d.id} active={departmentIds.includes(d.id)} onClick={() => toggle(departmentIds, setDepartmentIds)(d.id)}>
              {d.name}
            </Chip>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="mb-1 text-sm font-bold text-stone-700 dark:text-zinc-200">{t('volunteers.programs')}</h3>
        <p className="mb-3 text-xs text-stone-400 dark:text-zinc-500">{t('common.optional')}</p>
        <div className="flex flex-wrap gap-2">
          {programs.map((p) => (
            <Chip key={p.id} active={programIds.includes(p.id)} onClick={() => toggle(programIds, setProgramIds)(p.id)}>
              {p.name}
            </Chip>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-900/30 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button type="submit" disabled={submitting} className="btn btn-primary px-8">
          {submitting ? t('common.saving') : submitLabel}
        </button>
      </div>
    </form>
  );
}
