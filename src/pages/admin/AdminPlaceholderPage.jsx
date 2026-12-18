import { useTranslation } from 'react-i18next';

function AdminPlaceholderPage({ titleKey }) {
  const { t } = useTranslation('admin');

  return (
    <section>
      <h1 className="lart-admin-page-title">
        {t(titleKey)}
      </h1>

      <div className="lart-admin-placeholder">
        <p>{t('placeholder.description')}</p>
      </div>
    </section>
  );
}

export default AdminPlaceholderPage;