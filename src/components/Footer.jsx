import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

import { siteConfig } from '../config/siteConfig';

import '../styles/Footer.css';

function Footer() {
  const { t } = useTranslation('common');
  const year = new Date().getFullYear();

  return (
    <footer className="lart-footer">
      <div className="lart-container">
        <div className="lart-footer-main">
          <div className="lart-footer-brand">
            <Link
              to="/"
              className="lart-footer-brand-name"
              aria-label={t('navigation.homeAria')}
            >
              {t('brand.name')}
            </Link>

            <p>
              {t('brand.description')}
            </p>

            <div className="lart-footer-socials">
              {siteConfig.instagramUrl && (
                <a
                  href={siteConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lart-footer-social-link"
                  aria-label={t('social.instagramAria')}
                  title={t('social.instagram')}
                >
                  <i
                    className="bi bi-instagram"
                    aria-hidden="true"
                  />
                </a>
              )}

              {siteConfig.facebookUrl && (
                <a
                  href={siteConfig.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lart-footer-social-link"
                  aria-label={t('social.facebookAria')}
                  title={t('social.facebook')}
                >
                  <i
                    className="bi bi-facebook"
                    aria-hidden="true"
                  />
                </a>
              )}
            </div>
          </div>

          <div className="lart-footer-column">
            <h2>{t('footer.legalTitle')}</h2>

            <span className="lart-footer-legal-item">
              {t('footer.privacy')}
            </span>

            <span className="lart-footer-legal-item">
              {t('footer.terms')}
            </span>

            <span className="lart-footer-legal-item">
              {t('footer.delivery')}
            </span>
          </div>

          <nav
            className="lart-footer-column"
            aria-label={t('footer.informationTitle')}
          >
            <h2>{t('footer.informationTitle')}</h2>

            <Link to="/about">
              {t('navigation.about')}
            </Link>

            <Link to="/contact">
              {t('navigation.contact')}
            </Link>

            <a href={`mailto:${siteConfig.email}`}>
              {siteConfig.email}
            </a>
          </nav>
        </div>

        <div className="lart-footer-bottom">
          <p>
            {t('footer.copyright', { year })}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;