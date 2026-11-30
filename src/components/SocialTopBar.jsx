import { useTranslation } from 'react-i18next';

import { siteConfig } from '../config/siteConfig';

import '../styles/SocialTopBar.css';

function SocialTopBar() {
  const { t } = useTranslation('common');

  if (
    !siteConfig.facebookUrl &&
    !siteConfig.instagramUrl
  ) {
    return null;
  }

  return (
    <div className="lart-social-topbar">
      <div className="lart-container lart-social-topbar-inner">
        {siteConfig.facebookUrl && (
          <a
            href={siteConfig.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('social.facebookAria')}
            title={t('social.facebook')}
          >
            <i
              className="bi bi-facebook"
              aria-hidden="true"
            />
          </a>
        )}

        {siteConfig.instagramUrl && (
          <a
            href={siteConfig.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('social.instagramAria')}
            title={t('social.instagram')}
          >
            <i
              className="bi bi-instagram"
              aria-hidden="true"
            />
          </a>
        )}
      </div>
    </div>
  );
}

export default SocialTopBar;