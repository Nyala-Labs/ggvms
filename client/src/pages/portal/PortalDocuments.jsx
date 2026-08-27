import { useEffect, useMemo, useState } from 'react';
import { FiFile, FiExternalLink, FiUpload, FiFolder, FiCheckCircle } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import Modal from '../../components/Modal.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Avatar from '../../components/Avatar.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePortalAuth } from '../../context/PortalAuthContext.jsx';
import { portalApi, apiErrorMessage } from '../../api/client.js';
import { fmtDate } from '../../utils/format.js';

export default function PortalDocuments() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const { volunteer } = usePortalAuth();

  const [docs, setDocs] = useState([]);
  const [joinedEvents, setJoinedEvents] = useState([]);
  const [modal, setModal] = useState(false);
  const [uploadEventId, setUploadEventId] = useState('');
  const [form, setForm] = useState({ title: '', description: '', fileUrl: '', fileType: '' });
  const [busy, setBusy] = useState(false);

  const load = () => {
    portalApi.get('/portal/documents').then(({ data }) => setDocs(data)).catch(() => {});
    // Full registration list (past + upcoming) so volunteers can upload to events they joined.
    portalApi.get('/portal/my-registrations').then(({ data }) => {
      setJoinedEvents(data.map((r) => r.event));
    }).catch(() => {});
  };
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Group by event; docs with no event go to a general bucket.
  const groups = useMemo(() => {
    const byEvent = {};
    const general = [];
    for (const d of docs) {
      if (d.eventId && d.event) {
        (byEvent[d.eventId] = byEvent[d.eventId] || { event: d.event, docs: [] }).docs.push(d);
      } else {
        general.push(d);
      }
    }
    return { byEvent: Object.values(byEvent), general };
  }, [docs]);

  const openUpload = (eventId) => {
    setUploadEventId(eventId || '');
    setForm({ title: '', description: '', fileUrl: '', fileType: '' });
    setModal(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await portalApi.post('/portal/documents', { ...form, eventId: uploadEventId });
      toast.success(t('documents.addDocument'));
      setModal(false);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const uploaderName = (d) => d.uploadedByVolunteer?.fullName;

  const DocCard = ({ d }) => (
    <div className="card card-hover flex flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-lg text-brand dark:bg-brand/20 dark:text-red-300">
          <FiFile />
        </div>
        {d.uploadedByVolunteer && <span className="badge badge-purple">{t('documents.byVolunteer')}</span>}
      </div>
      <h4 className="mt-2.5 font-display text-sm font-bold text-stone-800 dark:text-zinc-100">{d.title}</h4>
      {d.description && <p className="mt-1 line-clamp-2 text-xs text-stone-400 dark:text-zinc-500">{d.description}</p>}
      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
        <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-stone-400 dark:text-zinc-500">
          <Avatar name={uploaderName(d)} size={18} />
          <span className="truncate">{uploaderName(d) || fmtDate(d.createdAt, lang)}</span>
        </div>
        {d.fileUrl && d.fileUrl !== '#' && (
          <a href={d.fileUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" title={t('documents.view')}>
            <FiExternalLink />
          </a>
        )}
      </div>
    </div>
  );

  const docGrid = (items) => (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((d) => <DocCard key={d.id} d={d} />)}
    </div>
  );

  return (
    <div className="animate-fade-in">
      <PageHeader title={t('documents.title')} subtitle={t('portal.documentsSubtitle')} />

      {docs.length === 0 ? (
        <div className="card"><EmptyState icon={<FiFile />} message={t('documents.noDocuments')} sub={t('portal.documentsEmptySub')} /></div>
      ) : (
        <div className="space-y-8">
          {groups.general.length > 0 && (
            <section>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-stone-700 dark:text-zinc-200">
                <FiFolder className="text-brand" /> {t('documents.general')}
                <span className="badge badge-gray">{groups.general.length}</span>
              </h3>
              {docGrid(groups.general)}
            </section>
          )}

          {groups.byEvent.map(({ event, docs: eventDocs }) => {
            const joined = joinedEvents.some((e) => e.id === event.id);
            return (
              <section key={event.id}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-stone-700 dark:text-zinc-200">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-xs font-bold text-white">
                      {new Date(event.startDate).getDate()}
                    </span>
                    {event.title}
                    <span className="badge badge-gray">{eventDocs.length}</span>
                    {joined && (
                      <span className="badge badge-green"><FiCheckCircle /> {t('portal.joined')}</span>
                    )}
                  </h3>
                  {joined && (
                    <button className="btn btn-primary btn-sm" onClick={() => openUpload(event.id)}>
                      <FiUpload /> {t('portal.uploadDoc')}
                    </button>
                  )}
                </div>
                {docGrid(eventDocs)}
              </section>
            );
          })}
        </div>
      )}

      {/* Upload modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={t('portal.uploadDoc')}>
        <form onSubmit={submit} className="space-y-4">
          <p className="rounded-xl bg-gold/15 px-3 py-2 text-xs text-amber-800 dark:bg-gold/10 dark:text-amber-200">
            {t('portal.uploadHint')}
          </p>
          <div>
            <label className="label">{t('documents.titleField')}</label>
            <input required className="input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label className="label">{t('documents.description')}</label>
            <textarea className="textarea" rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">{t('documents.fileUrl')}</label>
              <input required className="input" value={form.fileUrl} onChange={(e) => setForm((f) => ({ ...f, fileUrl: e.target.value }))} placeholder="https://drive.google.com/…" />
            </div>
            <div>
              <label className="label">{t('documents.fileType')}</label>
              <input className="input" value={form.fileType} onChange={(e) => setForm((f) => ({ ...f, fileType: e.target.value }))} placeholder="pdf" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>{t('common.cancel')}</button>
            <button type="submit" disabled={busy} className="btn btn-primary"><FiUpload /> {busy ? t('common.saving') : t('common.add')}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
