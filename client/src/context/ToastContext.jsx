import { createContext, useCallback, useContext, useState } from 'react';
import { FiCheckCircle, FiXCircle, FiInfo } from 'react-icons/fi';

const ToastContext = createContext(null);

const ICONS = {
  success: <FiCheckCircle className="shrink-0 text-lg text-emerald-500" />,
  error: <FiXCircle className="shrink-0 text-lg text-red-500" />,
  info: <FiInfo className="shrink-0 text-lg text-sky-500" />,
};

const BAR = {
  success: 'bg-emerald-500',
  error: 'bg-red-500',
  info: 'bg-sky-500',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (type, message) => {
      const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
      setToasts((ts) => [...ts, { id, type, message }]);
      setTimeout(() => remove(id), 4500);
    },
    [remove],
  );

  const toast = {
    success: (m) => push('success', m),
    error: (m) => push('error', m),
    info: (m) => push('info', m),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* Toast stack — fixed bottom-right */}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(92vw,360px)] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto relative flex animate-toast-in items-start gap-3 overflow-hidden rounded-xl border border-stone-200 bg-white p-3.5 pr-10 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
            role="status"
          >
            <span className={`absolute inset-y-0 left-0 w-1 ${BAR[t.type]}`} />
            <div className="flex items-center gap-2.5 pt-0.5">
              {ICONS[t.type]}
              <p className="text-sm font-medium text-stone-700">{t.message}</p>
            </div>
            <button
              onClick={() => remove(t.id)}
              className="absolute top-2.5 right-2.5 text-stone-400 transition-colors hover:text-stone-700"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
