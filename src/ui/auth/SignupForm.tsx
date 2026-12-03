'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type SyntheticEvent } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { AuthVisual, FormAlert, VISUAL_BODY, VISUAL_HEADING } from './AuthVisual';
import { EyeIcon } from './LoginForm';

type Role = 'citizen' | 'admin';

const STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Delhi',
  'Gujarat',
  'Haryana',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
];
const RADIUS = 16;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const REQUIRED = (
  <span style={{ color: '#ef4444' }} aria-hidden="true">
    *
  </span>
);

function roleButtonStyle(active: boolean) {
  return {
    flex: 1,
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    fontSize: '0.9rem',
    borderRadius: '8px',
    border: 'none',
    background: active ? '#ffffff' : 'transparent',
    color: active ? '#111' : '#6b7280',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
  } as const;
}

function ProgressRing({ percent }: { readonly percent: number }) {
  return (
    <div
      className="ca-progress-container"
      role="progressbar"
      aria-label="Form completion"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r={RADIUS} fill="transparent" stroke="#e5e7eb" strokeWidth="3" />
        <circle
          className="ca-progress-ring-circle"
          cx="20"
          cy="20"
          r={RADIUS}
          fill="transparent"
          stroke="#111827"
          strokeWidth="3"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE - (percent / 100) * CIRCUMFERENCE}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/** Original Samadhan "Let's start with you" screen, backed by Supabase Auth through `/api/auth/signup`. */
export function SignupForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>('citizen');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', stateRegion: '', ward: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (event: { target: { value: string } }) => {
      setForm((current) => ({ ...current, [key]: event.target.value }));
    },
  });
  const filled = Object.values(form).filter((value) => value.trim().length > 0).length;

  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { firstName, lastName, ...rest } = form;
      await apiFetch('/api/auth/signup', 'POST', { ...rest, name: `${firstName} ${lastName}`.trim(), role });
      router.push('/dashboard');
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
      setLoading(false);
    }
  };

  return (
    <div className="ca-split-layout">
      <AuthVisual prefix="ca" heading={VISUAL_HEADING} body={VISUAL_BODY} />
      <main id="main-content" className="ca-split-form-container" style={{ position: 'relative' }}>
        <ProgressRing percent={(filled / Object.keys(form).length) * 100} />
        <div className="ca-card">
          <h1 className="ca-title">Let&apos;s start with you</h1>
          {error && <FormAlert tone="error">{error}</FormAlert>}
          <form className="ca-form-grid" onSubmit={(event) => void submit(event)}>
            <div className="ca-field">
              <label htmlFor="su-first">First Name {REQUIRED}</label>
              <div className="ca-input-group">
                <input
                  id="su-first"
                  type="text"
                  autoComplete="given-name"
                  className="ca-input"
                  placeholder="e.g. Arjun"
                  maxLength={40}
                  required
                  {...field('firstName')}
                />
              </div>
            </div>
            <div className="ca-field">
              <label htmlFor="su-last">Last Name {REQUIRED}</label>
              <div className="ca-input-group">
                <input
                  id="su-last"
                  type="text"
                  autoComplete="family-name"
                  className="ca-input"
                  placeholder="e.g. Sharma"
                  maxLength={40}
                  required
                  {...field('lastName')}
                />
              </div>
            </div>
            <div className="ca-field">
              <label htmlFor="su-email">Email {REQUIRED}</label>
              <div className="ca-input-group">
                <input
                  id="su-email"
                  type="email"
                  autoComplete="email"
                  className="ca-input"
                  placeholder="arjun@example.com"
                  maxLength={254}
                  required
                  {...field('email')}
                />
              </div>
            </div>
            <div className="ca-field">
              <label htmlFor="su-password">Password {REQUIRED}</label>
              <div className="ca-input-group" style={{ position: 'relative' }}>
                <input
                  id="su-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="ca-input"
                  placeholder="8+ characters, letters and numbers"
                  minLength={8}
                  maxLength={72}
                  aria-describedby="su-password-hint"
                  required
                  {...field('password')}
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
              <span id="su-password-hint" className="sr-only">
                At least 8 characters, including a letter and a number.
              </span>
            </div>
            <div className="ca-field">
              <label htmlFor="su-state">State / Region {REQUIRED}</label>
              <div className="ca-input-group">
                <select
                  id="su-state"
                  className="ca-input"
                  style={{ color: form.stateRegion ? '#111827' : '#9ca3af', cursor: 'pointer', appearance: 'none' }}
                  required
                  {...field('stateRegion')}
                >
                  <option value="" disabled>
                    Select State
                  </option>
                  {STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="ca-field">
              <label htmlFor="su-ward">Ward / Sector {REQUIRED}</label>
              <div className="ca-input-group">
                <input
                  id="su-ward"
                  type="text"
                  className="ca-input"
                  placeholder="e.g. Sector 4"
                  maxLength={60}
                  required
                  {...field('ward')}
                />
              </div>
            </div>
            <div className="ca-field ca-full-width">
              <span id="su-role-label" style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151' }}>
                Role / Title {REQUIRED}
              </span>
              <div
                role="radiogroup"
                aria-labelledby="su-role-label"
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  background: '#f3f4f6',
                  padding: '0.375rem',
                  borderRadius: '12px',
                  height: '56px',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === 'citizen'}
                  style={roleButtonStyle(role === 'citizen')}
                  onClick={() => {
                    setRole('citizen');
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <polyline points="16 11 18 13 22 9" />
                  </svg>
                  Citizen
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === 'admin'}
                  style={roleButtonStyle(role === 'admin')}
                  onClick={() => {
                    setRole('admin');
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 21h18" />
                    <path d="M9 8h1M9 12h1M9 16h1M14 8h1M14 12h1M14 16h1" />
                    <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
                  </svg>
                  Department Admin
                </button>
              </div>
              {role === 'admin' && (
                <p style={{ fontSize: '0.78rem', color: '#6b7280', margin: '0.5rem 0 0' }}>
                  Department Admin is available only for department emails approved by the Samadhan team.
                </p>
              )}
            </div>
            <div className="ca-full-width" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button
                type="submit"
                className="ca-submit-btn"
                disabled={loading}
                style={{
                  opacity: loading ? 0.7 : 1,
                  padding: '0.8rem 2rem',
                  margin: 0,
                  width: 'auto',
                  whiteSpace: 'nowrap',
                }}
              >
                {loading ? 'Creating account…' : 'Continue >'}
              </button>
            </div>
          </form>
          <div style={{ textAlign: 'center', fontSize: '0.85rem', color: '#6b7280', marginTop: '1rem' }}>
            Already have an account?{' '}
            <Link
              href="/login"
              style={{ color: '#111', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '2px' }}
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
