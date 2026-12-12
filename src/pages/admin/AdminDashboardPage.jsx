import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';

import { signOut } from 'firebase/auth';

import { useAuth } from '../../auth/AuthProvider';
import { auth } from '../../firebase/firebase';

import '../../styles/Admin.css';

function AdminDashboardPage() {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();
  const { user } = useAuth();

  const [error, setError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setError('');
    setIsLoggingOut(true);

    try {
      await signOut(auth);

      navigate('/admin/login', {
        replace: true,
      });
    } catch {
      setError(t('dashboard.logoutError'));
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <main className="lart-admin-dashboard">
      <div className="lart-container">
        <header className="lart-admin-header">
          <div>
            <span className="lart-admin-brand">
              {t('common:brand.fullName')}
            </span>

            <h1>{t('dashboard.title')}</h1>

            <p>
              {t('dashboard.signedInAs', {
                email: user?.email || '',
              })}
            </p>
          </div>

          <button
            type="button"
            className="lart-admin-button"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {t('dashboard.logout')}
          </button>
        </header>

        {error && (
          <p
            className="lart-admin-error"
            role="alert"
          >
            {error}
          </p>
        )}

        <section className="lart-admin-placeholder">
          <h2>{t('dashboard.heading')}</h2>

          <p>{t('dashboard.description')}</p>
        </section>
      </div>
    </main>
  );
}

export default AdminDashboardPage;