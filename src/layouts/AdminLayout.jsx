import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';

import { signOut } from 'firebase/auth';

import { useAuth } from '../auth/AuthContext';
import { auth } from '../firebase/firebase';

import '../styles/Admin.css';

const navigationItems = [
  {
    path: '/admin',
    label: 'navigation.dashboard',
    end: true,
  },
  {
    path: '/admin/categories',
    label: 'navigation.categories',
  },
  {
    path: '/admin/products',
    label: 'navigation.products',
  },
  {
    path: '/admin/inquiries',
    label: 'navigation.inquiries',
  },
  {
    path: '/admin/settings',
    label: 'navigation.settings',
  },
];

function AdminLayout() {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState('');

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
      setError(t('layout.logoutError'));
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="lart-admin-shell">
      <aside className="lart-admin-sidebar">
        <div className="lart-admin-sidebar-heading">
          <span className="lart-admin-brand">
            {t('common:brand.fullName')}
          </span>

          <button
            type="button"
            className="lart-admin-menu-toggle"
            aria-label={t('layout.menu')}
            aria-expanded={isMenuOpen}
            aria-controls="admin-menu"
            onClick={() =>
              setIsMenuOpen((previous) => !previous)
            }
          >
            <span
              className="lart-admin-menu-icon"
              aria-hidden="true"
            />
          </button>
        </div>

        <div
          id="admin-menu"
          className={`lart-admin-menu ${
            isMenuOpen ? 'is-open' : ''
          }`}
        >
          <nav
            aria-label={t('layout.navigationLabel')}
            className="lart-admin-navigation"
          >
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `lart-admin-nav-link ${
                    isActive ? 'is-active' : ''
                  }`
                }
              >
                {t(item.label)}
              </NavLink>
            ))}
          </nav>

          <div className="lart-admin-sidebar-footer">
            <span className="lart-admin-user">
              {user?.email || ''}
            </span>

            <button
              type="button"
              className="lart-admin-button"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {t(
                isLoggingOut
                  ? 'layout.loggingOut'
                  : 'layout.logout'
              )}
            </button>

            {error && (
              <p
                className="lart-admin-error"
                role="alert"
              >
                {error}
              </p>
            )}
          </div>
        </div>
      </aside>

      <main className="lart-admin-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;