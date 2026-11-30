import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

import ProductCard from '../components/ProductCard';
import { products } from '../data/products';

import '../styles/HomePage.css';

function HomePage() {
  const { t } = useTranslation('home');

  const availableProducts = products.filter(
    (product) => product.available && product.images?.[0]
  );

  const featuredProducts = availableProducts.slice(0, 4);

  const heroProduct =
    availableProducts.find(
      (product) => String(product.id) === '6'
    ) || availableProducts[0];

  const secondaryProduct =
    availableProducts.find(
      (product) =>
        String(product.id) === '10' &&
        String(product.id) !== String(heroProduct?.id)
    ) ||
    availableProducts.find(
      (product) =>
        String(product.id) !== String(heroProduct?.id)
    );

  const usedIds = new Set([
    ...featuredProducts.map((product) => String(product.id)),
    String(heroProduct?.id),
    String(secondaryProduct?.id),
  ]);

  const editorialProduct =
    availableProducts.find(
      (product) => !usedIds.has(String(product.id))
    ) ||
    availableProducts.find(
      (product) =>
        String(product.id) !== String(heroProduct?.id) &&
        String(product.id) !== String(secondaryProduct?.id)
    );

  const editorialImage =
    editorialProduct?.images?.[1] ||
    editorialProduct?.images?.[0];

  return (
    <main className="lart-home-page">
      <section className="lart-home-hero">
        <div className="lart-container lart-home-hero-grid">
          <div className="lart-home-hero-content">
            <span className="lart-home-eyebrow">
              <span
                className="lart-home-eyebrow-line"
                aria-hidden="true"
              />

              {t('hero.eyebrow')}
            </span>

            <h1 className="lart-home-hero-title">
              {t('hero.title')}
              <span>{t('hero.highlight')}</span>
            </h1>

            <p className="lart-home-hero-description">
              {t('hero.description')}
            </p>

            <Link
              to="/collection"
              className="lart-btn lart-btn-primary lart-home-hero-button"
            >
              {t('hero.button')}
            </Link>

            <div className="lart-home-hero-details">
              <span>{t('hero.detailOne')}</span>

              <span
                className="lart-home-detail-dot"
                aria-hidden="true"
              />

              <span>{t('hero.detailTwo')}</span>
            </div>
          </div>

          <div className="lart-home-hero-visual">
            <div
              className="lart-home-hero-background"
              aria-hidden="true"
            />

            {heroProduct && (
              <Link
                to={`/collection/${heroProduct.id}`}
                className="lart-home-hero-main-photo"
                aria-label={t('product.view', {
                  name: heroProduct.name,
                })}
              >
                <img
                  src={heroProduct.images[0]}
                  alt={heroProduct.name}
                  fetchPriority="high"
                />
              </Link>
            )}

            {secondaryProduct && (
              <Link
                to={`/collection/${secondaryProduct.id}`}
                className="lart-home-hero-secondary-photo"
                aria-label={t('product.view', {
                  name: secondaryProduct.name,
                })}
              >
                <img
                  src={secondaryProduct.images[0]}
                  alt={secondaryProduct.name}
                  loading="eager"
                />
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="lart-home-featured">
        <div className="lart-container">
          <div className="lart-home-section-heading">
            <span className="lart-home-section-eyebrow">
              {t('featured.eyebrow')}
            </span>

            <h2>{t('featured.title')}</h2>

            <p>{t('featured.description')}</p>
          </div>

          {featuredProducts.length > 0 && (
            <div className="lart-home-featured-grid row row-cols-2 row-cols-md-3 row-cols-xl-4 g-3 g-lg-4">
              {featuredProducts.map((product) => (
                <div className="col" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="lart-home-editorial">
        <div className="lart-container lart-home-editorial-grid">
          <div className="lart-home-editorial-visual">
            <div
              className="lart-home-editorial-background"
              aria-hidden="true"
            />

            {editorialProduct && editorialImage && (
              <Link
                to={`/collection/${editorialProduct.id}`}
                className="lart-home-editorial-photo"
                aria-label={t('product.view', {
                  name: editorialProduct.name,
                })}
              >
                <img
                  src={editorialImage}
                  alt={editorialProduct.name}
                  loading="lazy"
                />
              </Link>
            )}

            <div className="lart-home-editorial-note">
              <span>{t('common:brand.name')}</span>
              <span>{t('editorial.photoNote')}</span>
            </div>
          </div>

          <div className="lart-home-editorial-content">
            <span className="lart-home-section-eyebrow">
              {t('editorial.eyebrow')}
            </span>

            <h2>
              {t('editorial.title')}
              <span>{t('editorial.highlight')}</span>
            </h2>

            <p>{t('editorial.descriptionOne')}</p>

            <p>{t('editorial.descriptionTwo')}</p>

            <div className="lart-home-editorial-signature">
              <span aria-hidden="true" />
              {t('editorial.signature')}
            </div>
          </div>
        </div>
      </section>

      <section className="lart-home-process">
        <div className="lart-container">
          <div className="lart-home-section-heading lart-home-process-heading">
            <span className="lart-home-section-eyebrow">
              {t('process.eyebrow')}
            </span>

            <h2>{t('process.title')}</h2>

            <p>{t('process.description')}</p>
          </div>

          <div className="lart-home-process-grid">
            <article className="lart-home-process-step">
              <div className="lart-home-process-icon lart-home-process-icon-pink">
                <i
                  className="bi bi-grid"
                  aria-hidden="true"
                />
              </div>

              <span className="lart-home-process-number">
                {t('process.stepOne.number')}
              </span>

              <h3>{t('process.stepOne.title')}</h3>

              <p>{t('process.stepOne.description')}</p>
            </article>

            <article className="lart-home-process-step">
              <div className="lart-home-process-icon lart-home-process-icon-blue">
                <i
                  className="bi bi-envelope-heart"
                  aria-hidden="true"
                />
              </div>

              <span className="lart-home-process-number">
                {t('process.stepTwo.number')}
              </span>

              <h3>{t('process.stepTwo.title')}</h3>

              <p>{t('process.stepTwo.description')}</p>
            </article>

            <article className="lart-home-process-step">
              <div className="lart-home-process-icon lart-home-process-icon-pink">
                <i
                  className="bi bi-chat-heart"
                  aria-hidden="true"
                />
              </div>

              <span className="lart-home-process-number">
                {t('process.stepThree.number')}
              </span>

              <h3>{t('process.stepThree.title')}</h3>

              <p>{t('process.stepThree.description')}</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}

export default HomePage;