import Modal from './Modal.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { FiAlertTriangle } from 'react-icons/fi';

export default function ConfirmModal({ open, onClose, onConfirm, title, message, confirmLabel, danger = false }) {
  const { t } = useLanguage();
  return (
    <Modal open={open} onClose={onClose} title={title || t('common.confirm')}>
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg ${
            danger ? 'bg-red-100 text-red-600' : 'bg-gold/40 text-amber-700'
          }`}
        >
          <FiAlertTriangle />
        </div>
        <p className="pt-1.5 text-sm text-stone-600 dark:text-zinc-300">{message}</p>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn btn-secondary" onClick={onClose}>
          {t('common.cancel')}
        </button>
        <button
          className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
          onClick={() => {
            onConfirm?.();
            onClose();
          }}
        >
          {confirmLabel || t('common.confirm')}
        </button>
      </div>
    </Modal>
  );
}
