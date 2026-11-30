import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';

import '../styles/NavigationMenu.css';

function NavigationMenu({ items }) {
  const { t } = useTranslation('common');
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const closeMenu = () => {
    setIsOpen(false);
  };

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  return (
    <>
      <button
        type="button"
        className="lart-header-icon lart-header-menu-toggle"
        aria-label={t('navigation.openMenu')}
        aria-expanded={isOpen}
        aria-controls={
          isOpen ? 'lart-navigation-drawer' : undefined
        }
        onClick={() => setIsOpen(true)}
      >
        <i
          className="bi bi-list"
          aria-hidden="true"
        />
      </button>

      {isOpen &&
        createPortal(
          <div className="lart-nav-overlay">
            <button
              type="button"
              className="lart-nav-backdrop"
              aria-label={t('navigation.closeMenu')}
              tabIndex={-1}
              onClick={closeMenu}
            />

            <aside
              id="lart-navigation-drawer"
              className="lart-nav-drawer"
              aria-label={t('navigation.mobileMenu')}
            >
              <div className="lart-nav-top">
                <span className="lart-nav-brand">
                  {t('brand.name')}
                </span>

                <button
                  type="button"
                  className="lart-nav-close"
                  aria-label={t('navigation.closeMenu')}
                  onClick={closeMenu}
                >
                  <i
                    className="bi bi-x-lg"
                    aria-hidden="true"
                  />
                </button>
              </div>

              <nav
                className="lart-nav-links"
                aria-label={t('navigation.mainNavigation')}
              >
                {items.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`lart-nav-link ${
                      isActive(item.to) ? 'is-active' : ''
                    }`}
                    aria-current={
                      isActive(item.to)
                        ? 'page'
                        : undefined
                    }
                    onClick={closeMenu}
                  >
                    <span className="lart-nav-link-icon">
                      <i
                        className={`bi ${item.icon}`}
                        aria-hidden="true"
                      />
                    </span>

                    <span className="lart-nav-link-label">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </nav>

              <div className="lart-nav-bottom">
                <div className="lart-nav-feature">
                  <span className="lart-nav-feature-icon">
                    <i
                      className="bi bi-heart"
                      aria-hidden="true"
                    />
                  </span>

                  <div className="lart-nav-feature-content">
                    <strong>
                      {t('mobileMenu.featureTitle')}
                    </strong>

                    <p>
                      {t('mobileMenu.featureDescription')}
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}

export default NavigationMenu;