'use client';

import { useState, type ReactNode } from 'react';
import { Avatar } from '../brand/Avatar';
import { LogoMark } from '../brand/Logo';
import { ReportArt, type ReportArtKind } from './ReportArt';

/**
 * Interactive preview of the citizen dashboard shown on the landing page (the original
 * `DashboardUI`), now fully coded: SVG logo, CSS avatars and vector report scenes.
 * It is a static, illustrative preview for the landing page; the real dashboard is at /dashboard
 * and is only reachable after email sign-in.
 */

export type PreviewTab = 'home' | 'my-reports' | 'track-report' | 'impact-score' | 'leaderboard' | 'my-profile';
type PreviewStatus = 'resolved' | 'in_progress' | 'pending';
type PreviewCategory = 'Electrical' | 'Infrastructure' | 'Sanitation';

interface PreviewReport {
  readonly id: string;
  readonly title: string;
  readonly category: PreviewCategory;
  readonly status: PreviewStatus;
  readonly date: string;
  readonly color: string;
  readonly bg: string;
  readonly art: ReportArtKind;
}

const USER = { name: 'Venkatesh D.', impactScore: 1250, rank: 42, email: 'venkatesh.d@example.in' };

const REPORTS: readonly PreviewReport[] = [
  {
    id: 'SMD-9021',
    title: 'Broken Streetlight on 4th Cross',
    category: 'Electrical',
    status: 'resolved',
    date: '2 days ago',
    color: '#f59e0b',
    bg: '#fef3c715',
    art: 'lamp',
  },
  {
    id: 'SMD-9088',
    title: 'Large pothole blocking traffic',
    category: 'Infrastructure',
    status: 'in_progress',
    date: '5 hours ago',
    color: '#6366f1',
    bg: '#6366f115',
    art: 'pothole',
  },
  {
    id: 'SMD-9102',
    title: 'Garbage pile uncollected for days',
    category: 'Sanitation',
    status: 'pending',
    date: 'Just now',
    color: '#10b981',
    bg: '#10b98115',
    art: 'garbage',
  },
];

const LEADERS = [
  { rank: 1, name: 'Aarav K.', score: 4500 },
  { rank: 2, name: 'Neha S.', score: 4120 },
  { rank: 3, name: 'Rahul M.', score: 3890 },
  { rank: 42, name: USER.name, score: USER.impactScore },
];

const STATUS: Readonly<Record<PreviewStatus, { color: string; label: string }>> = {
  resolved: { color: '#10b981', label: 'Resolved' },
  in_progress: { color: '#f59e0b', label: 'In Progress' },
  pending: { color: '#ef4444', label: 'Pending Review' },
};

