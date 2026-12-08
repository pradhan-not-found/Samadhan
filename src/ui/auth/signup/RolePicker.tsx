'use client';

import styles from '../SignupForm.module.css';
import { REQUIRED } from './SignupFields';
import { type Role } from './use-signup-form';

/** Citizen / Department Admin radio group, with the approval note for admins. */
export function RolePicker({ role, onChange }: { readonly role: Role; readonly onChange: (role: Role) => void }) {
  return (
    <div className="ca-field ca-full-width">
      <span id="su-role-label" className={styles.roleLabel}>
        Role / Title {REQUIRED}
      </span>
      <div role="radiogroup" aria-labelledby="su-role-label" className={styles.roleGroup}>
        <button
          type="button"
          role="radio"
          aria-checked={role === 'citizen'}
          className={styles.roleButton}
          onClick={() => {
            onChange('citizen');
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
          className={styles.roleButton}
          onClick={() => {
            onChange('admin');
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
        <p className={styles.adminNote}>
          Department Admin is available only for department emails approved by the Samadhan team.
        </p>
      )}
    </div>
  );
}
