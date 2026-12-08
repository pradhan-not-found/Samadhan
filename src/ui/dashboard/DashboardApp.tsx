'use client';

import { useState } from 'react';
import { AvatarCircle } from '../brand/Avatar';
import { useClientValue } from '../lib/use-client-value';
import type { SessionUser } from '../lib/types';
import styles from './DashboardApp.module.css';
import { CREDITS_ICON } from './dashboard-nav';
import { DashboardSidebar, MobileHeader } from './DashboardSidebar';
import { DashboardView } from './dashboard-views';
import { DashboardContext } from './shared';
import { useDashboardTab } from './use-dashboard-tab';
import { useSession } from './use-session';

function formatToday(): string {
  return new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

function DashboardHeader({ user }: { readonly user: SessionUser }) {
  const today = useClientValue(formatToday, '');
  const isAdmin = user.role === 'admin';
  return (
    <header className="dashboard-header">
      <div className={styles.welcomeRow}>
        <AvatarCircle seed={user.name || user.email} size={40} />
        <div>
          <h1 className={`dashboard-welcome ${styles.welcome}`}>
            Welcome back, {isAdmin ? user.name || 'Administrator' : user.name.split(' ')[0]}
          </h1>
          <div className={styles.today}>{today}</div>
        </div>
      </div>
      {!isAdmin && (
        <div className="credits-pill" aria-label={`${String(user.impactScore)} impact points`}>
          {CREDITS_ICON}
          {user.impactScore} Impact Points
        </div>
      )}
    </header>
  );
}

/** The original Samadhan dashboard: role-aware sidebar, header and views, all backed by the API. */
export function DashboardApp({
  initialUser,
  requestedTab,
}: {
  readonly initialUser: SessionUser;
  readonly requestedTab: string | null;
}) {
  const { user, contextValue, logout } = useSession(initialUser);
  const { tab, navigate, mobileOpen, setMobileOpen } = useDashboardTab(initialUser.role, requestedTab);
  const [focusTicket, setFocusTicket] = useState<string | null>(null);

  const openTicket = (ticketId: string) => {
    setFocusTicket(ticketId);
    navigate('issue-categorization');
  };

  return (
    <DashboardContext.Provider value={contextValue}>
      <div className="dashboard-layout">
        <MobileHeader mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

        <DashboardSidebar user={user} tab={tab} navigate={navigate} mobileOpen={mobileOpen} logout={logout} />

        {/* The main pane scrolls on its own, so it must be reachable by keyboard (WCAG 2.1.1). */}
        <main id="main-content" className="dashboard-main" tabIndex={0}>
          <DashboardHeader user={user} />

          <DashboardView tab={tab} focusTicket={focusTicket} openTicket={openTicket} />
        </main>
      </div>
    </DashboardContext.Provider>
  );
}
