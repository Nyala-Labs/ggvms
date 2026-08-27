import { useLanguage } from '../context/LanguageContext.jsx';

const COLOR_MAP = {
  // volunteers
  ACTIVE: 'badge-green',
  INACTIVE: 'badge-gray',
  STOPPED: 'badge-gray',
  PENDING: 'badge-gold',
  // registrations
  APPLIED: 'badge-blue',
  CONFIRMED: 'badge-green',
  NOT_JOINING: 'badge-gray',
  // issues
  OPEN: 'badge-red',
  IN_PROGRESS: 'badge-gold',
  RESOLVED: 'badge-green',
  DISMISSED: 'badge-gray',
  // profile change requests
  APPROVED: 'badge-green',
  REJECTED: 'badge-red',
};

export default function StatusBadge({ status }) {
  const { t } = useLanguage();
  const cls = COLOR_MAP[status] || 'badge-gray';
  return <span className={`badge ${cls}`}>{t(`status.${status}`)}</span>;
}
