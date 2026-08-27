import { useEffect, useState } from 'react';
import { FiAlertCircle, FiPlus, FiTrash2, FiMessageSquare, FiClock, FiSend, FiUsers } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import Avatar from '../../components/Avatar.jsx';
import Modal from '../../components/Modal.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';
import { fmtDateTime } from '../../utils/format.js';

const CATEGORIES = ['BUG', 'FEATURE_REQUEST', 'DATA_ERROR', 'OTHER'];
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'DISMISSED'];

export default function Issues() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const { user } = useAuth();
  const isSuper = user?.role === 'SUPER_ADMIN';
  const isAdmin = isSuper || user?.role === 'ADMIN';

  const [issues, setIssues] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [newModal, setNewModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [thread, setThread] = useState(null); // issue open as thread
  const [reply, setReply] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const [newForm, setNewForm] = useState({ title: '', description: '', category: 'BUG' });
  const [editForm, setEditForm] = useState({ status: '' });

  const load = () => {
    const qs = statusFilter ? `?status=${statusFilter}` : '';
    api.get(`/issues${qs}`).then(({ data }) => setIssues(data)).catch(() => {});
  };
  useEffect(load, [statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const submitNew = async (e) => {
    e.preventDefault();
    try {
      await api.post('/issues', newForm);
      toast.success(t('issues.new'));
      setNewModal(false);
      setNewForm({ title: '', description: '', category: 'BUG' });
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const openThread = (issue) => {
    setThread(issue);
    setReply('');
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setBusy(true);
    try {
      await api.post(`/issues/${thread.id}/reply`, { content: reply });
      setReply('');
      const { data } = await api.get(`/issues?status=${statusFilter}`);
      const updated = data.find((i) => i.id === thread.id);
      if (updated) setThread(updated);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/issues/${editId}`, editForm);
      toast.success(t('issues.update'));
      setEditId(null);
      if (thread) {
        const { data } = await api.get(`/issues?status=${statusFilter}`);
        const updated = data.find((i) => i.id === thread.id);
        if (updated) setThread(updated);
      }
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/issues/${toDelete.id}`);
      toast.success(t('issues.deleteConfirm'));
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const reporterName = (issue) => {
    if (issue.volunteer) return issue.volunteer.fullName;
    return issue.reportedBy?.name || '—';
  };

  const reporterAvatar = (issue) => {
    if (issue.volunteer) return issue.volunteer.fullName;
    return issue.reportedBy?.name;
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('issues.title')}
        subtitle={t('issues.subtitle')}
        actions={
          <button className="btn btn-primary" onClick={() => setNewModal(true)}>
            <FiPlus /> {t('issues.new')}
          </button>
        }
      />

      {/* Status filter */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setStatusFilter('')}
          className={`btn btn-sm ${!statusFilter ? 'btn-primary' : 'btn-secondary'}`}
        >
          {t('common.all')}
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
          >
            {t(`status.${s}`)}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {issues.length === 0 ? (
          <div className="card"><EmptyState icon={<FiAlertCircle />} message={t('issues.noIssues')} /></div>
        ) : (
          issues.map((issue) => (
            <div key={issue.id} className="card card-hover p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-stone-800 dark:text-zinc-100">{issue.title}</h3>
                    <span className={`badge ${issue.category === 'BUG' ? 'badge-red' : issue.category === 'FEATURE_REQUEST' ? 'badge-blue' : issue.category === 'DATA_ERROR' ? 'badge-gold' : 'badge-gray'}`}>
                      {t(`category.${issue.category}`)}
                    </span>
                    <StatusBadge status={issue.status} />
                    {issue.volunteer && <span className="badge badge-purple"><FiUsers /> {t('issues.fromVolunteer')}</span>}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-stone-500 dark:text-zinc-400">{issue.description}</p>
                  {issue.messages?.length > 1 && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-brand dark:text-red-300">
                      <FiMessageSquare /> {issue.messages.length - 1} {t('issues.replies')}
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2 text-xs text-stone-400 dark:text-zinc-500">
                    <Avatar name={reporterAvatar(issue)} size={22} />
                    <span>{reporterName(issue)}</span>
                  </div>
                  <span className="flex items-center gap-1 text-[11px] text-stone-400 dark:text-zinc-500">
                    <FiClock /> {fmtDateTime(issue.createdAt, lang)}
                  </span>
                  <div className="mt-1 flex gap-1">
                    <button className="btn btn-secondary btn-sm" onClick={() => openThread(issue)}>
                      <FiMessageSquare /> {t('issues.viewThread')}
                    </button>
                    {isAdmin && (
                      <button className="btn btn-secondary btn-sm" onClick={() => { setEditId(issue.id); setEditForm({ status: issue.status }); }}>
                        {t('common.edit')}
                      </button>
                    )}
                    {isSuper && (
                      <button className="btn btn-ghost btn-sm" onClick={() => setToDelete(issue)}>
                        <FiTrash2 className="text-red-500" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New issue modal */}
      <Modal open={newModal} onClose={() => setNewModal(false)} title={t('issues.new')}>
        <form onSubmit={submitNew} className="space-y-4">
          <div>
            <label className="label">{t('issues.titleField')}</label>
            <input required className="input" value={newForm.title} onChange={(e) => setNewForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label className="label">{t('issues.category')}</label>
            <select className="select" value={newForm.category} onChange={(e) => setNewForm((f) => ({ ...f, category: e.target.value }))}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{t(`category.${c}`)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">{t('issues.description')}</label>
            <textarea required className="textarea" rows={4} value={newForm.description} onChange={(e) => setNewForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setNewModal(false)}>{t('common.cancel')}</button>
            <button type="submit" className="btn btn-primary">{t('issues.new')}</button>
          </div>
        </form>
      </Modal>

      {/* Edit status modal */}
      <Modal open={!!editId} onClose={() => setEditId(null)} title={t('issues.update')}>
        <form onSubmit={submitEdit} className="space-y-4">
          <div>
            <label className="label">{t('common.status')}</label>
            <select className="select" value={editForm.status} onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))}>
              {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setEditId(null)}>{t('common.cancel')}</button>
            <button type="submit" className="btn btn-primary">{t('issues.update')}</button>
          </div>
        </form>
      </Modal>

      {/* Thread modal */}
      <Modal open={!!thread} onClose={() => setThread(null)} title={thread?.title} wide>
        {thread && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`badge ${thread.category === 'BUG' ? 'badge-red' : thread.category === 'FEATURE_REQUEST' ? 'badge-blue' : thread.category === 'DATA_ERROR' ? 'badge-gold' : 'badge-gray'}`}>
                {t(`category.${thread.category}`)}
              </span>
              <StatusBadge status={thread.status} />
              {isAdmin && (
                <div className="ml-auto flex items-center gap-1">
                  {STATUSES.filter((s) => s !== thread.status).slice(0, 2).map((s) => (
                    <button key={s} className="btn btn-ghost btn-sm" onClick={() => { setEditId(thread.id); setEditForm({ status: s }); setThread(null); }}>
                      → {t(`status.${s}`)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Message thread */}
            <div className="max-h-72 space-y-3 overflow-y-auto rounded-xl bg-stone-50 p-4 dark:bg-zinc-800/60">
              {(thread.messages || []).map((m) => {
                const mine = m.authorType === 'ADMIN';
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${mine ? 'rounded-br-md bg-brand text-white' : 'rounded-bl-md bg-white text-stone-700 shadow-sm dark:bg-zinc-700 dark:text-zinc-100'}`}>
                      <p className={`text-[10px] font-bold uppercase tracking-wide ${mine ? 'text-red-100/80' : 'text-stone-400 dark:text-zinc-400'}`}>
                        {m.authorName} · {fmtDateTime(m.createdAt, lang)}
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reply box */}
            <form onSubmit={sendReply} className="flex gap-2">
              <input
                className="input flex-1"
                placeholder={t('issues.replyPlaceholder')}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={busy || !reply.trim()}>
                <FiSend /> {t('issues.reply')}
              </button>
            </form>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        title={t('common.delete')}
        message={t('issues.deleteConfirm')}
        danger
      />
    </div>
  );
}
