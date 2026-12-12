import { Navigate, Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';

import { useAuth } from './AuthProvider';

function RequireAdmin() {
  const { t } = useTranslation('admin');

  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <main
        className="lart-admin-loading"
        role="status"
      >
        {t('loading')}
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <Navigate
        to="/admin/login"
        replace
      />
    );
  }

  return <Outlet />;
}

export default RequireAdmin;