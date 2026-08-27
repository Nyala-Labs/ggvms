import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlus, FiSearch, FiEye, FiEdit2, FiArchive, FiUsers, FiRefreshCw, FiChevronLeft, FiChevronRight, FiCheckCircle } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import Avatar from '../../components/Avatar.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';

const PAGE_SIZE = 10;
const TYPES = ['STUDENT', 'CORPORATE', 'INDIVIDUAL'];
const STATUSES = ['ACTIVE', 'INACTIVE', 'STOPPED', 'PENDING'];

export default function Volunteers() {
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();

  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [toArchive, setToArchive] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [activating, setActivating] = useState(false);
  const [confirmActivate, setConfirmActivate] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(search), 350);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debounced, type, status, showArchived]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (debounced) params.set('search', debounced);
    if (type) params.set('type', type);
    if (status) params.set('status', status);
    if (showArchived) params.set('archived', 'true');
    api
      .get(`/volunteers?${params}`)
      .then(({ data }) => alive && setVolunteers(data))
      .catch(() => alive && toast.error(t('common.error')))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, type, status, showArchived]);

  const toggleArchive = async (v) => {
    try {
      await api.delete(`/volunteers/${v.id}`);
      toast.success(v.archivedAt ? t('common.restore') : t('common.archive'));
      // refresh
      const params = new URLSearchParams();
      if (debounced) params.set('search', debounced);
      if (type) params.set('type', type);
      if (status) params.set('status', status);
      if (showArchived) params.set('archived', 'true');
      const res = await api.get(`/volunteers?${params}`);
      setVolunteers(res.data);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalPages = Math.max(1, Math.ceil(volunteers.length / PAGE_SIZE));
  const paged = volunteers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSelectAll = () => {
    if (selected.size === paged.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(paged.map((v) => v.id)));
    }
  };

  const allSelected = paged.length > 0 && selected.size === paged.length;
  const selectedVolunteers = volunteers.filter((v) => selected.has(v.id));
  const pendingCount = selectedVolunteers.filter((v) => v.status === 'PENDING').length;
  const canActivateAll = selected.size > 0 && pendingCount > 0 && pendingCount === selectedVolunteers.length;

  const handleBulkActivate = async () => {
    if (!canActivateAll) return;
    setActivating(true);
    try {
      const ids = [...selected];
      const { data } = await api.post('/volunteers/bulk-activate', { ids });
      toast.success(t('volunteers.activated').replace('{count}', data.activated));
      setSelected(new Set());
      setConfirmActivate(false);
      // Refresh list
      const params = new URLSearchParams();
      if (debounced) params.set('search', debounced);
      if (type) params.set('type', type);
      if (status) params.set('status', status);
      if (showArchived) params.set('archived', 'true');
      const res = await api.get(`/volunteers?${params}`);
      setVolunteers(res.data);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setActivating(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('volunteers.title')}
        subtitle={t('volunteers.subtitle')}
        actions={
          <button className="btn btn-primary" onClick={() => navigate('/volunteers/new')}>
            <FiPlus /> {t('volunteers.add')}
          </button>
        }
      />

      {/* Filters */}
      <div className="card mb-4 flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-56 flex-1">
          <FiSearch className="absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400" />
          <input
            className="input pl-10"
            placeholder={t('volunteers.searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="select w-auto" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">{t('volunteers.allTypes')}</option>
          {TYPES.map((tp) => (
            <option key={tp} value={tp}>{t(`type.${tp}`)}</option>
          ))}
        </select>
        <select className="select w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t('volunteers.allStatuses')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{t(`status.${s}`)}</option>
          ))}
        </select>
        <button
          onClick={() => setShowArchived((s) => !s)}
          className={`btn btn-sm ${showArchived ? 'btn-gold' : 'btn-secondary'}`}
        >
          <FiArchive /> {t('common.archived')}
        </button>
      </div>

      {/* Bulk actions bar */}
      {selected.size > 0 && (
        <div className="card mb-4 flex flex-wrap items-center gap-3 border-brand/30 bg-brand/5 p-4 animate-slide-up">
          <span className="text-sm font-semibold text-stone-700 dark:text-zinc-200">
            {t('volunteers.selected').replace('{count}', selected.size)}
          </span>
          {canActivateAll && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setConfirmActivate(true)}
              disabled={activating}
            >
              <FiCheckCircle /> {t('volunteers.activateAll')}
            </button>
          )}
          {!canActivateAll && pendingCount === 0 && selected.size > 0 && (
            <span className="text-xs text-stone-400 dark:text-zinc-500">
              {t('volunteers.noPendingSelected')}
            </span>
          )}
          <button
            className="btn btn-ghost btn-sm ml-auto"
            onClick={() => setSelected(new Set())}
          >
            Clear
          </button>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-6">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-14" />
            ))}
          </div>
        ) : paged.length === 0 ? (
          <EmptyState icon={<FiUsers />} message={t('volunteers.noVolunteers')} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-stone-100 dark:border-zinc-800">
                <tr>
                  <th className="th w-10">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-stone-300 text-brand focus:ring-brand dark:border-zinc-600"
                    />
                  </th>
                  <th className="th">{t('common.name')}</th>
                  <th className="th">{t('common.email')}</th>
                  <th className="th">{t('volunteers.type')}</th>
                  <th className="th">{t('common.status')}</th>
                  <th className="th">{t('volunteers.totalHours')}</th>
                  <th className="th text-right">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
                {paged.map((v) => (
                  <tr key={v.id} className={`table-row cursor-pointer ${selected.has(v.id) ? 'bg-brand/5' : ''}`} onClick={() => navigate(`/volunteers/${v.id}`)}>
                    <td className="td" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.has(v.id)}
                        onChange={() => toggleSelect(v.id)}
                        className="h-4 w-4 rounded border-stone-300 text-brand focus:ring-brand dark:border-zinc-600"
                      />
                    </td>
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <Avatar name={v.fullName} src={v.avatarUrl} size={36} />
                        <div>
                          <p className="font-semibold text-stone-800 dark:text-zinc-100">{v.fullName}</p>
                          <p className="text-xs text-stone-400 dark:text-zinc-500">
                            {v.preferredName && `(${v.preferredName}) · `}
                            {v.departments?.slice(0, 2).map((d) => d.name).join(', ') || '—'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="td">
                      <p>{v.email || '—'}</p>
                      <p className="text-xs text-stone-400 dark:text-zinc-500">{v.phone || ''}</p>
                    </td>
                    <td className="td">
                      <span className="badge badge-blue">{t(`type.${v.volunteerType}`)}</span>
                    </td>
                    <td className="td"><StatusBadge status={v.status} /></td>
                    <td className="td font-bold">{v.totalHours ?? 0}</td>
                    <td className="td" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-1">
                        <Link to={`/volunteers/${v.id}`} className="btn btn-ghost btn-sm" title={t('volunteers.profile')}>
                          <FiEye />
                        </Link>
                        <Link to={`/volunteers/${v.id}/edit`} className="btn btn-ghost btn-sm" title={t('common.edit')}>
                          <FiEdit2 />
                        </Link>
                        <button
                          className="btn btn-ghost btn-sm"
                          title={v.archivedAt ? t('common.restore') : t('common.archive')}
                          onClick={() => setToArchive(v)}
                        >
                          {v.archivedAt ? <FiRefreshCw /> : <FiArchive />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-stone-100 px-5 py-3 dark:border-zinc-800">
            <p className="text-xs text-stone-400">
              {volunteers.length} {t('common.total')}
            </p>
            <div className="flex items-center gap-1">
              <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                <FiChevronLeft />
              </button>
              <span className="px-3 text-xs font-semibold text-stone-600 dark:text-zinc-300">
                {page} / {totalPages}
              </span>
              <button className="btn btn-secondary btn-sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
                <FiChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!toArchive}
        onClose={() => setToArchive(null)}
        onConfirm={() => toggleArchive(toArchive)}
        title={toArchive?.archivedAt ? t('common.restore') : t('common.archive')}
        message={toArchive?.archivedAt ? t('volunteers.restoreConfirm') : t('volunteers.deleteConfirm')}
      />
      <ConfirmModal
        open={confirmActivate}
        onClose={() => setConfirmActivate(false)}
        onConfirm={handleBulkActivate}
        title={t('volunteers.activateAll')}
        message={t('volunteers.activateAllConfirm').replace('{count}', pendingCount)}
      />
    </div>
  );
}
