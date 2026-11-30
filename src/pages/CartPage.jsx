import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

import { getProductById } from '../data/products';
import { formatPrice } from '../utils/formatPrice';
import { CART_STORAGE_KEY, readCart } from '../utils/cartStorage';

import '../styles/CartPage.css';

function CartPage() {
  const { t } = useTranslation('order');

  const [cart, setCart] = useState(readCart);
  const [error, setError] = useState('');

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

  const cartItems = useMemo(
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

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  const hasUnavailableItems = cartItems.some(
    (item) => !item.product.available
  );

  const saveCart = (nextCart) => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(nextCart)
      );

      setCart(nextCart);
      setError('');

      window.dispatchEvent(
        new Event('lart-cart-updated')
      );
    } catch {
      setError(t('cart.saveError'));
    }
  };

  const changeQuantity = (index, amount) => {
    const nextCart = cart.map((item, currentIndex) => {
      if (index !== currentIndex) return item;

      return {
        ...item,
        quantity: Math.max(
          1,
          Math.min(99, item.quantity + amount)
        ),
      };
    });

    saveCart(nextCart);
  };

  const removeItem = (index) => {
    const nextCart = cart.filter(
      (_, currentIndex) => currentIndex !== index
    );

    saveCart(nextCart);
  };

  return (
    <section className="lart-cart-page">
      <div className="lart-container">
        <div className="lart-cart-header">
          <div>
            <span className="lart-cart-eyebrow">
              {t('eyebrow')}
            </span>

            <h1 className="lart-cart-title">
              {t('cart.title')}
            </h1>

            <p className="lart-cart-description">
              {t('cart.description')}
            </p>
          </div>

          {cartItems.length > 0 && (
            <Link
              to="/collection"
              className="lart-cart-continue"
            >
              <i
                className="bi bi-arrow-left"
                aria-hidden="true"
              />

              {t('cart.continueShopping')}
            </Link>
          )}
        </div>

        {error && (
          <div className="lart-cart-error" role="alert">
            {error}
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="lart-cart-empty">
            <div className="lart-cart-empty-icon">
              <i
                className="bi bi-bag"
                aria-hidden="true"
              />
            </div>

            <h2>{t('cart.emptyTitle')}</h2>

            <p>{t('cart.emptyDescription')}</p>

            <Link
              to="/collection"
              className="lart-btn lart-btn-primary"
            >
              {t('cart.exploreProducts')}

              <i
                className="bi bi-arrow-right"
                aria-hidden="true"
              />
            </Link>
          </div>
        ) : (
          <div className="lart-cart-layout">
            <div className="lart-cart-products">
              <div className="lart-cart-products-heading">
                <h2>{t('cart.selectedProducts')}</h2>

                <span className="lart-cart-products-count">
                  {t('cart.productCount')}
                  <strong>{totalQuantity}</strong>
                </span>
              </div>

              <div className="lart-cart-items">
                {cartItems.map((item) => {
                  const {
                    product,
                    quantity,
                    customization,
                    index,
                  } = item;

                  return (
                    <article
                      className="lart-cart-item"
                      key={`${product.id}-${index}`}
                    >
                      <Link
                        to={`/collection/${product.id}`}
                        className="lart-cart-item-image"
                        aria-label={t('cart.viewProduct', {
                          name: product.name,
                        })}
                      >
                        {product.images?.[0] && (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                          />
                        )}
                      </Link>

                      <div className="lart-cart-item-content">
                        <div className="lart-cart-item-top">
                          <div>
                            <span className="lart-cart-item-category">
                              {t('cart.itemCategory')}
                            </span>

                            <Link
                              to={`/collection/${product.id}`}
                              className="lart-cart-item-name"
                            >
                              <h3>{product.name}</h3>
                            </Link>

                            <p className="lart-cart-item-unit-price">
                              {formatPrice(product.price)}{' '}
                              {t('cart.unit')}
                            </p>
                          </div>

                          <button
                            type="button"
                            className="lart-cart-remove"
                            onClick={() => removeItem(index)}
                            aria-label={t('cart.removeProduct', {
                              name: product.name,
                            })}
                            title={t('cart.removeTitle')}
                          >
                            <i
                              className="bi bi-trash3"
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        {customization && (
                          <div className="lart-cart-customization">
                            <span>
                              <i
                                className="bi bi-stars"
                                aria-hidden="true"
                              />

                              {t('cart.customization')}
                            </span>

                            <p>{customization}</p>
                          </div>
                        )}

                        {!product.available && (
                          <p className="lart-cart-unavailable">
                            {t('cart.unavailable')}
                          </p>
                        )}

                        <div className="lart-cart-item-bottom">
                          <div
                            className="lart-cart-quantity"
                            role="group"
                            aria-label={t('cart.quantityAria', {
                              name: product.name,
                            })}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                changeQuantity(index, -1)
                              }
                              disabled={quantity <= 1}
                              aria-label={t(
                                'cart.decreaseQuantity',
                                { name: product.name }
                              )}
                            >
                              <i
                                className="bi bi-dash"
                                aria-hidden="true"
                              />
                            </button>

                            <span aria-live="polite">
                              {quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                changeQuantity(index, 1)
                              }
                              disabled={quantity >= 99}
                              aria-label={t(
                                'cart.increaseQuantity',
                                { name: product.name }
                              )}
                            >
                              <i
                                className="bi bi-plus"
                                aria-hidden="true"
                              />
                            </button>
                          </div>

                          <strong className="lart-cart-item-total">
                            {formatPrice(
                              product.price * quantity
                            )}
                          </strong>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <aside className="lart-cart-summary">
              <h2>{t('cart.summaryTitle')}</h2>

              <div className="lart-cart-summary-value">
                <span>
                  {t('cart.estimatedValue')}
                </span>

                <strong>
                  {formatPrice(subtotal)}
                </strong>
              </div>

              <p className="lart-cart-summary-notice">
                {t('cart.summaryNotice')}
              </p>

              {hasUnavailableItems ? (
                <button
                  type="button"
                  className="lart-btn lart-btn-primary lart-cart-checkout"
                  disabled
                >
                  {t('cart.checkoutButton')}
                </button>
              ) : (
                <Link
                  to="/checkout"
                  className="lart-btn lart-btn-primary lart-cart-checkout"
                >
                  {t('cart.checkoutButton')}

                  <i
                    className="bi bi-arrow-right"
                    aria-hidden="true"
                  />
                </Link>
              )}

              {hasUnavailableItems && (
                <p className="lart-cart-summary-warning">
                  {t('cart.unavailableWarning')}
                </p>
              )}

              <div className="lart-cart-summary-info">
                <i
                  className="bi bi-info-circle"
                  aria-hidden="true"
                />

                <p>{t('cart.paymentNotice')}</p>
              </div>
            </aside>
          </div>
        )}

        {cartItems.length > 0 && (
          <p className="lart-cart-demo-note">
            {t('cart.demoNote')}
          </p>
        )}
      </div>
    </section>
  );
}

export default CartPage;