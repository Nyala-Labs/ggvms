import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiUsers } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { apiErrorMessage } from '../../api/client.js';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(email, password);
      toast.success(t('auth.welcomeBack'));
      navigate('/');
    } catch (err) {
      setError(apiErrorMessage(err, t('auth.invalidCredentials')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-surface relative flex min-h-screen overflow-hidden">
      {/* Floating decorative blobs (non-interactive ambient animation) */}
      <div className="blob top-[-8%] right-[-6%] h-80 w-80 animate-float-drift bg-gold/20" />
      <div className="blob bottom-[-12%] left-[8%] h-96 w-96 animate-float-slow bg-brand-dark/40" />
      <div className="blob top-[30%] left-[38%] h-40 w-40 animate-float bg-gold/15" />

      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between p-12 lg:flex">
        <div className="flex animate-rise items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-lg ring-2 ring-gold/70">
            <img src="/logo.png" alt="Generasi Gemilang" className="h-full w-full object-cover" />
          </div>
          <div>
            <p className="font-display text-lg font-bold text-white">Generasi Gemilang</p>
            <p className="text-[10px] font-semibold tracking-[0.25em] text-gold uppercase">
              Volunteer Management System
            </p>
          </div>
        </div>
        <div className="animate-rise-slow">
          <h1 className="font-display text-4xl leading-tight font-bold text-white">
            Building brighter futures,
            <br />
            <span className="text-gradient-animated">one volunteer at a time.</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-red-100/90">
            Manage volunteers, events, attendance and impact reports — all in one place.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-red-200/80">
          <span className="h-2 w-2 animate-pulse rounded-full bg-gold" />
          Keep changing lives with every signup
        </div>
      </div>

      {/* Form */}
      <div className="relative flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="card animate-slide-up p-8 shadow-2xl">
            <div className="mb-6 flex flex-col items-center lg:hidden">
              <img src="/logo.png" alt="Generasi Gemilang" className="h-16 w-16 rounded-2xl object-cover shadow-md" />
              <p className="mt-1 text-sm font-semibold text-stone-600">Generasi Gemilang VMS</p>
            </div>
            <h2 className="font-display text-2xl font-bold text-stone-800 dark:text-white">
              {t('auth.welcomeBack')}
            </h2>
            <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">{t('auth.loginSubtitle')}</p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div className="group">
                <label className="label">{t('auth.email')}</label>
                <div className="relative">
                  <FiMail className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400 transition-colors group-focus-within:text-brand" />
                  <input
                    type="email"
                    required
                    className="input pl-10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@gg.com"
                  />
                </div>
              </div>
              <div className="group">
                <label className="label">{t('auth.password')}</label>
                <div className="relative">
                  <FiLock className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400 transition-colors group-focus-within:text-brand" />
                  <input
                    type={show ? 'text' : 'password'}
                    required
                    className="input pr-11 pl-10"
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

              {error && (
                <p className="animate-pop rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-900/30 dark:text-red-300">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between text-sm">
                <Link
                  to="/admin/forgot-password"
                  className="font-semibold text-brand transition-colors hover:text-brand-dark dark:text-red-300"
                >
                  {t('auth.forgotPassword')}
                </Link>
              </div>

              <button type="submit" disabled={submitting} className="btn btn-primary w-full">
                {submitting ? t('common.saving') : t('auth.login')}
                {!submitting && <FiArrowRight className="transition-transform group-hover:translate-x-0.5" />}
              </button>
            </form>

            <div className="mt-4 text-center text-xs text-stone-500 dark:text-zinc-400">
              Volunteer?{' '}
              <Link to="/login" className="font-semibold text-brand hover:underline dark:text-red-300">
                {t('auth.login')}
              </Link>
            </div>
          </div>

          {/* Volunteer portal entry */}
          <Link
            to="/login"
            className="group card card-hover animate-slide-up mt-4 flex items-center gap-4 border-dashed p-4"
            style={{ animationDelay: '0.1s' }}
          >
            <div className="icon-spin flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold/25 text-2xl text-amber-700 transition-colors group-hover:bg-gold/40 dark:text-amber-300">
              <FiUsers />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold text-stone-800 dark:text-white">
                {t('portal.login')}
              </p>
              <p className="truncate text-xs text-stone-500 dark:text-zinc-400">
                {t('portal.loginSubtitle')}
              </p>
            </div>
            <FiArrowRight className="shrink-0 text-stone-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-brand dark:text-zinc-500 dark:group-hover:text-red-300" />
          </Link>
        </div>
      </div>
    </div>
  );
}
