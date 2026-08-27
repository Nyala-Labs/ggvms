import { useEffect, useState } from 'react';
import { FiHelpCircle, FiPlus, FiSend, FiClock } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import Modal from '../../components/Modal.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { portalApi, apiErrorMessage } from '../../api/client.js';
import { fmtDateTime } from '../../utils/format.js';

const CATEGORIES = ['BUG', 'FEATURE_REQUEST', 'DATA_ERROR', 'OTHER'];

export default function PortalSupport() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'OTHER' });
  const [openTicket, setOpenTicket] = useState(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => {
    portalApi.get('/portal/support').then(({ data }) => setTickets(data)).catch(() => {});
  };
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await portalApi.post('/portal/support', form);
      toast.success(t('support.created'));
      setModal(false);
      setForm({ title: '', description: '', category: 'OTHER' });
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const openThread = (ticket) => {
    setOpenTicket(ticket);
    setReply('');
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setBusy(true);
    try {
      await portalApi.post(`/portal/support/${openTicket.id}/reply`, { content: reply });
      setReply('');
      const { data } = await portalApi.get('/portal/support');
      const updated = data.find((x) => x.id === openTicket.id);
      if (updated) setOpenTicket(updated);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('support.title')}
        subtitle={t('support.subtitle')}
        actions={
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            <FiPlus /> {t('support.newTicket')}
          </button>
        }
      />

      <div className="space-y-3">
        {tickets.length === 0 ? (
          <div className="card"><EmptyState icon={<FiHelpCircle />} message={t('support.noTickets')} sub={t('support.noTicketsSub')} /></div>
        ) : (
          tickets.map((ticket) => (
            <div key={ticket.id} className="card card-hover p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-stone-800 dark:text-zinc-100">{ticket.title}</h3>
                    <span className={`badge ${ticket.category === 'BUG' ? 'badge-red' : ticket.category === 'FEATURE_REQUEST' ? 'badge-blue' : ticket.category === 'DATA_ERROR' ? 'badge-gold' : 'badge-gray'}`}>
                      {t(`category.${ticket.category}`)}
                    </span>
                    <StatusBadge status={ticket.status} />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-stone-500 dark:text-zinc-400">{ticket.description}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-stone-400 dark:text-zinc-500">
                    <FiClock /> {fmtDateTime(ticket.createdAt, lang)}
                    {ticket.messages?.length > 1 && (
                      <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 font-semibold text-brand dark:bg-brand/20 dark:text-red-300">
                        {ticket.messages.length - 1} {t('issues.replies')}
                      </span>
                    )}
                  </p>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => openThread(ticket)}>
                  {t('support.openThread')}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New ticket modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={t('support.newTicket')}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">{t('issues.titleField')}</label>
            <input required className="input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label className="label">{t('issues.category')}</label>
            <select className="select" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{t(`category.${c}`)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">{t('issues.description')}</label>
            <textarea required className="textarea" rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder={t('support.descriptionPlaceholder')} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>{t('common.cancel')}</button>
            <button type="submit" disabled={busy} className="btn btn-primary">{busy ? t('common.saving') : t('support.submit')}</button>
          </div>
        </form>
      </Modal>

      {/* Thread modal */}
      <Modal open={!!openTicket} onClose={() => setOpenTicket(null)} title={openTicket?.title} wide>
        {openTicket && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`badge ${openTicket.category === 'BUG' ? 'badge-red' : openTicket.category === 'FEATURE_REQUEST' ? 'badge-blue' : openTicket.category === 'DATA_ERROR' ? 'badge-gold' : 'badge-gray'}`}>
                {t(`category.${openTicket.category}`)}
              </span>
              <StatusBadge status={openTicket.status} />
            </div>

            <div className="max-h-72 space-y-3 overflow-y-auto rounded-xl bg-stone-50 p-4 dark:bg-zinc-800/60">
              {(openTicket.messages || []).map((m) => {
                const mine = m.authorType === 'VOLUNTEER';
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
    </div>
  );
}
