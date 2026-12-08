'use client';

import { useCallback, useState } from 'react';
import type { SessionUser } from '../lib/types';
import { allowedTabs } from './dashboard-nav';

function initialTab(role: SessionUser['role'], requestedTab: string | null): string {
  const defaultTab = role === 'admin' ? 'analytics' : 'my-reports';
  // The Gemini key and usage now live on the profile page.
  const wanted = requestedTab === 'ai-settings' ? 'profile' : requestedTab;
  return wanted !== null && allowedTabs(role).includes(wanted) ? wanted : defaultTab;
}

/** The open dashboard tab, kept in the URL, plus the mobile sidebar's open state. */
export function useDashboardTab(role: SessionUser['role'], requestedTab: string | null) {
  const [tab, setTab] = useState(() => initialTab(role, requestedTab));
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = useCallback((id: string) => {
    setTab(id);
    setMobileOpen(false);
    window.history.replaceState(null, '', `/dashboard?tab=${id}`);
  }, []);

  return { tab, navigate, mobileOpen, setMobileOpen };
}
