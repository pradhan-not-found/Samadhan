'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { AvatarCircle } from '../brand/Avatar';
import { LogoMark } from '../brand/Logo';
import { apiFetch } from '../lib/api-client';
import { useClientValue } from '../lib/use-client-value';
import type { SessionUser } from '../lib/types';
import { AutoRoutingView } from './AutoRoutingView';
import styles from './DashboardApp.module.css';
import { IncomingIssuesView } from './IncomingIssuesView';
import { IssueCategorizationView } from './IssueCategorizationView';
import { AnalyticsView } from './AnalyticsView';
import { ImpactScoreView } from './ImpactScoreView';
import { LeaderboardView } from './LeaderboardView';
import { MyReportsView } from './MyReportsView';
import { ImageAnalysisView } from './ImageAnalysisView';
import { NAV_GLYPHS } from '../brand/nav-glyphs';
import { DashboardContext } from './shared';
import { ProfileView } from './ProfileView';
import { TrackReportView } from './TrackReportView';

const svg = (children: ReactNode, size = 22) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly icon: ReactNode;
}

const CITIZEN_NAV: readonly NavItem[] = [
  {
    id: 'my-reports',
    label: 'My Reports',
    icon: svg(NAV_GLYPHS.myReports),
  },
  {
    id: 'track-report',
    label: 'Track Report',
    icon: svg(NAV_GLYPHS.trackReport),
  },
  {
    id: 'impact-score',
    label: 'Impact Score',
    icon: svg(NAV_GLYPHS.impactScore),
  },
  {
    id: 'leaderboard',
    label: 'Leaderboard',
    icon: svg(NAV_GLYPHS.leaderboard, 24),
  },
  {
    id: 'profile',
    label: 'My Profile',
    icon: svg(NAV_GLYPHS.profile, 24),
  },
];

const ADMIN_TRIAGE_NAV: readonly NavItem[] = [
  {
    id: 'analytics',
    label: 'Platform Analytics',
    icon: svg(
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="9" y1="21" x2="9" y2="9" />
      </>,
      24,
    ),
  },
  {
    id: 'incoming-issues',
    label: 'Incoming Issues',
    icon: svg(
      <>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </>,
      24,
    ),
  },
];

const ADMIN_AI_NAV: readonly NavItem[] = [
  { id: 'issue-categorization', label: 'Issue Categorization', icon: svg(<path d="M2 12h4l2-9 4 18 2-9h4" />, 24) },
  {
    id: 'auto-routing',
    label: 'Auto-Routing',
    icon: svg(
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </>,
      24,
    ),
  },
  {
    id: 'image-analysis',
    label: 'Image Analysis',
    icon: svg(
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </>,
      24,
    ),
  },
  { id: 'track-report', label: 'Track Report', icon: CITIZEN_NAV[1]?.icon },
  { id: 'profile', label: 'My Profile', icon: CITIZEN_NAV[4]?.icon },
];

const GROUP_CHEVRON = svg(<polyline points="18 15 12 9 6 15" />, 12);

function allowedTabs(role: SessionUser['role']): readonly string[] {
  return (role === 'admin' ? [...ADMIN_TRIAGE_NAV, ...ADMIN_AI_NAV] : CITIZEN_NAV).map((item) => item.id);
}

