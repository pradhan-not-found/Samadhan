'use client';

import Link from 'next/link';
import { AuthVisual, FormAlert, VISUAL_BODY, VISUAL_HEADING } from './AuthVisual';
import { ProgressRing } from './signup/ProgressRing';
import { RolePicker } from './signup/RolePicker';
import { LocationFields, PasswordField, TextField } from './signup/SignupFields';
import { useSignupForm } from './signup/use-signup-form';
import styles from './SignupForm.module.css';

/** Original Samadhan "Let's start with you" screen, backed by Supabase Auth through `/api/auth/signup`. */
export function SignupForm() {
  const { role, setRole, stateChosen, field, percent, loading, error, submit } = useSignupForm();

  return (
    <div className="ca-split-layout">
      <AuthVisual prefix="ca" heading={VISUAL_HEADING} body={VISUAL_BODY} />
      <main id="main-content" className={`ca-split-form-container ${styles.formContainer}`}>
        <ProgressRing percent={percent} />
        <div className="ca-card">
          <h1 className="ca-title">Let&apos;s start with you</h1>
          {error && <FormAlert tone="error">{error}</FormAlert>}
          <form className="ca-form-grid" onSubmit={(event) => void submit(event)}>
            <TextField
              id="su-first"
              label="First Name"
              type="text"
              autoComplete="given-name"
              placeholder="e.g. Arjun"
              maxLength={40}
              binding={field('firstName')}
            />
            <TextField
              id="su-last"
              label="Last Name"
              type="text"
              autoComplete="family-name"
              placeholder="e.g. Sharma"
              maxLength={40}
              binding={field('lastName')}
            />
            <TextField
              id="su-email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="arjun@example.com"
              maxLength={254}
              binding={field('email')}
            />
            <PasswordField binding={field('password')} />
            <LocationFields state={field('stateRegion')} ward={field('ward')} stateChosen={stateChosen} />
            <RolePicker role={role} onChange={setRole} />
            <div className={`ca-full-width ${styles.submitRow}`}>
              <button type="submit" className={`ca-submit-btn ${styles.submitButton}`} disabled={loading}>
                {loading ? 'Creating account…' : 'Continue >'}
              </button>
            </div>
          </form>
          <div className={styles.footer}>
            Already have an account?{' '}
            <Link href="/login" className={styles.signInLink}>
              Sign in
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
