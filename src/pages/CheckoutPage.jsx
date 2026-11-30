import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

import { getProductById } from '../data/products';
import { formatPrice } from '../utils/formatPrice';
import { CART_STORAGE_KEY, readCart } from '../utils/cartStorage';

import '../styles/CheckoutPage.css';

function CheckoutPage() {
  const { t } = useTranslation('order');

  const [cart, setCart] = useState(readCart);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    note: '',
  });

  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const updateCart = () => {
      setCart(readCart());
    };

    const handleStorage = (event) => {
      if (
        event.key === CART_STORAGE_KEY ||
        event.key === null
      ) {
        updateCart();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(
      'lart-cart-updated',
      updateCart
    );

    return () => {
      window.removeEventListener(
        'storage',
        handleStorage
      );
      window.removeEventListener(
        'lart-cart-updated',
        updateCart
      );
    };
  }, []);

  const items = useMemo(
    () =>
      cart
        .map((item, index) => ({
          ...item,
          index,
          product: getProductById(item.productId),
        }))
        .filter((item) => item.product),
    [cart]
  );

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const estimatedTotal = items.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  const hasUnavailableItems = items.some(
    (item) => !item.product.available
  );

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    if (error) setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (items.length === 0 || hasUnavailableItems) {
      setError(t('checkout.cartError'));
      return;
    }

    if (form.fullName.trim().length < 2) {
      setError(t('checkout.nameError'));
      return;
    }

    if (!form.email.trim()) {
      setError(t('checkout.emailError'));
      return;
    }

    try {
      localStorage.removeItem(CART_STORAGE_KEY);

      setSubmitted(true);
      setError('');

      window.dispatchEvent(
        new Event('lart-cart-updated')
      );

      window.scrollTo({
        top: 0,
        behavior: 'instant',
      });
    } catch {
      setError(t('checkout.submitError'));
    }
  };

  if (submitted) {
    return (
      <section className="lart-checkout-page">
        <div className="lart-container">
          <div className="lart-checkout-success">
            <div className="lart-checkout-success-icon">
              <i
                className="bi bi-check-lg"
                aria-hidden="true"
              />
            </div>

            <span className="lart-checkout-eyebrow">
              {t('eyebrow')}
            </span>

            <h1>{t('checkout.successTitle')}</h1>

            <p>
              {t('checkout.successDescription')}
            </p>

            <div className="lart-checkout-success-notice">
              <i
                className="bi bi-info-circle"
                aria-hidden="true"
              />

              <span>
                {t('checkout.successNotice')}
              </span>
            </div>

            <p className="lart-checkout-success-description">
              {t('checkout.successExplanation')}
            </p>

            <Link
              to="/collection"
              className="lart-btn lart-btn-primary"
            >
              {t('checkout.backToProducts')}

              <i
                className="bi bi-arrow-right"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0 || hasUnavailableItems) {
    return (
      <section className="lart-checkout-page">
        <div className="lart-container">
          <div className="lart-checkout-empty">
            <i
              className="bi bi-bag"
              aria-hidden="true"
            />

            <h1>
              {items.length === 0
                ? t('cart.emptyTitle')
                : t('checkout.invalidCartTitle')}
            </h1>

            <p>
              {items.length === 0
                ? t('checkout.emptyDescription')
                : t('checkout.invalidCartDescription')}
            </p>

            <Link
              to="/cart"
              className="lart-btn lart-btn-primary"
            >
              {t('checkout.backToCart')}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="lart-checkout-page">
      <div className="lart-container">
        <nav
          className="lart-checkout-breadcrumb"
          aria-label={t('checkout.breadcrumbAria')}
        >
          <Link to="/">
            {t('checkout.home')}
          </Link>

          <i
            className="bi bi-chevron-right"
            aria-hidden="true"
          />

          <Link to="/cart">
            {t('checkout.cart')}
          </Link>

          <i
            className="bi bi-chevron-right"
            aria-hidden="true"
          />

          <span>{t('checkout.title')}</span>
        </nav>

        <div className="lart-checkout-header">
          <span className="lart-checkout-eyebrow">
            {t('eyebrow')}
          </span>

          <h1>{t('checkout.title')}</h1>

          <p>{t('checkout.description')}</p>
        </div>

        <form
          className="lart-checkout-layout"
          onSubmit={handleSubmit}
        >
          <div className="lart-checkout-form-section">
            <div className="lart-checkout-section-heading">
              <span className="lart-checkout-section-number">
                {t('checkout.contact.number')}
              </span>

              <div>
                <h2>{t('checkout.contact.title')}</h2>

                <p>
                  {t('checkout.contact.description')}
                </p>
              </div>
            </div>

            <div className="lart-checkout-fields">
              <div className="lart-checkout-field">
                <label htmlFor="checkout-full-name">
                  {t('checkout.contact.fullName')}

                  <span className="lart-checkout-required">
                    *
                  </span>
                </label>

                <input
                  id="checkout-full-name"
                  name="fullName"
                  type="text"
                  className="lart-input"
                  placeholder={t('checkout.contact.fullName')}
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(event) =>
                    updateField(
                      'fullName',
                      event.target.value
                    )
                  }
                  maxLength={120}
                  required
                />
              </div>

              <div className="lart-checkout-field">
                <label htmlFor="checkout-email">
                  {t('checkout.contact.email')}

                  <span className="lart-checkout-required">
                    *
                  </span>
                </label>

                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  className="lart-input"
                  placeholder={t(
                    'checkout.contact.emailPlaceholder'
                  )}
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) =>
                    updateField(
                      'email',
                      event.target.value
                    )
                  }
                  maxLength={254}
                  required
                />
              </div>

              <div className="lart-checkout-field">
                <label htmlFor="checkout-phone">
                  {t('checkout.contact.phone')}

                  <span className="lart-checkout-optional">
                    {t('checkout.contact.optional')}
                  </span>
                </label>

                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  className="lart-input"
                  placeholder={t(
                    'checkout.contact.phonePlaceholder'
                  )}
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) =>
                    updateField(
                      'phone',
                      event.target.value
                    )
                  }
                  maxLength={30}
                />
              </div>

              <div className="lart-checkout-field">
                <label htmlFor="checkout-note">
                  {t('checkout.contact.note')}

                  <span className="lart-checkout-optional">
                    {t('checkout.contact.optional')}
                  </span>
                </label>

                <textarea
                  id="checkout-note"
                  name="note"
                  className="lart-input"
                  placeholder={t(
                    'checkout.contact.notePlaceholder'
                  )}
                  value={form.note}
                  onChange={(event) =>
                    updateField(
                      'note',
                      event.target.value
                    )
                  }
                  maxLength={1000}
                  rows={5}
                />
              </div>
            </div>

            <div className="lart-checkout-contact-note">
              <i
                className="bi bi-envelope-heart"
                aria-hidden="true"
              />

              <p>{t('checkout.contact.info')}</p>
            </div>
          </div>

          <aside className="lart-checkout-summary">
            <div className="lart-checkout-section-heading">
              <span className="lart-checkout-section-number">
                {t('checkout.summary.number')}
              </span>

              <div>
                <h2>{t('checkout.summary.title')}</h2>

                <p>
                  {t('checkout.summary.description')}
                </p>
              </div>
            </div>

            <div className="lart-checkout-summary-items">
              {items.map((item) => (
                <div
                  className="lart-checkout-summary-item"
                  key={`${item.product.id}-${item.index}`}
                >
                  <div className="lart-checkout-summary-image">
                    {item.product.images?.[0] && (
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        loading="lazy"
                      />
                    )}
                  </div>

                  <div className="lart-checkout-summary-details">
                    <h3>{item.product.name}</h3>

                    <span>
                      {t('checkout.summary.quantity', {
                        count: item.quantity,
                      })}
                    </span>

                    {item.customization && (
                      <p>
                        <strong>
                          {t('checkout.summary.customization')}
                        </strong>{' '}
                        {item.customization}
                      </p>
                    )}

                    <strong className="lart-checkout-summary-item-price">
                      {formatPrice(
                        item.product.price *
                          item.quantity
                      )}
                    </strong>
                  </div>
                </div>
              ))}
            </div>

            <div className="lart-checkout-summary-footer">
              <div className="lart-checkout-summary-quantity">
                <span>
                  {t('checkout.summary.productCount')}
                </span>

                <span>{totalQuantity}</span>
              </div>

              <div className="lart-checkout-summary-total">
                <span>
                  {t('checkout.summary.estimatedValue')}
                </span>

                <strong>
                  {formatPrice(estimatedTotal)}
                </strong>
              </div>

              <p className="lart-checkout-summary-description">
                {t('checkout.summary.notice')}
              </p>
            </div>

            {error && (
              <div
                className="lart-checkout-error"
                role="alert"
              >
                <i
                  className="bi bi-exclamation-circle"
                  aria-hidden="true"
                />

                {error}
              </div>
            )}

            <button
              type="submit"
              className="lart-btn lart-btn-primary lart-checkout-submit"
            >
              {t('checkout.submit')}

              <i
                className="bi bi-arrow-right"
                aria-hidden="true"
              />
            </button>

            <p className="lart-checkout-demo-notice">
              <i
                className="bi bi-info-circle"
                aria-hidden="true"
              />

              {t('checkout.demoNotice')}
            </p>

            <Link
              to="/cart"
              className="lart-checkout-back"
            >
              <i
                className="bi bi-arrow-left"
                aria-hidden="true"
              />

              {t('checkout.backToCart')}
            </Link>
          </aside>
        </form>
      </div>
    </section>
  );
}

export default CheckoutPage;