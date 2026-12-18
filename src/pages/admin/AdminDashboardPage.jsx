import { useTranslation } from 'react-i18next';

function AdminDashboardPage() {
  const { t } = useTranslation('admin');

  return (
    <section>
      <h1 className="lart-admin-page-title">
        {t('navigation.dashboard')}
      </h1>

      <div className="lart-admin-placeholder">
        <h2>{t('dashboard.heading')}</h2>

        <p>{t('dashboard.description')}</p>
      </div>
    </section>
  );
}

export default AdminDashboardPage;