'use client';

import { useRouter } from 'next/navigation';
import { useState, type SyntheticEvent } from 'react';
import { apiFetch, errorMessage } from '../../lib/api-client';

export type Role = 'citizen' | 'admin';

type SignupFields = Record<'firstName' | 'lastName' | 'email' | 'password' | 'stateRegion' | 'ward', string>;

/** Value and change handler that bind one input to a signup field. */
export interface FieldBinding {
  readonly value: string;
  readonly onChange: (event: { target: { value: string } }) => void;
}

/** State and submit logic of the signup form: fields, role, completion percent, errors. */
export function useSignupForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>('citizen');
  const [form, setForm] = useState<SignupFields>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    stateRegion: '',
    ward: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const field = (key: keyof SignupFields): FieldBinding => ({
    value: form[key],
    onChange: (event) => {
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

  const percent = (filled / Object.keys(form).length) * 100;
  return { role, setRole, stateChosen: form.stateRegion !== '', field, percent, loading, error, submit };
}
