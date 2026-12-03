'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { AvatarCircle } from '../brand/Avatar';
import { LogoMark } from '../brand/Logo';
import { apiFetch } from '../lib/api-client';
import { useClientValue } from '../lib/use-client-value';
import type { SessionUser } from '../lib/types';
import { AutoRoutingView, IncomingIssuesView, IssueCategorizationView } from './AdminViews';
import { AiSettingsView } from './AiSettingsView';
import { AnalyticsView } from './AnalyticsView';
import { ImpactScoreView, LeaderboardView, MyReportsView } from './CitizenViews';
import { ImageAnalysisView } from './ImageAnalysisView';
import { DashboardContext } from './shared';
import { ProfileView, TrackReportView } from './TrackAndProfile';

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
    icon: svg(
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </>,
    ),
  },
  {
    id: 'track-report',
    label: 'Track Report',
    icon: svg(
      <>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="2" />
        <line x1="12" y1="2" x2="12" y2="4" />
        <line x1="12" y1="20" x2="12" y2="22" />
        <line x1="20" y1="12" x2="22" y2="12" />
        <line x1="2" y1="12" x2="4" y2="12" />
      </>,
    ),
  },
  {
    id: 'impact-score',
    label: 'Impact Score',
    icon: svg(
      <>
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </>,
    ),
  },
  {
    id: 'leaderboard',
    label: 'Leaderboard',
    icon: svg(
      <>
        <circle cx="12" cy="8" r="7" />
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
      </>,
      24,
    ),
  },
  {
    id: 'profile',
    label: 'My Profile',
    icon: svg(
      <>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </>,
      24,
    ),
  },
  {
    id: 'ai-settings',
    label: 'Gemini & Usage',
    icon: svg(
      <>
        <circle cx="7.5" cy="15.5" r="5.5" />
        <path d="m21 2-9.6 9.6" />
        <path d="m15.5 7.5 3 3L22 7l-3-3" />
      </>,
      24,
    ),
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
  { id: 'ai-settings', label: 'Gemini & Usage', icon: CITIZEN_NAV[5]?.icon },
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
    return requestedTab !== null && allowedTabs(initialUser.role).includes(requestedTab) ? requestedTab : defaultTab;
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
        <div className="mobile-header" style={{ display: 'none' }}>
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              fontWeight: 700,
              fontSize: '1.25rem',
              color: 'var(--text-main)',
              textDecoration: 'none',
            }}
          >
            <LogoMark size={28} />
            Samadhan
          </Link>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(true);
            }}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            aria-controls="dashboard-sidebar"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-main)',
              cursor: 'pointer',
              display: 'flex',
            }}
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
            <Link
              href="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                textDecoration: 'none',
                color: 'var(--text-main)',
              }}
            >
              <LogoMark size={32} />
              Samadhan
            </Link>
          </div>
          <nav aria-label="Dashboard">
            <div className="sidebar-nav-group">
              <Link href="/" className="sidebar-link">
                {svg(
                  <>
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </>,
                  24,
                )}
                Home
              </Link>
            </div>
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
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '1.5rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-light)',
              }}
            >
              <button
                type="button"
                className="smd-plain-btn"
                style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                onClick={() => {
                  navigate('profile');
                }}
                aria-label="Open my profile"
              >
                <AvatarCircle seed={user.name || user.email} size={32} />
                <span style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }}>{user.name}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {isAdmin ? 'Administrator' : 'Citizen'}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                title="Sign Out"
                aria-label="Sign out"
                style={{
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  background: 'none',
                  border: 'none',
                }}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <AvatarCircle seed={user.name || user.email} size={40} />
              <div>
                <h1 className="dashboard-welcome" style={{ margin: 0 }}>
                  Welcome back, {isAdmin ? user.name || 'Administrator' : user.name.split(' ')[0]}
                </h1>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{today}</div>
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
          {tab === 'ai-settings' && <AiSettingsView />}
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
