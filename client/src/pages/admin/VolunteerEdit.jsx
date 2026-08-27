import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiCamera, FiUpload } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader.jsx';
import VolunteerForm from '../../components/VolunteerForm.jsx';
import Avatar from '../../components/Avatar.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';

export default function VolunteerEdit() {
  const { id } = useParams();
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [v, setV] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/volunteers/${id}`).then(({ data }) => {
      setV(data);
      setAvatarUrl(data.avatarUrl);
    });
  }, [id]);

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    setUploading(true);
    try {
      const { data } = await api.post(`/upload/avatar/${id}`, fd);
      setAvatarUrl(data.avatarUrl);
      toast.success(t('volunteers.uploadAvatar'));
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await api.patch(`/volunteers/${id}`, { ...data, avatarUrl });
      toast.success(t('volunteers.edit'));
      navigate(`/volunteers/${id}`);
    } catch (err) {
      setSubmitting(false);
      throw new Error(apiErrorMessage(err));
    }
  };

  if (!v) {
    return (
      <div>
        <PageHeader title={t('volunteers.edit')} />
        <div className="card h-64" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('volunteers.edit')}
        subtitle={v.fullName}
        actions={
          <button className="btn btn-secondary" onClick={() => navigate(`/volunteers/${id}`)}>
            {t('common.back')}
          </button>
        }
      />

      {/* Avatar upload */}
      <div className="card mb-6 flex flex-wrap items-center gap-5 p-6">
        <div className="relative">
          <Avatar name={v.fullName} src={avatarUrl} size={88} className="!ring-4 !ring-stone-100 dark:!ring-zinc-800" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white shadow-lg transition-transform hover:scale-110 disabled:opacity-50"
            title={t('volunteers.uploadAvatar')}
          >
            {uploading ? <FiUpload className="animate-pulse" /> : <FiCamera />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onUpload} />
        </div>
        <div>
          <p className="text-sm font-semibold text-stone-700 dark:text-zinc-200">{t('volunteers.avatar')}</p>
          <p className="mt-1 text-xs text-stone-400 dark:text-zinc-500">
            JPG / PNG, max 2MB. {t('volunteers.uploadAvatar')}
          </p>
        </div>
      </div>

      <VolunteerForm
        initial={{
          fullName: v.fullName,
          preferredName: v.preferredName || '',
          icNumber: v.icNumber || '',
          email: v.email || '',
          phone: v.phone || '',
          dateOfBirth: v.dateOfBirth,
          emergencyContact: v.emergencyContact || '',
          emergencyPhone: v.emergencyPhone || '',
          volunteerType: v.volunteerType,
          company: v.company || '',
          status: v.status,
          sourceOfAwareness: v.sourceOfAwareness || '',
          orientationDate: v.orientationDate,
          shirtReceived: v.shirtReceived,
          notes: v.notes || '',
          departmentIds: (v.departments || []).map((d) => d.id),
          programIds: (v.programs || []).map((p) => p.id),
        }}
        submitLabel={t('volunteers.save')}
        onSubmit={onSubmit}
        submitting={submitting}
      />
    </div>
  );
}
