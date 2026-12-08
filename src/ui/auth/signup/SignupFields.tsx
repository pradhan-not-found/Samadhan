'use client';

import { PasswordInput } from '../PasswordInput';
import styles from '../SignupForm.module.css';
import { type FieldBinding } from './use-signup-form';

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

/** Red asterisk after a required field's label. */
export const REQUIRED = (
  <span className={styles.required} aria-hidden="true">
    *
  </span>
);

interface TextFieldProps {
  readonly id: string;
  readonly label: string;
  readonly type: 'text' | 'email';
  readonly autoComplete?: string;
  readonly placeholder: string;
  readonly maxLength: number;
  readonly binding: FieldBinding;
}

/** Labelled, required single-line input of the signup grid. */
export function TextField({ id, label, type, autoComplete, placeholder, maxLength, binding }: TextFieldProps) {
  return (
    <div className="ca-field">
      <label htmlFor={id}>
        {`${label} `}
        {REQUIRED}
      </label>
      <div className="ca-input-group">
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          className="ca-input"
          placeholder={placeholder}
          maxLength={maxLength}
          required
          {...binding}
        />
      </div>
    </div>
  );
}

/** Password input with show/hide toggle and a screen-reader hint about the rules. */
export function PasswordField({ binding }: { readonly binding: FieldBinding }) {
  return (
    <div className="ca-field">
      <label htmlFor="su-password">Password {REQUIRED}</label>
      <PasswordInput
        id="su-password"
        autoComplete="new-password"
        inputClassName="ca-input"
        groupClassName={`ca-input-group ${styles.passwordGroup}`}
        placeholder="8+ characters, letters and numbers"
        minLength={8}
        describedBy="su-password-hint"
        {...binding}
      />
      <span id="su-password-hint" className="sr-only">
        At least 8 characters, including a letter and a number.
      </span>
    </div>
  );
}

interface LocationFieldsProps {
  readonly state: FieldBinding;
  readonly ward: FieldBinding;
  readonly stateChosen: boolean;
}

/** State / Region select and Ward / Sector input. */
export function LocationFields({ state, ward, stateChosen }: LocationFieldsProps) {
  return (
    <>
      <div className="ca-field">
        <label htmlFor="su-state">State / Region {REQUIRED}</label>
        <div className="ca-input-group">
          <select
            id="su-state"
            className={`ca-input ${styles.stateSelect}${stateChosen ? ` ${styles.stateChosen}` : ''}`}
            required
            {...state}
          >
            <option value="" disabled>
              Select State
            </option>
            {STATES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <TextField
        id="su-ward"
        label="Ward / Sector"
        type="text"
        placeholder="e.g. Sector 4"
        maxLength={60}
        binding={ward}
      />
    </>
  );
}
