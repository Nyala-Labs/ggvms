import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/PageHeader.jsx';
import VolunteerForm from '../../components/VolunteerForm.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, apiErrorMessage } from '../../api/client.js';

export default function VolunteerNew() {
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const { data: created } = await api.post('/volunteers', data);
      toast.success(t('volunteers.save'));
      navigate(`/volunteers/${created.id}`);
    } catch (err) {
      setSubmitting(false);
      throw new Error(apiErrorMessage(err));
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title={t('volunteers.add')} subtitle={t('volunteers.subtitle')} />
      <VolunteerForm submitLabel={t('volunteers.save')} onSubmit={onSubmit} submitting={submitting} />
    </div>
  );
}
