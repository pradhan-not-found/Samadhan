'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type SyntheticEvent } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { AuthVisual, FormAlert, VISUAL_BODY, VISUAL_HEADING } from './AuthVisual';
import { PasswordInput } from './PasswordInput';
import { cx } from '../lib/cx';
import styles from './auth.module.css';

/** Original Samadhan sign-in screen, backed by Supabase Auth through `/api/auth/login`. */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiFetch('/api/auth/login', 'POST', { email, password });
      router.push('/dashboard');
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-layout">
      <AuthVisual heading={VISUAL_HEADING} body={VISUAL_BODY} />
      <main id="main-content" className="auth-split-form-container">
        <div className="auth-card">
          <h1 className="auth-title">Sign in to Samadhan</h1>
          <p className="auth-subtitle">Welcome back! Please enter your details.</p>
          {error && <FormAlert tone="error">{error}</FormAlert>}

          <form className="auth-form" onSubmit={(event) => void submit(event)}>
            <div className="auth-field">
              <label htmlFor="login-email">Email</label>
              <div className="auth-input-group">
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  className="auth-input"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                  }}
                  maxLength={254}
                  required
                />
              </div>
            </div>
            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <PasswordInput
                id="login-password"
                autoComplete="current-password"
                inputClassName="auth-input"
                groupClassName="auth-input-group"
                placeholder="••••••••"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
              />
            </div>
            <div className="auth-forgot-wrapper">
              <Link href="/contact" className="auth-forgot">
                Forgot password?
              </Link>
            </div>
            <button type="submit" className={cx('auth-submit-btn', styles.submit)} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="auth-footer-link">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className={cx('auth-toggle-link', styles.plainLink)}>
              Create one
            </Link>
          </div>
          <div className={styles.legal}>
            By continuing you agree to our{' '}
            <Link href="/terms" className={styles.legalLink}>
              terms of service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className={styles.legalLink}>
              privacy policy
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
