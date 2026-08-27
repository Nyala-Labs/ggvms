import { useState } from 'react';
import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Avatar from './Avatar.jsx';
import { usePortalAuth } from '../context/PortalAuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  FiHome,
  FiCalendar,
  FiClock,
  FiUser,
  FiLogOut,
  FiMoon,
  FiSun,
  FiMenu,
  FiGlobe,
  FiArrowLeft,
  FiHelpCircle,
  FiFolder,
} from 'react-icons/fi';

const NAV_ITEMS = [
  { to: '/portal', icon: <FiHome />, label: 'sidebar.dashboard', end: true },
  { to: '/portal/events', icon: <FiCalendar />, label: 'sidebar.events' },
  { to: '/portal/schedule', icon: <FiClock />, label: 'portal.schedule' },
  { to: '/portal/documents', icon: <FiFolder />, label: 'sidebar.documents' },
  { to: '/portal/support', icon: <FiHelpCircle />, label: 'support.title' },
  { to: '/portal/profile', icon: <FiUser />, label: 'portal.profile' },
];

export default function PortalLayout() {
  const [open, setOpen] = useState(false);
  const { volunteer, logout } = usePortalAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();

  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.info(t('common.logout'));
    navigate('/login');
  };

  const bottom = (
    <>
      <div className="flex items-center justify-between">
        <button
          onClick={toggleLang}
          className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/20"
        >
          <FiGlobe /> {lang === 'en' ? 'BM' : 'EN'}
        </button>
        <button
          onClick={toggleTheme}
          className="rounded-lg bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
        >
          {theme === 'dark' ? <FiSun /> : <FiMoon />}
        </button>
      </div>
      <div className="flex items-center gap-3 rounded-xl bg-white/10 p-2.5">
        <Avatar name={volunteer?.fullName} size={34} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold text-white">{volunteer?.fullName}</p>
          <p className="truncate text-[11px] text-red-200/80">{t(`type.${volunteer?.volunteerType || 'STUDENT'}`)}</p>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-lg p-2 text-red-100 transition-colors hover:bg-white/15 hover:text-white"
          title={t('common.logout')}
        >
          <FiLogOut />
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen">
      <Sidebar
        items={NAV_ITEMS}
        bottom={bottom}
        open={open}
        onClose={() => setOpen(false)}
        footerNote={
          <Link to="/" className="flex items-center gap-1.5 hover:underline">
            <FiArrowLeft /> {t('sidebar.portal')} → Staff
          </Link>
        }
      />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-stone-200 bg-[#faf7f2]/85 px-4 py-3 backdrop-blur-md lg:px-8 dark:border-zinc-800 dark:bg-[#141416]/85">
          <button
            className="rounded-lg p-2 text-stone-600 transition-colors hover:bg-stone-100 lg:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <FiMenu />
          </button>
          <div className="flex-1" />
          <span className="hidden items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-[11px] font-bold text-brand sm:flex dark:bg-brand/20 dark:text-red-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
            {t('sidebar.portal')}
          </span>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 lg:px-8">
          <div key={location.pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
