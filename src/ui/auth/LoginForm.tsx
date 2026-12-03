'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type SyntheticEvent } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { AuthVisual, FormAlert, VISUAL_BODY, VISUAL_HEADING } from './AuthVisual';

export function EyeIcon({ open }: { readonly open: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {open ? (
        <>
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
          <line x1="1" y1="1" x2="23" y2="23" />
        </>
      ) : (
        <>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

/** Original Samadhan sign-in screen, backed by Supabase Auth through `/api/auth/login`. */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
              <div className="auth-input-group">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="auth-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                  }}
                  maxLength={72}
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => {
                    setShowPassword((shown) => !shown);
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
            </div>
            <div className="auth-forgot-wrapper">
              <Link href="/contact" className="auth-forgot">
                Forgot password?
              </Link>
            </div>
            <button type="submit" className="auth-submit-btn" disabled={loading} style={{ opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="auth-footer-link">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="auth-toggle-link" style={{ textDecoration: 'none' }}>
              Create one
            </Link>
          </div>
          <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#6b7280', marginTop: '1rem' }}>
            By continuing you agree to our{' '}
            <Link href="/terms" style={{ color: '#111827', textDecoration: 'underline' }}>
              terms of service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" style={{ color: '#111827', textDecoration: 'underline' }}>
              privacy policy
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
