import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle, FiArrowLeft } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';

const TYPES = ['STUDENT', 'CORPORATE', 'INDIVIDUAL'];
const SOURCES = ['Instagram', 'Facebook', 'TikTok', 'Friend', 'Website', 'Corporate Partner', 'Radio', 'Other'];

export default function Register() {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    fullName: '',
    preferredName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    volunteerType: 'STUDENT',
    company: '',
    sourceOfAwareness: '',
    emergencyContact: '',
    emergencyPhone: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/public/register', form);
      setDone(true);
    } catch (err) {
      setError(apiErrorMessage(err, t('register.alreadyRegistered')));
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="login-surface flex min-h-screen items-center justify-center p-6">
        <div className="card animate-pop w-full max-w-md p-10 text-center shadow-2xl">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
            <FiCheckCircle />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold text-stone-800 dark:text-white">
            Terima kasih! Thank you! 🎉
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            {t('register.success')}
          </p>
          <Link to="/" className="mt-6 inline-block text-sm font-semibold text-brand hover:underline dark:text-red-300">
            {t('auth.backToLogin')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="login-surface min-h-screen">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-100 hover:text-gold">
          <FiArrowLeft /> {t('auth.backToLogin')}
        </Link>
        <div className="card animate-slide-up mt-4 p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-md ring-2 ring-gold/60">
              <img src="/logo.png" alt="Generasi Gemilang" className="h-full w-full object-cover" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-stone-800 dark:text-white">
                {t('register.title')}
              </h1>
              <p className="text-sm text-stone-500 dark:text-zinc-400">{t('register.subtitle')}</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="mt-7 grid gap-4 sm:grid-cols-2">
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
              <label className="label">
                {t('common.email')} <span className="text-red-500">*</span>
              </label>
              <input required type="email" className="input" value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label className="label">{t('common.phone')}</label>
              <input className="input" value={form.phone} onChange={set('phone')} placeholder="012-3456789" />
            </div>
            <div>
              <label className="label">{t('register.volunteerType')}</label>
              <select className="select" value={form.volunteerType} onChange={set('volunteerType')}>
                {TYPES.map((tp) => (
                  <option key={tp} value={tp}>
                    {t(`type.${tp}`)}
                  </option>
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
              <label className="label">{t('volunteers.dateOfBirth')}</label>
              <input type="date" className="input" value={form.dateOfBirth} onChange={set('dateOfBirth')} />
            </div>
            <div>
              <label className="label">{t('register.source')}</label>
              <select className="select" value={form.sourceOfAwareness} onChange={set('sourceOfAwareness')}>
                <option value="">—</option>
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{t('volunteers.emergencyContact')}</label>
              <input className="input" value={form.emergencyContact} onChange={set('emergencyContact')} />
            </div>
            <div>
              <label className="label">{t('volunteers.emergencyPhone')}</label>
              <input className="input" value={form.emergencyPhone} onChange={set('emergencyPhone')} />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 sm:col-span-2 dark:bg-red-900/30 dark:text-red-300">
                {error}
              </p>
            )}

            <div className="sm:col-span-2">
              <button type="submit" disabled={submitting} className="btn btn-primary w-full">
                {submitting ? t('common.saving') : t('register.submit')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
