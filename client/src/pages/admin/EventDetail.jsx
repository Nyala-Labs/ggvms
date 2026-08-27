import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft, FiEdit2, FiTrash2, FiUsers, FiClock, FiCheckCircle,
  FiMapPin, FiPlus, FiX,
} from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import Avatar from '../../components/Avatar.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import StatCard from '../../components/StatCard.jsx';
import Modal from '../../components/Modal.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';
import { fmtDate, fmtDateTime, toLocalInput } from '../../utils/format.js';

export default function EventDetail() {
  const { id } = useParams();
  const { t, lang } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [volunteers, setVolunteers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState('');
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  // assignment form
  const [form, setForm] = useState({ volunteerId: '', roleId: '', hoursLogged: '', notes: '' });
  const [saving, setSaving] = useState(false);

  // edit form
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  const load = () => {
    api.get(`/events/${id}`).then(({ data }) => setEvent(data)).catch(() => setError(t('common.notFound')));
  };
  useEffect(load, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api.get('/volunteers?status=ACTIVE').then(({ data }) => setVolunteers(data)).catch(() => {});
    api.get('/meta/roles').then(({ data }) => setRoles(data)).catch(() => {});
  }, []);

  const setRegistrationStatus = async (regId, status) => {
    try {
      await api.patch(`/events/registrations/${regId}`, { status });
      toast.success(t('common.status') + ' → ' + t(`status.${status}`));
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const addAssignment = async (e) => {
    e.preventDefault();
    if (!form.volunteerId || !form.roleId) return;
    setSaving(true);
    try {
      await api.post('/attendance', { ...form, hoursLogged: Number(form.hoursLogged) || 0, eventId: id });
      toast.success(t('events.addAssignment'));
      setForm({ volunteerId: '', roleId: '', hoursLogged: '', notes: '' });
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const removeAssignment = async (aId) => {
    try {
      await api.delete(`/attendance/${aId}`);
      toast.success(t('common.delete'));
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const openEdit = () => {
    setEditForm({
      title: event.title,
      description: event.description || '',
      startDate: toLocalInput(event.startDate),
      endDate: toLocalInput(event.endDate),
      location: event.location || '',
      maxVolunteers: event.maxVolunteers || '',
      departmentId: event.departmentId || '',
      programId: event.programId || '',
    });
    setEditModal(true);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      await api.patch(`/events/${id}`, editForm);
      toast.success(t('common.save'));
      setEditModal(false);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSavingEdit(false);
    }
  };

  const deleteEvent = async () => {
    try {
      await api.delete(`/events/${id}`);
      toast.success(t('events.deleteConfirm'));
      navigate('/events');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  if (error) {
    return (
      <div className="card mt-10 p-10 text-center">
        <p className="text-sm text-stone-500">{error}</p>
        <Link to="/events" className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">← {t('sidebar.events')}</Link>
      </div>
    );
  }
  if (!event) {
    return (
      <div>
        <PageHeader title={t('events.title')} />
        <div className="card h-48" />
      </div>
    );
  }

  const confirmed = (event.registrations || []).filter((r) => r.status === 'CONFIRMED').length;
  const setF = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setE = (k) => (e) => setEditForm((f) => ({ ...f, [k]: e.target.value }));

  const optionVolunteers = [
    ...(event.registrations || []).map((r) => r.volunteer).filter(Boolean),
    ...volunteers.filter((v) => !(event.registrations || []).some((r) => r.volunteerId === v.id)),
  ];
  const unique = [...new Map(optionVolunteers.map((v) => [v.id, v])).values()];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={event.title}
        subtitle={`${fmtDateTime(event.startDate, lang)}${event.endDate ? ' — ' + fmtDateTime(event.endDate, lang) : ''}`}
        actions={
          <>
            <button className="btn btn-secondary" onClick={() => navigate(-1)}>
              <FiArrowLeft /> {t('common.back')}
            </button>
            <button className="btn btn-secondary" onClick={openEdit}>
              <FiEdit2 /> {t('common.edit')}
            </button>
            <button className="btn btn-danger" onClick={() => setDeleteModal(true)}>
              <FiTrash2 />
            </button>
          </>
        }
      />

      {/* Meta */}
      <div className="card flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 text-sm text-stone-600 dark:text-zinc-300">
        {event.location && (
          <span className="flex items-center gap-1.5"><FiMapPin className="text-brand" /> {event.location}</span>
        )}
        {event.department && <span className="badge badge-red">{event.department.name}</span>}
        {event.program && <span className="badge badge-purple">{event.program.name}</span>}
        <span className="flex items-center gap-1.5">
          <FiUsers className="text-brand" /> {event._count ? `${(event.registrations || []).length} / ${event.maxVolunteers || '∞'}` : `${(event.registrations || []).length}`}
        </span>
        <span className="flex items-center gap-1.5">
          <FiCheckCircle className="text-emerald-500" /> {confirmed} {t('status.CONFIRMED').toLowerCase()}
        </span>
      </div>
      {event.description && (
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone-500 dark:text-zinc-400">{event.description}</p>
      )}

      {/* Stats */}
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard icon={<FiUsers />} color="red" label={t('events.registrations')} value={(event.registrations || []).length} />
        <StatCard icon={<FiClock />} color="green" label={t('events.totalHours')} value={event.totalHours} />
        <StatCard icon={<FiCheckCircle />} color="blue" label={t('status.CONFIRMED')} value={confirmed} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Roster */}
        <div className="card overflow-hidden">
          <div className="border-b border-stone-100 px-5 py-4 dark:border-zinc-800">
            <h3 className="text-sm font-bold text-stone-700 dark:text-zinc-200">{t('events.roster')}</h3>
          </div>
          {event.registrations?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px]">
                <thead className="border-b border-stone-100 dark:border-zinc-800">
                  <tr>
                    <th className="th">{t('common.name')}</th>
                    <th className="th">{t('common.status')}</th>
                    <th className="th text-right">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
                  {event.registrations.map((r) => (
                    <tr key={r.id} className="table-row">
                      <td className="td">
                        <Link to={`/volunteers/${r.volunteerId}`} className="flex items-center gap-2.5 hover:underline">
                          <Avatar name={r.volunteer?.fullName} src={r.volunteer?.avatarUrl} size={30} />
                          <span className="font-semibold">{r.volunteer?.fullName}</span>
                        </Link>
                      </td>
                      <td className="td"><StatusBadge status={r.status} /></td>
                      <td className="td text-right">
                        <div className="flex justify-end gap-1">
                          {r.status !== 'CONFIRMED' && (
                            <button className="btn btn-ghost btn-sm" title={t('events.approve')} onClick={() => setRegistrationStatus(r.id, 'CONFIRMED')}>
                              <FiCheckCircle className="text-emerald-500" />
                            </button>
                          )}
                          {r.status !== 'NOT_JOINING' && (
                            <button className="btn btn-ghost btn-sm" title={t('events.markNotJoining')} onClick={() => setRegistrationStatus(r.id, 'NOT_JOINING')}>
                              <FiX className="text-red-500" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon={<FiUsers />} message={t('events.noRegistrations')} />
          )}
        </div>

        {/* Log hours */}
        <div className="card p-5">
          <h3 className="mb-4 text-sm font-bold text-stone-700 dark:text-zinc-200">{t('events.logHours')}</h3>
          <form onSubmit={addAssignment} className="space-y-3">
            <div>
              <label className="label">{t('events.assignVolunteer')}</label>
              <select required className="select" value={form.volunteerId} onChange={setF('volunteerId')}>
                <option value="">—</option>
                {unique.map((v) => (
                  <option key={v.id} value={v.id}>{v.fullName}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('events.role')}</label>
                <select required className="select" value={form.roleId} onChange={setF('roleId')}>
                  <option value="">—</option>
                  {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">{t('events.hoursLogged')}</label>
                <input type="number" min="0" step="0.5" className="input" value={form.hoursLogged} onChange={setF('hoursLogged')} />
              </div>
            </div>
            <div>
              <label className="label">{t('common.notes')}</label>
              <input className="input" value={form.notes} onChange={setF('notes')} />
            </div>
            <button type="submit" disabled={saving} className="btn btn-primary w-full">
              <FiPlus /> {saving ? t('common.saving') : t('events.addAssignment')}
            </button>
          </form>
        </div>
      </div>

      {/* Assignments */}
      <div className="card mt-4 overflow-hidden">
        <div className="border-b border-stone-100 px-5 py-4 dark:border-zinc-800">
          <h3 className="text-sm font-bold text-stone-700 dark:text-zinc-200">{t('events.attendees')} · {t('attendance.hours')}</h3>
        </div>
        {event.assignments?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px]">
              <thead className="border-b border-stone-100 dark:border-zinc-800">
                <tr>
                  <th className="th">{t('common.name')}</th>
                  <th className="th">{t('attendance.role')}</th>
                  <th className="th">{t('attendance.hours')}</th>
                  <th className="th">{t('attendance.loggedAt')}</th>
                  <th className="th" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
                {event.assignments.map((a) => (
                  <tr key={a.id} className="table-row">
                    <td className="td font-semibold">{a.volunteer?.fullName}</td>
                    <td className="td"><span className="badge badge-purple">{a.role?.name}</span></td>
                    <td className="td font-bold">{a.hoursLogged}</td>
                    <td className="td">{fmtDate(a.loggedAt, lang)}</td>
                    <td className="td text-right">
                      <button className="btn btn-ghost btn-sm" onClick={() => removeAssignment(a.id)}>
                        <FiTrash2 className="text-red-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<FiClock />} message={t('attendance.noRecords')} />
        )}
      </div>

      {/* Edit modal */}
      <Modal open={editModal} onClose={() => setEditModal(false)} title={t('common.edit')} wide>
        <form onSubmit={saveEdit} className="space-y-4">
          <div>
            <label className="label">{t('events.titleField')}</label>
            <input required className="input" value={editForm.title || ''} onChange={setE('title')} />
          </div>
          <div>
            <label className="label">{t('events.description')}</label>
            <textarea className="textarea" rows={3} value={editForm.description || ''} onChange={setE('description')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">{t('events.startDate')}</label>
              <input type="datetime-local" className="input" value={editForm.startDate || ''} onChange={setE('startDate')} />
            </div>
            <div>
              <label className="label">{t('events.endDate')}</label>
              <input type="datetime-local" className="input" value={editForm.endDate || ''} onChange={setE('endDate')} />
            </div>
            <div>
              <label className="label">{t('events.location')}</label>
              <input className="input" value={editForm.location || ''} onChange={setE('location')} />
            </div>
            <div>
              <label className="label">{t('events.maxVolunteers')}</label>
              <input type="number" className="input" value={editForm.maxVolunteers || ''} onChange={setE('maxVolunteers')} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setEditModal(false)}>{t('common.cancel')}</button>
            <button type="submit" disabled={savingEdit} className="btn btn-primary">{savingEdit ? t('common.saving') : t('common.save')}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        onConfirm={deleteEvent}
        title={t('events.title')}
        message={t('events.deleteConfirm')}
        confirmLabel={t('common.delete')}
        danger
      />
    </div>
  );
}
