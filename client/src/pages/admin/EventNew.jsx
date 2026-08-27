import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/PageHeader.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';

const toLocalInput = (d) => {
  const dt = new Date(d);
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
};

export default function EventNew() {
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    startDate: toLocalInput(new Date(Date.now() + 7 * 86400000)),
    endDate: '',
    location: '',
    maxVolunteers: '',
    departmentId: '',
    programId: '',
  });
  const [departments, setDepartments] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/meta/departments').then(({ data }) => setDepartments(data)).catch(() => {});
    api.get('/meta/programs').then(({ data }) => setPrograms(data)).catch(() => {});
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/events', form);
      toast.success(t('events.save'));
      navigate(`/events/${data.id}`);
    } catch (err) {
      setError(apiErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title={t('events.add')} subtitle={t('events.subtitle')} />
      <form onSubmit={onSubmit} className="card max-w-3xl space-y-4 p-6">
        <div>
          <label className="label">
            {t('events.titleField')} <span className="text-red-500">*</span>
          </label>
          <input required className="input" value={form.title} onChange={set('title')} />
        </div>
        <div>
          <label className="label">{t('events.description')}</label>
          <textarea className="textarea" rows={3} value={form.description} onChange={set('description')} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">
              {t('events.startDate')} <span className="text-red-500">*</span>
            </label>
            <input required type="datetime-local" className="input" value={form.startDate} onChange={set('startDate')} />
          </div>
          <div>
            <label className="label">{t('events.endDate')}</label>
            <input type="datetime-local" className="input" value={form.endDate} onChange={set('endDate')} />
          </div>
          <div>
            <label className="label">{t('events.location')}</label>
            <input className="input" value={form.location} onChange={set('location')} />
          </div>
          <div>
            <label className="label">{t('events.maxVolunteers')}</label>
            <input type="number" min="1" className="input" value={form.maxVolunteers} onChange={set('maxVolunteers')} />
          </div>
          <div>
            <label className="label">{t('events.department')}</label>
            <select className="select" value={form.departmentId} onChange={set('departmentId')}>
              <option value="">—</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">{t('events.program')}</label>
            <select className="select" value={form.programId} onChange={set('programId')}>
              <option value="">—</option>
              {programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/events')}>
            {t('common.cancel')}
          </button>
          <button type="submit" disabled={submitting} className="btn btn-primary px-8">
            {submitting ? t('common.saving') : t('events.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
