import { useEffect, useMemo, useState } from 'react';
import { FiFile, FiPlus, FiTrash2, FiExternalLink, FiBookOpen, FiCheckCircle, FiXCircle, FiFolder, FiUpload } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import Modal from '../../components/Modal.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Avatar from '../../components/Avatar.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';
import { fmtDate } from '../../utils/format.js';

export default function Documents() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  const [docs, setDocs] = useState([]);
  const [stories, setStories] = useState([]);
  const [events, setEvents] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [tab, setTab] = useState('docs');
  const [docModal, setDocModal] = useState(false);
  const [storyModal, setStoryModal] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [saving, setSaving] = useState(false);

  const [docForm, setDocForm] = useState({ title: '', description: '', fileUrl: '', fileType: '', isShared: true, eventId: '' });
  const [storyForm, setStoryForm] = useState({ volunteerId: '', title: '', content: '', imageUrl: '', isPublished: false });

  const load = () => {
    api.get('/documents').then(({ data }) => {
      setDocs(data.documents);
      setStories(data.stories);
      setEvents(data.events || []);
    }).catch(() => {});
  };
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api.get('/volunteers?status=ACTIVE').then(({ data }) => setVolunteers(data)).catch(() => {});
  }, []);

  // Group documents: general (no event) + one column per event (ALL events shown)
  const groups = useMemo(() => {
    const general = docs.filter((d) => !d.eventId);
    const byEvent = events.map((ev) => ({ event: ev, docs: docs.filter((d) => d.eventId === ev.id) }));
    const orphan = docs.filter((d) => d.eventId && !events.some((ev) => ev.id === d.eventId));
    return { general, byEvent, orphan };
  }, [docs, events]);

  const uploaderName = (d) => d.uploadedByVolunteer?.fullName || d.uploadedBy?.name || null;

  const addDoc = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/documents', docForm);
      toast.success(t('documents.addDocument'));
      setDocModal(false);
      setDocForm({ title: '', description: '', fileUrl: '', fileType: '', isShared: true, eventId: '' });
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const addStory = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/stories', storyForm);
      toast.success(t('documents.addStory'));
      setStoryModal(false);
      setStoryForm({ volunteerId: '', title: '', content: '', imageUrl: '', isPublished: false });
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (story) => {
    try {
      await api.patch(`/stories/${story.id}`, { isPublished: !story.isPublished });
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    try {
      const url = toDelete?.type === 'doc' ? `/documents/${toDelete.id}` : `/stories/${toDelete.id}`;
      await api.delete(url);
      toast.success(t('documents.deleteConfirm'));
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const DocCard = ({ d }) => (
    <div className="card card-hover flex flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-lg text-brand dark:bg-brand/20 dark:text-red-300">
          <FiFile />
        </div>
        <div className="flex flex-wrap justify-end gap-1">
          {d.isShared && <span className="badge badge-green">{t('documents.isShared')}</span>}
          {d.uploadedByVolunteer && <span className="badge badge-purple">{t('documents.byVolunteer')}</span>}
        </div>
      </div>
      <h4 className="mt-2.5 font-display text-sm font-bold text-stone-800 dark:text-zinc-100">{d.title}</h4>
      {d.description && <p className="mt-1 line-clamp-2 text-xs text-stone-400 dark:text-zinc-500">{d.description}</p>}
      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
        <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-stone-400 dark:text-zinc-500">
          <Avatar name={uploaderName(d)} size={18} />
          <span className="truncate">{uploaderName(d) || fmtDate(d.createdAt, lang)}</span>
        </div>
        <div className="flex gap-1">
          {d.fileUrl && d.fileUrl !== '#' && (
            <a href={d.fileUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" title={t('documents.view')}>
              <FiExternalLink />
            </a>
          )}
          {isAdmin && (
            <button className="btn btn-ghost btn-sm" onClick={() => setToDelete({ ...d, type: 'doc' })}>
              <FiTrash2 className="text-red-500" />
            </button>
          )}
        </div>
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
      <PageHeader
        title={t('documents.title')}
        subtitle={t('documents.subtitle')}
        actions={
          <button
            className="btn btn-primary"
            onClick={() => (tab === 'docs' ? setDocModal(true) : setStoryModal(true))}
          >
            <FiPlus /> {tab === 'docs' ? t('documents.addDocument') : t('documents.addStory')}
          </button>
        }
      />

      <div className="mb-4 flex gap-1 rounded-xl bg-stone-100 p-1 dark:bg-zinc-800">
        {['docs', 'stories'].map((tb) => (
          <button
            key={tb}
            onClick={() => setTab(tb)}
            className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
              tab === tb ? 'bg-white text-brand shadow-sm dark:bg-zinc-900 dark:text-red-300' : 'text-stone-500 hover:text-stone-700 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            {tb === 'docs' ? t('documents.documents') : t('documents.stories')}
          </button>
        ))}
      </div>

      {tab === 'docs' ? (
        docs.length === 0 ? (
          <div className="card"><EmptyState icon={<FiFile />} message={t('documents.noDocuments')} /></div>
        ) : (
          <div className="space-y-8">
            {/* General documents */}
            {groups.general.length > 0 && (
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-stone-700 dark:text-zinc-200">
                  <FiFolder className="text-brand" /> {t('documents.general')}
                  <span className="badge badge-gray">{groups.general.length}</span>
                </h3>
                {docGrid(groups.general)}
              </section>
            )}

            {/* One column per event — every event shown, even without docs yet */}
            {groups.byEvent.map(({ event, docs: eventDocs }) => (
              <section key={event.id}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-stone-700 dark:text-zinc-200">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-xs font-bold text-white">
                      {new Date(event.startDate).getDate()}
                    </span>
                    {event.title}
                    <span className="badge badge-gray">{eventDocs.length}</span>
                    {eventDocs.length === 0 && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => { setDocForm((f) => ({ ...f, eventId: event.id })); setDocModal(true); }}
                      >
                        <FiPlus /> {t('documents.addDocument')}
                      </button>
                    )}
                  </h3>
                  <span className="text-[11px] text-stone-400 dark:text-zinc-500">{fmtDate(event.startDate, lang)}</span>
                </div>
                {eventDocs.length ? docGrid(eventDocs) : (
                  <div className="rounded-xl border border-dashed border-stone-300 px-4 py-6 text-center text-xs text-stone-400 dark:border-zinc-700 dark:text-zinc-500">
                    {t('documents.noDocsForEvent')}
                  </div>
                )}
              </section>
            ))}

            {groups.orphan.length > 0 && (
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-stone-500 dark:text-zinc-400">
                  <FiFile /> {t('documents.unassigned')}
                </h3>
                {docGrid(groups.orphan)}
              </section>
            )}
          </div>
        )
      ) : stories.length === 0 ? (
        <div className="card"><EmptyState icon={<FiBookOpen />} message={t('documents.noStories')} /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stories.map((s) => (
            <div key={s.id} className="card card-hover flex flex-col p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Avatar name={s.volunteer?.fullName} size={32} />
                  <span className="text-xs font-semibold text-stone-600 dark:text-zinc-300">
                    {s.volunteer?.fullName || t('documents.stories')}
                  </span>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => togglePublish(s)}
                    className={`rounded-full p-1.5 transition-colors ${s.isPublished ? 'text-emerald-500' : 'text-stone-300 hover:text-stone-500'}`}
                    title={s.isPublished ? t('documents.published') : t('documents.publish')}
                  >
                    {s.isPublished ? <FiCheckCircle /> : <FiXCircle />}
                  </button>
                )}
              </div>
              <h3 className="mt-3 font-display text-sm font-bold text-stone-800 dark:text-zinc-100">{s.title}</h3>
              <p className="mt-1 line-clamp-4 flex-1 text-xs leading-relaxed text-stone-400 dark:text-zinc-500">{s.content}</p>
              <div className="mt-auto flex items-center justify-between pt-4">
                <span className="text-[11px] text-stone-400 dark:text-zinc-500">{fmtDate(s.createdAt, lang)}</span>
                {isAdmin && (
                  <button className="btn btn-ghost btn-sm" onClick={() => setToDelete({ ...s, type: 'story' })}>
                    <FiTrash2 className="text-red-500" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add document modal */}
      <Modal open={docModal} onClose={() => setDocModal(false)} title={t('documents.addDocument')}>
        <form onSubmit={addDoc} className="space-y-4">
          <div>
            <label className="label">{t('documents.titleField')}</label>
            <input required className="input" value={docForm.title} onChange={(e) => setDocForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label className="label">{t('events.titleField')}</label>
            <select className="select" value={docForm.eventId} onChange={(e) => setDocForm((f) => ({ ...f, eventId: e.target.value }))}>
              <option value="">{t('documents.general')}</option>
              {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
            </select>
          </div>
          <div>
            <label className="label">{t('documents.description')}</label>
            <textarea className="textarea" rows={2} value={docForm.description} onChange={(e) => setDocForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">{t('documents.fileUrl')}</label>
              <input required className="input" value={docForm.fileUrl} onChange={(e) => setDocForm((f) => ({ ...f, fileUrl: e.target.value }))} placeholder="https://drive.google.com/…" />
            </div>
            <div>
              <label className="label">{t('documents.fileType')}</label>
              <input className="input" value={docForm.fileType} onChange={(e) => setDocForm((f) => ({ ...f, fileType: e.target.value }))} placeholder="pdf" />
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-stone-700 dark:text-zinc-300">
            <input type="checkbox" checked={docForm.isShared} onChange={(e) => setDocForm((f) => ({ ...f, isShared: e.target.checked }))} className="h-4 w-4 accent-brand" />
            {t('documents.isShared')}
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setDocModal(false)}>{t('common.cancel')}</button>
            <button type="submit" disabled={saving} className="btn btn-primary"><FiUpload /> {saving ? t('common.saving') : t('common.add')}</button>
          </div>
        </form>
      </Modal>

      {/* Add story modal */}
      <Modal open={storyModal} onClose={() => setStoryModal(false)} title={t('documents.addStory')} wide>
        <form onSubmit={addStory} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">{t('common.name')}</label>
              <select className="select" value={storyForm.volunteerId} onChange={(e) => setStoryForm((f) => ({ ...f, volunteerId: e.target.value }))}>
                <option value="">—</option>
                {volunteers.map((v) => <option key={v.id} value={v.id}>{v.fullName}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('documents.titleField')}</label>
              <input required className="input" value={storyForm.title} onChange={(e) => setStoryForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">{t('documents.content')}</label>
            <textarea required className="textarea" rows={4} value={storyForm.content} onChange={(e) => setStoryForm((f) => ({ ...f, content: e.target.value }))} />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-stone-700 dark:text-zinc-300">
            <input type="checkbox" checked={storyForm.isPublished} onChange={(e) => setStoryForm((f) => ({ ...f, isPublished: e.target.checked }))} className="h-4 w-4 accent-brand" />
            {t('documents.publish')}
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setStoryModal(false)}>{t('common.cancel')}</button>
            <button type="submit" disabled={saving} className="btn btn-primary">{saving ? t('common.saving') : t('common.add')}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        title={t('common.delete')}
        message={t('documents.deleteConfirm')}
        danger
      />
    </div>
  );
}
