'use client';

import { type ReactNode } from 'react';
import { Avatar } from '../../brand/Avatar';
import { ReportArt } from '../ReportArt';
import {
  type PreviewTab,
  USER,
  REPORTS,
  LEADERS,
  CategoryGlyph,
  StatusPill,
  SCROLL_STYLE,
  CARD_STYLE,
  H1_STYLE,
  StatTile,
} from './preview-data';

/** The five demo screens of the landing-page dashboard preview. */

export function HomeView({ onViewAll }: { readonly onViewAll: () => void }) {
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

export function MyReportsView() {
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

export function TrackView() {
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

export function LeaderboardPreview() {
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

export function ProfilePreview() {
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

export const NAV: readonly { id: PreviewTab; label: string; icon: ReactNode }[] = [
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
