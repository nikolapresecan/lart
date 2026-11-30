import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';

import { getProductById } from '../data/products';

import '../styles/ProductDetailsPage.css';
import { formatPrice } from '../utils/formatPrice';

function ProductDetailsPage() {
  const { t } = useTranslation('products');
  const { id } = useParams();

  const product = getProductById(id);

  const [activeImage, setActiveImage] = useState(0);
  const [slide, setSlide] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [customization, setCustomization] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const swipeStart = useRef(null);

  const images = product?.images || [];
  const selectedImage = images[activeImage] || images[0];

  useEffect(() => {
    setActiveImage(0);
    setSlide(null);
    setQuantity(1);
    setCustomization('');
    setMessage('');
    setError('');
    swipeStart.current = null;
  }, [id]);

  const goToImage = (index, direction) => {
    if (
      images.length <= 1 ||
      slide !== null ||
      index === activeImage
    ) {
      return;
    }

    if (
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
    ) {
      setActiveImage(index);
      return;
    }

    setSlide({
      index,
      direction,
    });
  };

  const changeImage = (direction) => {
    if (images.length <= 1) return;

    const nextIndex =
      (activeImage + direction + images.length) %
      images.length;

    goToImage(nextIndex, direction);
  };

  const selectImage = (index) => {
    if (index === activeImage || slide !== null) return;

    const forward =
      (index - activeImage + images.length) %
      images.length;

    const backward =
      (activeImage - index + images.length) %
      images.length;

    goToImage(
      index,
      forward <= backward ? 1 : -1
    );
  };

  const handleSlideEnd = (event) => {
    if (
      event.target !== event.currentTarget ||
      event.propertyName !== 'transform' ||
      slide === null
    ) {
      return;
    }

    setActiveImage(slide.index);
    setSlide(null);
  };

  const handlePointerDown = (event) => {
    if (
      images.length <= 1 ||
      slide !== null ||
      !event.isPrimary
    ) {
      return;
    }

    if (
      event.pointerType === 'mouse' &&
      event.button !== 0
    ) {
      return;
    }

    swipeStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };

    event.currentTarget.setPointerCapture(
      event.pointerId
    );
  };

  const handlePointerUp = (event) => {
    const start = swipeStart.current;
    swipeStart.current = null;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    const differenceX = start.x - event.clientX;
    const differenceY = start.y - event.clientY;

    const isDesktop = window.matchMedia(
      '(min-width: 768px)'
    ).matches;

    if (isDesktop) {
      if (
        Math.abs(differenceY) >= 45 &&
        Math.abs(differenceY) >
          Math.abs(differenceX) * 1.2
      ) {
        changeImage(differenceY > 0 ? 1 : -1);
      }
    } else {
      if (
        Math.abs(differenceX) >= 45 &&
        Math.abs(differenceX) >
          Math.abs(differenceY) * 1.2
      ) {
        changeImage(differenceX > 0 ? 1 : -1);
      }
    }
  };

  const handlePointerCancel = () => {
    swipeStart.current = null;
  };

  const handleGalleryKeyDown = (event) => {
    if (images.length <= 1 || slide !== null) return;

    const isDesktop = window.matchMedia(
      '(min-width: 768px)'
    ).matches;

    if (isDesktop) {
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        changeImage(1);
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        changeImage(-1);
      }
    } else {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        changeImage(-1);
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        changeImage(1);
      }
    }
  };

  const changeQuantity = (amount) => {
    setQuantity((current) =>
      Math.max(1, Math.min(99, current + amount))
    );

    setMessage('');
    setError('');
  };

  const handleAddToCart = () => {
    if (!product?.available) return;

    try {
      const storageKey = 'lart-demo-cart';

      const storedCart = JSON.parse(
        localStorage.getItem(storageKey) || '[]'
      );

      const cart = Array.isArray(storedCart)
        ? storedCart
        : [];

      const note = product.customizable
        ? customization.trim()
        : '';

      const existingItem = cart.find(
        (item) =>
          item.productId === product.id &&
          item.customization === note
      );

      if (existingItem) {
        const currentQuantity =
          Number(existingItem.quantity) || 0;

        if (currentQuantity + quantity > 99) {
          setError(t('details.quantityLimit'));
          setMessage('');
          return;
        }

        existingItem.quantity =
          currentQuantity + quantity;
      } else {
        cart.push({
          productId: product.id,
          quantity,
          customization: note,
        });
      }

      localStorage.setItem(
        storageKey,
        JSON.stringify(cart)
      );

      window.dispatchEvent(
        new Event('lart-cart-updated')
      );

      setMessage(t('details.cartAdded'));
      setError('');
    } catch {
      setError(t('details.cartError'));
      setMessage('');
    }
  };

  if (!product) {
    return (
      <section className="lart-section">
        <div className="lart-container text-center">
          <h1 className="lart-section-title">
            {t('details.notFoundTitle')}
          </h1>

          <p className="lart-section-description">
            {t('details.notFoundDescription')}
          </p>

          <Link
            to="/collection"
            className="lart-btn lart-btn-primary"
          >
            {t('details.backToCollection')}
          </Link>
        </div>
      </section>
    );
  }

  const previousImage =
    images[
      slide?.direction === -1
        ? slide.index
        : (activeImage - 1 + images.length) %
          images.length
    ];

  const nextImage =
    images[
      slide?.direction === 1
        ? slide.index
        : (activeImage + 1) % images.length
    ];

  return (
    <div className="lart-details-page">
      <div className="lart-container">
        <nav
          className="lart-details-breadcrumb"
          aria-label={t('details.breadcrumbAria')}
        >
          <Link to="/">
            {t('details.home')}
          </Link>

          <i
            className="bi bi-chevron-right"
            aria-hidden="true"
          />

          <Link to="/collection">
            {t('details.collection')}
          </Link>

          <i
            className="bi bi-chevron-right"
            aria-hidden="true"
          />

          <span>{product.name}</span>
        </nav>

        <div className="lart-details-grid">
          <div className="lart-details-gallery">
            <div
              className={`lart-details-gallery-layout ${
                images.length > 1
                  ? 'has-thumbnails'
                  : ''
              }`}
            >
              <div
                className="lart-details-stage"
                role="region"
                aria-label={t('details.galleryAria', {
                  name: product.name,
                  current: activeImage + 1,
                  total: images.length,
                })}
                tabIndex={
                  images.length > 1 ? 0 : undefined
                }
                onKeyDown={handleGalleryKeyDown}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}
                onLostPointerCapture={handlePointerCancel}
              >
                {images.length > 1 ? (
                  <div
                    className={`lart-details-image-track ${
                      slide
                        ? slide.direction > 0
                          ? 'is-next'
                          : 'is-prev'
                        : ''
                    }`}
                    onTransitionEnd={handleSlideEnd}
                  >
                    {[
                      previousImage,
                      images[activeImage],
                      nextImage,
                    ].map((image, index) => (
                      <div
                        key={index}
                        className="lart-details-image-slide"
                        aria-hidden={index !== 1}
                      >
                        <img
                          src={image}
                          alt={
                            index === 1
                              ? t('details.photoAlt', {
                                  name: product.name,
                                  current: activeImage + 1,
                                })
                              : ''
                          }
                          className="lart-details-stage-image"
                          draggable={false}
                          decoding="async"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  selectedImage && (
                    <img
                      src={selectedImage}
                      alt={product.name}
                      className="lart-details-stage-image"
                      draggable={false}
                      decoding="async"
                    />
                  )
                )}
              </div>

              {images.length > 1 && (
                <div
                  className="lart-details-thumbnails"
                  role="group"
                  aria-label={t('details.photosLabel')}
                >
                  {images.map((image, index) => (
                    <button
                      key={`${product.id}-${index}`}
                      type="button"
                      className={`lart-details-thumbnail ${
                        (slide?.index ?? activeImage) ===
                        index
                          ? 'active'
                          : ''
                      }`}
                      onClick={() => selectImage(index)}
                      aria-label={t('details.showPhoto', {
                        number: index + 1,
                      })}
                      aria-pressed={
                        (slide?.index ?? activeImage) ===
                        index
                      }
                    >
                      <img
                        src={image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lart-details-info">
            <span className="lart-details-eyebrow">
              {t('details.eyebrow')}
            </span>

            <h1 className="lart-details-title">
              {product.name}
            </h1>

            <p className="lart-details-price">
              {formatPrice(product.price)}
            </p>

            <p className="lart-details-description">
              {product.description}
            </p>

            <div className="lart-details-availability">
              <span
                className={`lart-details-status-dot ${
                  product.available ? 'available' : ''
                }`}
              />

              {product.available
                ? t('details.available')
                : t('details.unavailable')}
            </div>

            {product.customizable && (
              <div className="lart-details-customization">
                <div className="lart-details-customization-heading">
                  <i
                    className="bi bi-stars"
                    aria-hidden="true"
                  />

                  <h2>
                    {t('details.customizationTitle')}
                  </h2>
                </div>

                <p>
                  {t('details.customizationDescription')}
                </p>

                <label htmlFor="customization">
                  {t('details.customizationLabel')}
                  <span>
                    {' '}
                    {t('details.optional')}
                  </span>
                </label>

                <textarea
                  id="customization"
                  className="lart-input"
                  value={customization}
                  onChange={(event) => {
                    setCustomization(event.target.value);
                    setMessage('');
                    setError('');
                  }}
                  placeholder={t(
                    'details.customizationPlaceholder'
                  )}
                  maxLength={500}
                  rows={3}
                />
              </div>
            )}

            <div className="lart-details-purchase">
              <div className="lart-details-quantity">
                <label>
                  {t('details.quantity')}
                </label>

                <div className="lart-quantity-control">
                  <button
                    type="button"
                    onClick={() => changeQuantity(-1)}
                    disabled={quantity === 1}
                    aria-label={t(
                      'details.decreaseQuantity'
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
                    onClick={() => changeQuantity(1)}
                    disabled={quantity === 99}
                    aria-label={t(
                      'details.increaseQuantity'
                    )}
                  >
                    <i
                      className="bi bi-plus"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="lart-btn lart-btn-primary lart-details-add"
                onClick={handleAddToCart}
                disabled={!product.available}
              >
                <i
                  className="bi bi-bag-plus"
                  aria-hidden="true"
                />

                {t('details.addToCart')}
              </button>
            </div>

            {message && (
              <div
                className="lart-details-message"
                role="status"
              >
                <i
                  className="bi bi-check-circle"
                  aria-hidden="true"
                />

                {message}
              </div>
            )}

            {error && (
              <div
                className="lart-details-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <div className="lart-details-order-note">
              <i
                className="bi bi-info-circle"
                aria-hidden="true"
              />

              <p>
                {t('details.orderNote')}
              </p>
            </div>

            <div className="lart-details-benefits">
              <span>
                <i
                  className="bi bi-heart"
                  aria-hidden="true"
                />
                {t('details.benefitHandmade')}
              </span>

              <span>
                <i
                  className="bi bi-envelope"
                  aria-hidden="true"
                />
                {t('details.benefitEmail')}
              </span>
            </div>

            <p className="lart-details-demo-notice">
              {t('details.demoNotice')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailsPage;