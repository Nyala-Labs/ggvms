import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function NotFound() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const home = user ? '/' : '/login';
  // Note: /login is now the volunteer login (main). Admin uses /login-admin.

  return (
    <div className="login-surface flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl bg-white shadow-2xl ring-4 ring-gold/60">
        <img src="/logo.png" alt="Generasi Gemilang" className="h-full w-full object-cover" />
      </div>
      <h1 className="mt-8 font-display text-2xl font-bold text-white">{t('notFound.title')}</h1>
      <p className="mt-2 max-w-md text-sm text-red-200">{t('notFound.subtitle')}</p>
      <Link
        to={home}
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-stone-900 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
      >
        <FiArrowLeft /> {t(user ? 'notFound.home' : 'auth.login')}
      </Link>
    </div>
  );
}