function formatToday(): string {
  return new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** The original Samadhan dashboard: role-aware sidebar, header and views, all backed by the API. */
export function DashboardApp({
  initialUser,
  requestedTab,
}: {
  readonly initialUser: SessionUser;
  readonly requestedTab: string | null;
}) {
  const router = useRouter();
  const [user, setUser] = useState(initialUser);
  const [tab, setTab] = useState(() => {
    const defaultTab = initialUser.role === 'admin' ? 'analytics' : 'my-reports';
    // The Gemini key and usage now live on the profile page.
    const wanted = requestedTab === 'ai-settings' ? 'profile' : requestedTab;
    return wanted !== null && allowedTabs(initialUser.role).includes(wanted) ? wanted : defaultTab;
  });
  const [focusTicket, setFocusTicket] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const today = useClientValue(formatToday, '');

  const navigate = useCallback((id: string) => {
    setTab(id);
    setMobileOpen(false);
    window.history.replaceState(null, '', `/dashboard?tab=${id}`);
  }, []);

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

  const link = (item: NavItem) => (
    <button
      key={item.id}
      type="button"
      className={`sidebar-link smd-plain-btn ${tab === item.id ? 'active' : ''}`}
      aria-current={tab === item.id ? 'page' : undefined}
      onClick={() => {
        navigate(item.id);
      }}
    >
      {item.icon}
      {item.label}
    </button>
  );

  const group = (title: string, items: readonly NavItem[]) => (
    <div className="sidebar-nav-group" role="group" aria-label={title}>
      <div className="sidebar-nav-title">
        {title}
        {GROUP_CHEVRON}
      </div>
      {items.map(link)}
    </div>
  );

  const contextValue = useMemo(() => ({ user, setUser, refreshSession }), [user, refreshSession]);
  const isAdmin = user.role === 'admin';

  return (
    <DashboardContext.Provider value={contextValue}>
      <div className="dashboard-layout">
        <div className={`mobile-header ${styles.mobileHeader}`}>
          <div className={styles.mobileBrand}>
            <LogoMark size={28} />
            Samadhan
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(true);
            }}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            aria-controls="dashboard-sidebar"
            className={styles.menuButton}
          >
            {svg(
              <>
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>,
              24,
            )}
          </button>
        </div>
        <div
          className={`sidebar-overlay ${mobileOpen ? 'active' : ''}`}
          aria-hidden="true"
          onClick={() => {
            setMobileOpen(false);
          }}
        />

        <aside id="dashboard-sidebar" className={`dashboard-sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
          <div className="sidebar-header">
            <div className={styles.brand}>
              <LogoMark size={32} />
              Samadhan
            </div>
          </div>
          <nav aria-label="Dashboard">
            {isAdmin ? (
              <>
                {group('Triage & Analytics', ADMIN_TRIAGE_NAV)}
                {group('AI Platform', ADMIN_AI_NAV)}
              </>
            ) : (
              group('Citizen Tools', CITIZEN_NAV)
            )}
          </nav>
          <div className="sidebar-bottom">
            <div className={styles.userRow}>
              <button
                type="button"
                className={`smd-plain-btn ${styles.profileButton}`}
                onClick={() => {
                  navigate('profile');
                }}
              >
                <AvatarCircle seed={user.name || user.email} size={32} />
                <span className={styles.userText}>
                  <span className={styles.userName}>{user.name}</span>
                  <span className={styles.userRole}>{isAdmin ? 'Administrator' : 'Citizen'}</span>
                </span>
                <span className="sr-only">, open my profile</span>
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                title="Sign Out"
                aria-label="Sign out"
                className={styles.logoutButton}
              >
                {svg(
                  <>
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </>,
                  18,
                )}
              </button>
            </div>
          </div>
        </aside>

        <main id="main-content" className="dashboard-main">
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
                {svg(
                  <>
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </>,
                  14,
                )}
                {user.impactScore} Impact Points
              </div>
            )}
          </header>

          {tab === 'my-reports' && <MyReportsView />}
          {tab === 'track-report' && <TrackReportView />}
          {tab === 'impact-score' && <ImpactScoreView />}
          {tab === 'leaderboard' && <LeaderboardView />}
          {tab === 'profile' && <ProfileView />}
          {tab === 'analytics' && <AnalyticsView />}
          {tab === 'incoming-issues' && (
            <IncomingIssuesView
              onOpen={(ticketId) => {
                setFocusTicket(ticketId);
                navigate('issue-categorization');
              }}
            />
          )}
          {tab === 'issue-categorization' && <IssueCategorizationView focusTicket={focusTicket} />}
          {tab === 'auto-routing' && <AutoRoutingView />}
          {tab === 'image-analysis' && <ImageAnalysisView />}
        </main>
      </div>
    </DashboardContext.Provider>
  );
}