function CategoryGlyph({
  category,
  color,
  size = 14,
}: {
  readonly category: PreviewCategory;
  readonly color: string;
  readonly size?: number;
}) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  if (category === 'Electrical') {
    return (
      <svg {...props}>
        <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.9 1.3 1.5 1.5 2.5" />
        <path d="M9 18h6" />
        <path d="M10 22h4" />
      </svg>
    );
  }
  if (category === 'Infrastructure') {
    return (
      <svg {...props}>
        <path d="m10.82 2.89 8.65 15.11a2 2 0 0 1-1.74 3H6.27a2 2 0 0 1-1.74-3l8.65-15.11a1.95 1.95 0 0 1 3.44 0Z" />
        <path d="M9 10h6" />
        <path d="M7 14h10" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}

function StatusPill({ status }: { readonly status: PreviewStatus }) {
  const tone = STATUS[status];
  return (
    <span
      style={{
        fontSize: '0.75rem',
        padding: '0.2rem 0.5rem',
        borderRadius: '20px',
        backgroundColor: `${tone.color}15`,
        color: tone.color,
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      {tone.label}
    </span>
  );
}

const SCROLL_STYLE = { padding: '2rem', overflowY: 'auto', flex: 1 } as const;
const CARD_STYLE = {
  backgroundColor: 'var(--glass-bg)',
  borderRadius: '16px',
  border: '1px solid var(--border-medium)',
} as const;
const H1_STYLE = { fontSize: '1.8rem', color: '#111', fontWeight: 600, margin: '0 0 1.5rem 0' } as const;

function StatTile({
  value,
  label,
  color,
  icon,
}: {
  readonly value: ReactNode;
  readonly label: string;
  readonly color: string;
  readonly icon: ReactNode;
}) {
  return (
    <div style={{ ...CARD_STYLE, padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          backgroundColor: `${color}15`,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '1.75rem', fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{label}</div>
      </div>
    </div>
  );
}

function HomeView({ onViewAll }: { readonly onViewAll: () => void }) {
  return (
    <div className="smd-preview-scroll" style={SCROLL_STYLE}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          gap: '1rem',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <h3
            style={{
              fontSize: 'clamp(1.2rem, 3vw, 1.8rem)',
              color: '#111',
              fontWeight: 600,
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            Welcome back, {USER.name.split(' ')[0]}!
          </h3>
          <p
            style={{
              color: 'var(--text-muted)',
              margin: '0.25rem 0 0 0',
              fontSize: 'clamp(0.85rem, 2vw, 1rem)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            Here&apos;s the impact you&apos;re making in your community.
          </p>
        </div>
        <a
          href="/login"
          className="btn-hero-dark"
          style={{
            backgroundColor: '#1e293b',
            color: 'white',
            padding: '0.8rem 1.8rem',
            borderRadius: '12px',
            fontSize: '1rem',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            flexShrink: 0,
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Report
        </a>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem',
        }}
      >
        <StatTile
          value={USER.impactScore}
          label="Impact Score"
          color="#6366f1"
          icon={
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#6366f1"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="6" />
              <circle cx="12" cy="12" r="2" />
            </svg>
          }
        />
        <StatTile
          value={REPORTS.filter((report) => report.status === 'resolved').length}
          label="Issues Resolved"
          color="#10b981"
          icon={
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
        />
        <StatTile
          value={`#${USER.rank}`}
          label="City Rank"
          color="#f59e0b"
          icon={
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="7" />
              <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
            </svg>
          }
        />
      </div>

      <div style={{ ...CARD_STYLE, overflow: 'hidden' }}>
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#111' }}>Recent Activity</h4>
          <button
            type="button"
            className="smd-plain-btn"
            style={{ width: 'auto', fontSize: '0.85rem', color: '#4f46e5', fontWeight: 500 }}
            onClick={onViewAll}
          >
            View All
          </button>
        </div>
        {REPORTS.slice(0, 2).map((report) => (
          <div
            key={report.id}
            style={{
              display: 'flex',
              gap: '1rem',
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--border-light)',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '12px',
                border: `1.5px solid ${report.color}30`,
                position: 'relative',
                flexShrink: 0,
              }}
            >
              <div style={{ width: '100%', height: '100%', borderRadius: '11px', overflow: 'hidden' }}>
                <ReportArt kind={report.art} />
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: '-6px',
                  right: '-6px',
                  backgroundColor: 'white',
                  borderRadius: '50%',
                  padding: '4px',
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                }}
              >
                <CategoryGlyph category={report.category} color={report.color} />
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '0.25rem',
                  gap: '0.5rem',
                }}
              >
                <h5 style={{ margin: 0, fontSize: '1rem', color: '#111' }}>{report.title}</h5>
                <StatusPill status={report.status} />
              </div>
              <div
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  gap: '0.75rem',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <span>{report.id}</span>
                <span aria-hidden="true">•</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <CategoryGlyph category={report.category} color="var(--text-muted)" /> {report.category}
                </span>
                <span aria-hidden="true">•</span>
                <span>{report.date}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MyReportsView() {
  return (
    <div className="smd-preview-scroll" style={SCROLL_STYLE}>
      <h3 style={H1_STYLE}>My Reports</h3>
      <div style={{ display: 'grid', gap: '1rem' }}>
        {REPORTS.map((report) => (
          <div
            key={report.id}
            style={{ ...CARD_STYLE, padding: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center' }}
          >
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '14px',
                border: `1.5px solid ${report.color}30`,
                flexShrink: 0,
                overflow: 'hidden',
                boxShadow: `0 4px 16px ${report.color}25`,
              }}
            >
              <ReportArt kind={report.art} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.5rem',
                  gap: '0.5rem',
                }}
              >
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  {report.id} • {report.date}
                </span>
                <StatusPill status={report.status} />
              </div>
              <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem', color: '#111' }}>{report.title}</h4>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.85rem',
                  color: 'var(--text-muted)',
                }}
              >
                <CategoryGlyph category={report.category} color="var(--text-muted)" /> {report.category}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrackView() {
  return (
    <div className="smd-preview-scroll" style={SCROLL_STYLE}>
      <h3 style={H1_STYLE}>Track Report</h3>
      <div style={{ ...CARD_STYLE, padding: '2rem', textAlign: 'center' }}>
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#6366f1"
          strokeWidth="1.5"
          style={{ marginBottom: '1rem' }}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <h4 style={{ fontSize: '1.25rem', color: '#111', margin: '0 0 0.5rem 0' }}>Track an ongoing issue</h4>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          Enter a ticket ID to see its current status and resolution timeline.
        </p>
        <a
          href="/dashboard?tab=track-report"
          style={{
            display: 'inline-block',
            background: '#111',
            color: '#fff',
            padding: '0.75rem 1.5rem',
            borderRadius: '8px',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          Open tracker
        </a>
      </div>
    </div>
  );
}

function LeaderboardPreview() {
  return (
    <div className="smd-preview-scroll" style={SCROLL_STYLE}>
      <h3 style={H1_STYLE}>City Leaderboard</h3>
      <div style={{ ...CARD_STYLE, overflow: 'hidden' }}>
        <div
          style={{
            padding: '1rem 1.5rem',
            borderBottom: '1px solid var(--border-light)',
            display: 'grid',
            gridTemplateColumns: '60px 1fr 100px',
            fontWeight: 600,
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
          }}
        >
          <div>RANK</div>
          <div>CITIZEN</div>
          <div style={{ textAlign: 'right' }}>SCORE</div>
        </div>
        {LEADERS.map((leader) => {
          const isYou = leader.name === USER.name;
          return (
            <div
              key={leader.rank}
              style={{
                padding: '1rem 1.5rem',
                borderBottom: '1px solid var(--border-light)',
                display: 'grid',
                gridTemplateColumns: '60px 1fr 100px',
                alignItems: 'center',
                backgroundColor: isYou ? '#6366f108' : 'transparent',
              }}
            >
              <div style={{ fontWeight: 700, color: leader.rank <= 3 ? '#b45309' : '#111', fontSize: '1.1rem' }}>
                #{leader.rank}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Avatar
                  seed={leader.name}
                  size={32}
                  style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.15)', border: '2px solid rgba(255,255,255,0.8)' }}
                />
                <div style={{ fontWeight: 600, color: '#111' }}>
                  {leader.name} {isYou && '(You)'}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontWeight: 700, color: '#4f46e5' }}>{leader.score}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProfilePreview() {
  return (
    <div className="smd-preview-scroll" style={SCROLL_STYLE}>
      <h3 style={H1_STYLE}>My Profile</h3>
      <div
        style={{ ...CARD_STYLE, padding: '2rem', display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <Avatar
          seed={USER.name}
          size={120}
          style={{
            boxShadow: '0 8px 32px rgba(99,102,241,0.3)',
            border: '3px solid rgba(255,255,255,0.9)',
            outline: '2px solid rgba(99,102,241,0.15)',
          }}
        />
        <div>
          <h4 style={{ fontSize: '1.8rem', color: '#111', margin: '0 0 0.25rem 0' }}>{USER.name}</h4>
          <div style={{ color: 'var(--text-muted)' }}>{USER.email}</div>
          <a
            href="/login"
            style={{
              display: 'inline-block',
              marginTop: '1rem',
              border: '1px solid var(--border-medium)',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              fontWeight: 600,
              color: '#111',
              textDecoration: 'none',
            }}
          >
            Edit Profile
          </a>
        </div>
      </div>
    </div>
  );
}

const NAV: readonly { id: PreviewTab; label: string; icon: ReactNode }[] = [
  {
    id: 'my-reports',
    label: 'My Reports',
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  {
    id: 'track-report',
    label: 'Track Report',
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="2" />
        <line x1="12" y1="2" x2="12" y2="4" />
        <line x1="12" y1="20" x2="12" y2="22" />
        <line x1="20" y1="12" x2="22" y2="12" />
        <line x1="2" y1="12" x2="4" y2="12" />
      </svg>
    ),
  },
  {
    id: 'impact-score',
    label: 'Impact Score',
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    ),
  },
  {
    id: 'leaderboard',
    label: 'Leaderboard',
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="12" cy="8" r="7" />
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
      </svg>
    ),
  },
  {
    id: 'my-profile',
    label: 'My Profile',
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

const HOME_ICON = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

/** A single dashboard screen without the app chrome (sidebar, header), for floating cards. */
export function DashboardPanel({ view }: { readonly view: 'my-reports' | 'leaderboard' }) {
  return (
    <div className="dashboard-layout theme-light" style={{ height: '100%', display: 'block', overflow: 'hidden' }}>
      {view === 'my-reports' ? <MyReportsView /> : <LeaderboardPreview />}
    </div>
  );
}

interface HeroDashboardPreviewProps {
  /** Screen shown first. */
  readonly initialTab?: PreviewTab;
  /** `window`: borderless, fills an app-window frame (used by the landing showcases). */
  readonly variant?: 'framed' | 'window';
}

export function HeroDashboardPreview({ initialTab = 'home', variant = 'framed' }: HeroDashboardPreviewProps = {}) {
  const [tab, setTab] = useState<PreviewTab>(initialTab);
  const [menuOpen, setMenuOpen] = useState(false);

  const link = (id: PreviewTab, label: string, icon: ReactNode) => (
    <button
      key={id}
      type="button"
      className={`sidebar-link smd-plain-btn ${tab === id ? 'active' : ''}`}
      aria-current={tab === id ? 'page' : undefined}
      onClick={() => {
        setTab(id);
        setMenuOpen(false);
      }}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <section
      aria-label="Citizen dashboard preview"
      className="dashboard-layout theme-light smd-preview"
      style={
        variant === 'window'
          ? { height: '100%', overflow: 'hidden', position: 'relative' }
          : {
              height: '700px',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid var(--border-medium)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
              position: 'relative',
            }
      }
    >
      {menuOpen && (
        <div
          className="smd-preview-overlay"
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 140 }}
          onClick={() => {
            setMenuOpen(false);
          }}
        />
      )}

      <aside className={`dashboard-sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
            <LogoMark size={32} style={{ color: '#111' }} />
            Samadhan
          </span>
          <button
            type="button"
            className="smd-preview-burger"
            aria-label="Close menu"
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: 'var(--text-main)',
              marginLeft: 'auto',
            }}
            onClick={() => {
              setMenuOpen(false);
            }}
          >
            ×
          </button>
        </div>
        <nav aria-label="Preview navigation">
          <div className="sidebar-nav-group">{link('home', 'Home', HOME_ICON)}</div>
          <div className="sidebar-nav-group">
            <div className="sidebar-nav-title">Citizen Tools</div>
            {NAV.map((item) => link(item.id, item.label, item.icon))}
          </div>
        </nav>
        <div className="sidebar-bottom">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingTop: '1rem' }}>
            <Avatar seed={USER.name} size={32} style={{ border: '2px solid rgba(99,102,241,0.35)' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }}>{USER.name}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Citizen Account</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="smd-preview-main">
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 2rem',
            borderBottom: '1px solid var(--border-light)',
            backgroundColor: 'white',
          }}
        >
          <button
            type="button"
            className="smd-preview-burger"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#111', padding: '0.5rem' }}
            onClick={() => {
              setMenuOpen(true);
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginLeft: 'auto' }}>
            <div style={{ position: 'relative', width: '280px' }} className="smd-desktop">
              <svg
                style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-faint)',
                }}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                aria-label="Search reports (preview)"
                placeholder="Search reports..."
                style={{
                  width: '100%',
                  padding: '0.65rem 1rem 0.65rem 2.8rem',
                  borderRadius: '100px',
                  border: '1px solid var(--border-medium)',
                  backgroundColor: 'var(--bg-main)',
                  fontSize: '0.9rem',
                }}
              />
            </div>
            <div
              style={{ height: '28px', width: '1px', backgroundColor: 'var(--border-light)' }}
              className="smd-desktop"
            />
            <span
              style={{ position: 'relative', color: 'var(--text-muted)', display: 'inline-flex' }}
              aria-label="2 unread notifications"
              role="img"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#ef4444',
                  borderRadius: '50%',
                }}
              />
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '0.5rem' }}>
              <Avatar
                seed={USER.name}
                size={36}
                style={{ boxShadow: '0 2px 8px rgba(99,102,241,0.25)', border: '2px solid rgba(255,255,255,0.7)' }}
              />
              <div className="smd-desktop" style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#111', lineHeight: 1.2 }}>
                  {USER.name}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Citizen</span>
              </div>
            </div>
          </div>
        </header>

        {(tab === 'home' || tab === 'impact-score') && (
          <HomeView
            onViewAll={() => {
              setTab('my-reports');
            }}
          />
        )}
        {tab === 'my-reports' && <MyReportsView />}
        {tab === 'track-report' && <TrackView />}
        {tab === 'leaderboard' && <LeaderboardPreview />}
        {tab === 'my-profile' && <ProfilePreview />}
      </div>
    </section>
  );
}
