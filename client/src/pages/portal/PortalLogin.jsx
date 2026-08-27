import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiShield } from 'react-icons/fi';
import { usePortalAuth } from '../../context/PortalAuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { apiErrorMessage } from '../../api/client.js';

export default function PortalLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = usePortalAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(email, password);
      toast.success(t('portal.welcome'));
      navigate('/portal');
    } catch (err) {
      setError(apiErrorMessage(err, t('portal.noAccess')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-surface relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      {/* Floating decorative blobs */}
      <div className="blob top-[-10%] left-[-6%] h-80 w-80 animate-float-drift bg-gold/20" />
      <div className="blob right-[6%] bottom-[-14%] h-96 w-96 animate-float-slow bg-brand-dark/40" />
      <div className="blob top-[24%] right-[30%] h-40 w-40 animate-float bg-gold/15" />

      <div className="relative w-full max-w-md">
        <div className="mb-6 animate-rise text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-lg ring-2 ring-gold/70">
            <img src="/logo.png" alt="Generasi Gemilang" className="h-full w-full object-cover" />
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold text-white">{t('auth.welcomeBack')}</h1>
          <p className="mt-1 text-sm text-red-200">{t('portal.loginSubtitle')}</p>
        </div>

        <div className="card animate-slide-up p-8 shadow-2xl">
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="group">
              <label className="label">{t('auth.email')}</label>
              <div className="relative">
                <FiMail className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400 transition-colors group-focus-within:text-brand" />
                <input type="email" required className="input pl-10" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div className="group">
              <label className="label">{t('auth.password')}</label>
              <div className="relative">
                <FiLock className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400 transition-colors group-focus-within:text-brand" />
                <input type={show ? 'text' : 'password'} required className="input pl-10 pr-11" value={password} onChange={(e) => setPassword(e.target.value)} />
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
            <button type="submit" disabled={submitting} className="btn btn-primary w-full">
              {submitting ? t('common.saving') : t('auth.login')} <FiArrowRight />
            </button>
          </form>
          <div className="mt-4 flex items-center justify-between text-xs">
            <Link to="/forgot-password" className="font-semibold text-brand hover:underline dark:text-red-300">
              {t('auth.forgotPassword')}
            </Link>
            <Link to="/register" className="font-semibold text-gold hover:underline">
              {t('register.title')} →
            </Link>
          </div>
        </div>

        {/* Staff (admin) login entry */}
        <Link
          to="/login-admin"
          className="group card card-hover animate-slide-up mt-4 flex items-center gap-4 border-dashed border-white/40 bg-white/5 p-4 backdrop-blur-sm"
          style={{ animationDelay: '0.1s' }}
        >
          <div className="icon-spin flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-2xl text-gold transition-colors group-hover:bg-white/25">
            <FiShield />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-white">Admin login</p>
            <p className="truncate text-xs text-red-200/80">Manage volunteers, events and impact</p>
          </div>
          <FiArrowRight className="shrink-0 text-red-200/70 transition-all duration-300 group-hover:translate-x-1 group-hover:text-gold" />
        </Link>
      </div>
    </div>
  );
}
