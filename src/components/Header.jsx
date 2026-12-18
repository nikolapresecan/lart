import { useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';

import NavigationMenu from './NavigationMenu';
import SocialTopBar from './SocialTopBar';

import { CART_STORAGE_KEY } from '../utils/cartStorage';

import logo from '../assets/logo.png';

import '../styles/Header.css';

function getCartCount() {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!storedCart) return 0;

    const cart = JSON.parse(storedCart);

    if (!Array.isArray(cart)) return 0;

    return cart.reduce((total, item) => {
      const quantity = Number(item.quantity);

      return total + (Number.isFinite(quantity) && quantity > 0 ? quantity : 0);
    }, 0);
  } catch {
    return 0;
  }
}

function subscribeToCartChanges(callback) {
  window.addEventListener('lart-cart-updated', callback);
  window.addEventListener('storage', callback);

  return () => {
    window.removeEventListener('lart-cart-updated', callback);
    window.removeEventListener('storage', callback);
  };
}

function Header() {
  const { t } = useTranslation('common');
  const location = useLocation();

  const cartCount = useSyncExternalStore(subscribeToCartChanges, getCartCount);

  const navigation = [
    {
      to: '/',
      label: t('navigation.home'),
      icon: 'bi-house-door',
    },
    {
      to: '/collection',
      label: t('navigation.collection'),
      icon: 'bi-grid',
    },
    {
      to: '/about',
      label: t('navigation.about'),
      icon: 'bi-heart',
    },
    {
      to: '/contact',
      label: t('navigation.contact'),
      icon: 'bi-envelope',
    },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }

    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const cartLabel = cartCount > 0
    ? t('navigation.cartCount', { count: cartCount })
    : t('navigation.cart');

  return (
    <>
      <SocialTopBar />

      <header className="lart-header">
        <div className="lart-container lart-header-inner">
          <NavigationMenu key={location.pathname} items={navigation} />

          <Link to="/" className="lart-header-brand" aria-label={t('navigation.homeAria')}>
            <img src={logo} alt={t('brand.name')} className="lart-header-logo" />
          </Link>

          <nav className="lart-header-desktop-nav" aria-label={t('navigation.mainNavigation')}>
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`lart-header-nav-link ${isActive(item.to) ? 'is-active' : ''}`}
                aria-current={isActive(item.to) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link to="/cart" className="lart-header-icon lart-header-cart" aria-label={cartLabel}>
            <i className="bi bi-bag" aria-hidden="true" />

            {cartCount > 0 && (
              <span className="lart-header-cart-count">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
        </div>
      </header>
    </>
  );
}

export default Header;