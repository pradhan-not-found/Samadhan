'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { apiFetch } from '../lib/api-client';
import type { SessionUser } from '../lib/types';
import type { DashboardContextValue } from './shared';

/** The signed-in user, the dashboard context built around it, and sign-out. */
export function useSession(initialUser: SessionUser) {
  const router = useRouter();
  const [user, setUser] = useState(initialUser);

  const refreshSession = useCallback(async () => {
    const { user: fresh } = await apiFetch<{ user: SessionUser | null }>('/api/auth/session');
    if (fresh) {
      setUser(fresh);
    }
  }, []);

  const logout = async () => {
    try {
      await apiFetch('/api/auth/logout', 'POST');
    } finally {
      router.replace('/');
      router.refresh();
    }
  };

  const contextValue: DashboardContextValue = useMemo(
    () => ({ user, setUser, refreshSession }),
    [user, refreshSession],
  );

  return { user, contextValue, logout };
}
