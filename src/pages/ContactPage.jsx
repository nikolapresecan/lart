import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

import { siteConfig } from '../config/siteConfig';

import '../styles/ContactPage.css';

function ContactPage() {
  const { t } = useTranslation('contact');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [isSending, setIsSending] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSubmitStatus(null);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      message: '',
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSending) return;

    setSubmitStatus(null);

    const data = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      message: formData.message.trim(),
    };

    if (!data.name || !data.email || !data.message) {
      setSubmitStatus({
        type: 'error',
        message: t('form.validationError'),
      });
      return;
    }

    if (!siteConfig.contactApiUrl) {
      setSubmitStatus({
        type: 'success',
        message: t('form.demoSuccess'),
      });

      resetForm();
      return;
    }

    setIsSending(true);

    try {
      const response = await fetch(siteConfig.contactApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok || result?.success !== true) {
        throw new Error('Contact request failed');
      }

      setSubmitStatus({
        type: 'success',
        message: t('form.success'),
      });

      resetForm();
    } catch {
      setSubmitStatus({
        type: 'error',
        message: t('form.error'),
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="lart-contact-page">
      <section className="lart-contact-hero">
        <div className="lart-container">
          <div className="lart-contact-hero-inner">
            <span className="lart-contact-eyebrow">
              {t('hero.eyebrow')}
            </span>

            <h1>
              {t('hero.title')}
              <span>{t('hero.highlight')}</span>
            </h1>

            <p>{t('hero.description')}</p>
          </div>
        </div>
      </section>

      <section className="lart-contact-content">
        <div className="lart-container">
          <div className="lart-contact-grid">
            <div className="lart-contact-details">
              <span className="lart-contact-eyebrow">
                {t('details.eyebrow')}
              </span>

              <h2>
                {t('details.title')}
                <span>{t('details.highlight')}</span>
              </h2>

              <p className="lart-contact-details-intro">
                {t('details.description')}
              </p>

              <div className="lart-contact-methods">
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="lart-contact-method"
                >
                  <span className="lart-contact-method-icon">
                    <i
                      className="bi bi-envelope"
                      aria-hidden="true"
                    />
                  </span>

                  <span className="lart-contact-method-text">
                    <small>{t('methods.email')}</small>
                    <strong>{siteConfig.email}</strong>
                  </span>

                  <i
                    className="bi bi-arrow-up-right lart-contact-method-arrow"
                    aria-hidden="true"
                  />
                </a>

                {siteConfig.instagramUrl && (
                  <a
                    href={siteConfig.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lart-contact-method"
                  >
                    <span className="lart-contact-method-icon">
                      <i
                        className="bi bi-instagram"
                        aria-hidden="true"
                      />
                    </span>

                    <span className="lart-contact-method-text">
                      <small>{t('methods.instagram')}</small>
                      <strong>
                        {t('methods.instagramHandle')}
                      </strong>
                    </span>

                    <i
                      className="bi bi-arrow-up-right lart-contact-method-arrow"
                      aria-hidden="true"
                    />
                  </a>
                )}

                {siteConfig.facebookUrl && (
                  <a
                    href={siteConfig.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lart-contact-method"
                  >
                    <span className="lart-contact-method-icon">
                      <i
                        className="bi bi-facebook"
                        aria-hidden="true"
                      />
                    </span>

                    <span className="lart-contact-method-text">
                      <small>{t('methods.facebook')}</small>
                      <strong>{siteConfig.brandName}</strong>
                    </span>

                    <i
                      className="bi bi-arrow-up-right lart-contact-method-arrow"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>

              <div className="lart-contact-location">
                <i
                  className="bi bi-geo-alt"
                  aria-hidden="true"
                />
                <span>{siteConfig.location}</span>
              </div>
            </div>

            <div className="lart-contact-form-card">
              <span className="lart-contact-form-eyebrow">
                {t('form.eyebrow')}
              </span>

              <h2>{t('form.title')}</h2>

              <p className="lart-contact-form-description">
                {t('form.description')}
              </p>

              <form
                className="lart-contact-form"
                onSubmit={handleSubmit}
                aria-busy={isSending}
              >
                <div className="lart-contact-field">
                  <label htmlFor="contact-name">
                    {t('form.nameLabel')}
                    <span aria-hidden="true">*</span>
                  </label>

                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder={t('form.namePlaceholder')}
                    value={formData.name}
                    onChange={handleChange}
                    maxLength={100}
                    disabled={isSending}
                    required
                  />
                </div>

                <div className="lart-contact-field">
                  <label htmlFor="contact-email">
                    {t('form.emailLabel')}
                    <span aria-hidden="true">*</span>
                  </label>

                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder={t('form.emailPlaceholder')}
                    value={formData.email}
                    onChange={handleChange}
                    maxLength={254}
                    disabled={isSending}
                    required
                  />
                </div>

                <div className="lart-contact-field">
                  <label htmlFor="contact-message">
                    {t('form.messageLabel')}
                    <span aria-hidden="true">*</span>
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    placeholder={t('form.messagePlaceholder')}
                    value={formData.message}
                    onChange={handleChange}
                    maxLength={1500}
                    disabled={isSending}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="lart-contact-submit"
                  disabled={isSending}
                >
                  {isSending ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm"
                        aria-hidden="true"
                      />
                      {t('form.sending')}
                    </>
                  ) : (
                    <>
                      {t('form.submit')}
                      <i
                        className="bi bi-send"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>

                {submitStatus && (
                  <div
                    className={`lart-contact-feedback ${
                      submitStatus.type === 'success'
                        ? 'is-success'
                        : 'is-error'
                    }`}
                    role={
                      submitStatus.type === 'error'
                        ? 'alert'
                        : 'status'
                    }
                  >
                    <i
                      className={`bi ${
                        submitStatus.type === 'success'
                          ? 'bi-check-circle-fill'
                          : 'bi-exclamation-circle-fill'
                      }`}
                      aria-hidden="true"
                    />

                    <span>{submitStatus.message}</span>
                  </div>
                )}
              </form>
            </div>
          </div>

          <div className="lart-contact-bottom">
            <span className="lart-contact-bottom-icon">
              <i
                className="bi bi-heart"
                aria-hidden="true"
              />
            </span>

            <div>
              <h2>{t('specialRequest.title')}</h2>
              <p>{t('specialRequest.description')}</p>
            </div>

            <Link
              to="/collection"
              className="lart-contact-bottom-link"
            >
              {t('specialRequest.collectionButton')}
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

export default ContactPage;