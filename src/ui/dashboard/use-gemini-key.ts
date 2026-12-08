'use client';

import { useState, type SyntheticEvent } from 'react';
import type { StoredKeyStatus } from '@/application/ports/ai-usage';
import { apiFetch, errorMessage } from '../lib/api-client';

/** Whether personal keys are enabled on the server, and the user's stored key. */
export interface KeyState {
  readonly enabled: boolean;
  readonly key: StoredKeyStatus | null;
}

type Notice = { tone: 'success' | 'error' | 'info'; text: string } | null;

/** The key card's form value, busy flag and notice, with the save and remove calls behind it. */
export function useGeminiKey(setKeyState: (keyState: KeyState) => void) {
  const [apiKey, setApiKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const run = async (request: () => Promise<KeyState>, onDone: () => void) => {
    setBusy(true);
    setNotice(null);
    try {
      setKeyState(await request());
      onDone();
    } catch (caught) {
      setNotice({ tone: 'error', text: errorMessage(caught) });
    } finally {
      setBusy(false);
    }
  };

  const save = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    await run(
      () => apiFetch<KeyState>('/api/ai-key', 'PUT', { apiKey }),
      () => {
        setApiKey('');
        setNotice({ tone: 'success', text: 'Key verified with Google and saved encrypted. Your reports now use it.' });
      },
    );
  };

  const remove = () =>
    run(
      () => apiFetch<KeyState>('/api/ai-key', 'DELETE'),
      () => {
        setNotice({ tone: 'info', text: 'Key removed. New reports use the built-in rules engine.' });
      },
    );

  return { apiKey, setApiKey, busy, notice, save, remove };
}
