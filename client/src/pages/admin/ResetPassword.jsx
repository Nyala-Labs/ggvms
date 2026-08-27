import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiLock, FiEye, FiEyeOff, FiArrowLeft } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';

export default function ResetPassword() {
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') || '';

  const [valid, setValid] = useState(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/auth/verify-reset/${token}`)
      .then(({ data }) => setValid(data.valid))
      .catch(() => setValid(false));
  }, [token]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setError(t('auth.invalidCredentials'));
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { token, password });
      toast.success(t('auth.resetSuccess'));
      navigate('/login-admin');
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

          {valid === null && <p className="py-8 text-center text-sm text-stone-500">{t('common.loading')}</p>}

          {valid === false && (
            <div className="py-6 text-center">
              <p className="text-sm font-medium text-red-600 dark:text-red-300">{t('auth.tokenInvalid')}</p>
            </div>
          )}

          {valid === true && (
            <>
              <h2 className="font-display text-2xl font-bold text-stone-800 dark:text-white">
                {t('auth.resetPassword')}
              </h2>
              <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">{t('auth.resetSubtitle')}</p>
              <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="label">{t('auth.newPassword')}</label>
                  <div className="relative">
                    <FiLock className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400" />
                    <input
                      type={show ? 'text' : 'password'}
                      required
                      minLength={8}
                      className="input pl-10 pr-11"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShow((s) => !s)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-stone-400 transition-all hover:scale-110 hover:text-stone-600"
                      aria-label="Toggle password"
                    >
                      {show ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="label">{t('auth.confirmPassword')}</label>
                  <div className="relative">
                    <FiLock className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400" />
                    <input
                      type={show ? 'text' : 'password'}
                      required
                      minLength={8}
                      className="input pl-10 pr-11"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShow((s) => !s)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-stone-400 transition-all hover:scale-110 hover:text-stone-600"
                      aria-label="Toggle password"
                    >
                      {show ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                {error && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-900/30 dark:text-red-300">
                    {error}
                  </p>
                )}
                <button type="submit" disabled={submitting} className="btn btn-primary w-full">
                  {submitting ? t('common.saving') : t('auth.resetPassword')}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
