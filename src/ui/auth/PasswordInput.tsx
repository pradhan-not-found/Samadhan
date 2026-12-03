'use client';

import { useState, type ChangeEvent, type CSSProperties } from 'react';

function EyeIcon({ open }: { readonly open: boolean }) {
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

interface PasswordInputProps {
  readonly id: string;
  readonly value: string;
  readonly onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly autoComplete: 'current-password' | 'new-password';
  readonly placeholder: string;
  readonly inputClassName: string;
  readonly groupClassName: string;
  readonly groupStyle?: CSSProperties;
  readonly minLength?: number;
  readonly describedBy?: string;
}

/** Password field with an accessible show / hide toggle, shared by sign-in and sign-up. */
export function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
  placeholder,
  inputClassName,
  groupClassName,
  groupStyle,
  minLength,
  describedBy,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={groupClassName} style={groupStyle}>
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        className={inputClassName}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        minLength={minLength}
        maxLength={72}
        aria-describedby={describedBy}
        required
      />
      <button
        type="button"
        className="auth-password-toggle"
        onClick={() => {
          setVisible((shown) => !shown);
        }}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
      >
        <EyeIcon open={visible} />
      </button>
    </div>
  );
}
