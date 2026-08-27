import { useLanguage } from '../context/LanguageContext.jsx';

export default function LoadingScreen({ text }) {
  const { t } = useLanguage();
  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 overflow-hidden bg-brand">
      <div className="blob top-[-10%] right-[-5%] h-72 w-72 animate-float-drift bg-gold/15" />
      <div className="blob bottom-[-12%] left-[-5%] h-80 w-80 animate-float-slow bg-black/20" />
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Spinning gold ring */}
        <div className="absolute inset-0 animate-spin-slow rounded-full border-4 border-gold/30 border-t-gold" />
        <div className="absolute inset-2.5 animate-pulse-soft rounded-full border-2 border-gold/20" />
        {/* GG mark */}
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-lg ring-2 ring-gold/60">
          <img src="/logo.png" alt="Generasi Gemilang" className="h-full w-full object-cover" />
        </div>
      </div>
      <div className="relative text-center">
        <p className="animate-rise font-display text-xl font-bold text-white">Generasi Gemilang</p>
        <p className="mt-1 animate-rise text-sm text-red-200" style={{ animationDelay: '0.1s' }}>
          {text || t('common.loading')}
        </p>
      </div>
    </div>
  );
}
