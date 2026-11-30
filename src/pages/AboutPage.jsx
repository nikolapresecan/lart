import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

import { products } from '../data/products';

import '../styles/AboutPage.css';

function AboutPage() {
  const { t } = useTranslation('about');

  const featuredProduct = products.find(
    (product) => product.images?.[0]
  );

  return (
    <main className="lart-about-page">
      <section className="lart-about-intro">
        <div className="lart-container">
          <div className="lart-about-intro-inner">
            <span className="lart-about-eyebrow">
              {t('intro.eyebrow')}
            </span>

            <h1>
              {t('intro.title')}
              <span>{t('intro.highlight')}</span>
            </h1>

            <p>{t('intro.description')}</p>
          </div>
        </div>
      </section>

      <section className="lart-about-story">
        <div className="lart-container">
          <div className="lart-about-story-grid">
            <div className="lart-about-story-content">
              <span className="lart-about-eyebrow">
                {t('story.eyebrow')}
              </span>

              <h2>
                {t('story.title')}
                <span>{t('story.highlight')}</span>
              </h2>

              <p>{t('story.paragraphOne')}</p>

              <p>{t('story.paragraphTwo')}</p>

              <p>{t('story.paragraphThree')}</p>

              <div className="lart-about-signature">
                <span>{t('story.signature')}</span>

                <strong>
                  {t('common:brand.fullName')}
                </strong>
              </div>
            </div>

            <div className="lart-about-story-visual">
              <div className="lart-about-photo-background" />

              {featuredProduct?.images?.[0] && (
                <div className="lart-about-photo">
                  <img
                    src={featuredProduct.images[0]}
                    alt={t('story.imageAlt')}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              )}

              <div className="lart-about-photo-label">
                <span>{t('common:brand.name')}</span>

                <small>{t('story.imageLabel')}</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="lart-about-values">
        <div className="lart-container">
          <div className="lart-about-values-heading">
            <span className="lart-about-eyebrow">
              {t('values.eyebrow')}
            </span>

            <h2>{t('values.title')}</h2>

            <p>{t('values.description')}</p>
          </div>

          <div className="lart-about-values-grid">
            <article className="lart-about-value">
              <span className="lart-about-value-icon">
                <i
                  className="bi bi-heart"
                  aria-hidden="true"
                />
              </span>

              <h3>{t('values.handmade.title')}</h3>

              <p>{t('values.handmade.description')}</p>
            </article>

            <article className="lart-about-value">
              <span className="lart-about-value-icon">
                <i
                  className="bi bi-palette"
                  aria-hidden="true"
                />
              </span>

              <h3>{t('values.creativity.title')}</h3>

              <p>{t('values.creativity.description')}</p>
            </article>

            <article className="lart-about-value">
              <span className="lart-about-value-icon">
                <i
                  className="bi bi-chat-heart"
                  aria-hidden="true"
                />
              </span>

              <h3>{t('values.personal.title')}</h3>

              <p>{t('values.personal.description')}</p>
            </article>
          </div>
        </div>
      </section>

      <section className="lart-about-cta">
        <div className="lart-container">
          <div className="lart-about-cta-inner">
            <span className="lart-about-eyebrow">
              {t('cta.eyebrow')}
            </span>

            <h2>
              {t('cta.title')}
              <span>{t('cta.highlight')}</span>
            </h2>

            <p>{t('cta.description')}</p>

            <Link
              to="/collection"
              className="lart-about-cta-button"
            >
              {t('cta.button')}

              <i
                className="bi bi-arrow-right"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default AboutPage;