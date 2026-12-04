'use client';

import { useState } from 'react';
import { useClientValue } from '../lib/use-client-value';
import { LogoMark } from '../brand/Logo';
import styles from './CookieBanner.module.css';

const CONSENT_KEY = 'cookie_consent';

/** The only cookie is the HttpOnly session cookie; this records that the notice was read. */
function readConsentPending(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_KEY) === null;
  } catch {
    return false;
  }
}

export function CookieBanner() {
  const [dismissed, setDismissed] = useState(false);
  const pending = useClientValue(readConsentPending, false);

  if (dismissed || !pending) {
    return null;
  }

  const accept = () => {
    try {
      window.localStorage.setItem(CONSENT_KEY, 'true');
    } finally {
      setDismissed(true);
    }
  };

  return (
    <div className="cookie-banner-wrapper animate-fade-in-up" role="region" aria-label="Cookie notice">
      <div className="cookie-banner">
        <div className="cookie-dot-matrix" aria-hidden="true" />
        <div className="cookie-content">
          <p>
            We use cookies to keep you signed in. By continuing to use SAMADHAN, you agree to our{' '}
            <a href="/privacy">Privacy Policy</a> and <a href="/terms">Terms of Service</a>.
          </p>
        </div>
        <div className="cookie-footer">
          <span className="cookie-brand">
            <LogoMark size={20} className={styles.mark} />
            Samadhan
          </span>
          <button type="button" className="cookie-btn-primary" onClick={accept}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
