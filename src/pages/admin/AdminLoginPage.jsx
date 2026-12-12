import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';

import {
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

import { useAuth } from '../../auth/AuthProvider';
import { auth } from '../../firebase/firebase';

import '../../styles/Admin.css';

function AdminLoginPage() {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();

  const {
    isAdmin,
    loading,
    refreshSession,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    setError('');
    setNotice('');
    setIsSubmitting(true);

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const allowed = await refreshSession();

      if (!credential.user.emailVerified) {
        await sendEmailVerification(credential.user);
        await signOut(auth);

        setNotice(t('login.verifyEmail'));
        return;
      }

      if (!allowed) {
        await signOut(auth);
        setError(t('login.accessDenied'));
        return;
      }

      navigate('/admin', {
        replace: true,
      });
    } catch {
      if (auth.currentUser && !isAdmin) {
        try {
          await signOut(auth);
        } catch {
          //
        }
      }

      setError(t('login.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    const address = email.trim();

    setError('');
    setNotice('');

    if (!address) {
      setError(t('login.resetEmailRequired'));
      return;
    }

    setIsSubmitting(true);

    try {
      await sendPasswordResetEmail(auth, address);

      setNotice(t('login.resetSuccess'));
    } catch {
      setError(t('login.resetError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main
        className="lart-admin-loading"
        role="status"
      >
        {t('loading')}
      </main>
    );
  }

  if (isAdmin) {
    return (
      <Navigate
        to="/admin"
        replace
      />
    );
  }

  return (
    <main className="lart-admin-page">
      <div className="lart-admin-login">
        <span className="lart-admin-brand">
          {t('common:brand.fullName')}
        </span>

        <h1>{t('login.title')}</h1>

        <p>{t('login.description')}</p>

        <form onSubmit={handleSubmit}>
          <div className="lart-admin-field">
            <label htmlFor="admin-email">
              {t('login.email')}
            </label>

            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError('');
                setNotice('');
              }}
              disabled={isSubmitting}
              maxLength={254}
              required
            />
          </div>

          <div className="lart-admin-field">
            <label htmlFor="admin-password">
              {t('login.password')}
            </label>

            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError('');
              }}
              disabled={isSubmitting}
              required
            />
          </div>

          {error && (
            <p
              className="lart-admin-error"
              role="alert"
            >
              {error}
            </p>
          )}

          {notice && (
            <p
              className="lart-admin-notice"
              role="status"
            >
              {notice}
            </p>
          )}

          <button
            type="submit"
            className="lart-admin-button"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? t('login.submitting')
              : t('login.submit')}
          </button>

          <button
            type="button"
            className="lart-admin-forgot"
            onClick={handlePasswordReset}
            disabled={isSubmitting}
          >
            {t('login.forgotPassword')}
          </button>
        </form>
      </div>
    </main>
  );
}

export default AdminLoginPage;