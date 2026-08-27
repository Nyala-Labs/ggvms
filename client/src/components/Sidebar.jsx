import { NavLink } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Sidebar({ items, bottom, open, onClose, footerNote }) {
  const { t } = useLanguage();
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`sidebar-surface fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col shadow-2xl transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-2 ring-gold/60">
            <img src="/logo.png" alt="Generasi Gemilang" className="h-full w-full object-cover" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-sm font-bold text-white">Generasi Gemilang</p>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-gold uppercase">
              Volunteer VMS
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="mt-2 flex-1 space-y-1 overflow-y-auto px-3">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) => `sidebar-link relative ${isActive ? 'active' : ''}`}
            >
              <span className="text-lg">{item.icon}</span>
              {t(item.label)}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="space-y-3 border-t border-white/10 p-4">
          {bottom}
          {footerNote && (
            <p className="px-1 text-[11px] text-red-200/70">{footerNote}</p>
          )}
        </div>
      </aside>
    </>
  );
}
