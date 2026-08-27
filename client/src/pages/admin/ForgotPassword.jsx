import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-surface flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="card animate-slide-up p-8 shadow-2xl">
          <Link to="/login-admin" className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-brand dark:text-zinc-400">
            <FiArrowLeft /> {t('auth.backToLogin')}
          </Link>

          {sent ? (
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
                <FiCheckCircle />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-stone-800 dark:text-white">
                {t('auth.checkEmail')}
              </h2>
              <p className="mt-2 text-sm text-stone-500 dark:text-zinc-400">{t('auth.resetLinkSent')}</p>
            </div>
          ) : (
            <>
              <h2 className="font-display text-2xl font-bold text-stone-800 dark:text-white">
                {t('auth.forgotPassword')}
              </h2>
              <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">{t('auth.forgotSubtitle')}</p>
              <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="label">{t('auth.email')}</label>
                  <div className="relative">
                    <FiMail className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400" />
                    <input
                      type="email"
                      required
                      className="input pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@organization.org"
                    />
                  </div>
                </div>
                {error && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-900/30 dark:text-red-300">
                    {error}
                  </p>
                )}
                <button type="submit" disabled={submitting} className="btn btn-primary w-full">
                  {submitting ? t('common.saving') : t('auth.sendResetLink')}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
