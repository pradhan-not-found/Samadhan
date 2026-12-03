'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from './api-client';
import type { SessionUser } from './types';

export type SessionState =
  { readonly status: 'loading'; readonly user: null } | { readonly status: 'ready'; readonly user: SessionUser | null };

/** Reads the HttpOnly session through the API; the browser never sees the token itself. */
export function useSession() {
  const [state, setState] = useState<SessionState>({ status: 'loading', user: null });

  const refresh = useCallback(async () => {
    try {
      const { user } = await apiFetch<{ user: SessionUser | null }>('/api/auth/session');
      setState({ status: 'ready', user });
    } catch {
      setState({ status: 'ready', user: null });
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<{ user: SessionUser | null }>('/api/auth/session')
      .then(({ user }) => {
        if (active) {
          setState({ status: 'ready', user });
        }
      })
      .catch(() => {
        if (active) {
          setState({ status: 'ready', user: null });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', 'POST');
    } finally {
      setState({ status: 'ready', user: null });
    }
  }, []);

  return {
    ...state,
    refresh,
    logout,
    setUser: (user: SessionUser) => {
      setState({ status: 'ready', user });
    },
  };
}
