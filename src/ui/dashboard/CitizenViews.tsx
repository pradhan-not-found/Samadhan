'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { AvatarCircle } from '../brand/Avatar';
import { Spinner } from '../brand/Spinner';
import { apiFetch, errorMessage } from '../lib/api-client';
import { timeAgo, truncate } from '../lib/format';
import { CategoryIcon, categoryLabel, severityTone, statusTone } from '../lib/presentation';
import type { CivicReport, LeaderboardEntry } from '../lib/types';
import { ReportForm } from './ReportForm';
import {
  Alert,
  EmptyState,
  Pill,
  PinIcon,
  RefreshButton,
  ReportThumb,
  useDashboard,
  useReports,
  ViewHeader,
} from './shared';
import { TriagePlanCard } from './TriagePlanCard';

const STAT_ICONS: Readonly<Record<string, ReactNode>> = {
  total: (
    <>
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </>
  ),
  pending: (
    <>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </>
  ),
  routed: (
    <>
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </>
  ),
  resolved: (
    <>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </>
  ),
};

function StatCard({
  label,
  value,
  color,
  icon,
}: {
  readonly label: string;
  readonly value: number;
  readonly color: string;
  readonly icon: string;
}) {
  return (
    <div
      className="dashboard-card"
      style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}
    >
      <div
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '12px',
          backgroundColor: `${color}18`,
          color,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
        }}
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
          {STAT_ICONS[icon]}
        </svg>
      </div>
      <div>
        <div style={{ fontSize: '1.6rem', fontWeight: 700, color, lineHeight: 1, fontFamily: 'var(--font-display)' }}>
          {value}
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{label}</div>
      </div>
    </div>
  );
}

function FeedItem({ report }: { readonly report: CivicReport }) {
  const status = statusTone(report.status);
  const severity = severityTone(report.severity);
  return (
    <li
      className="smd-hover-row"
      style={{
        display: 'flex',
        gap: '0.9rem',
        padding: '1rem 1.1rem',
        backgroundColor: 'var(--glass-bg)',
        borderRadius: '12px',
        border: '1px solid var(--border-light)',
      }}
    >
      {report.imageDataUrl ? (
        <ReportThumb src={report.imageDataUrl} size={52} alt={`Photo for ${report.ticketId}`} />
      ) : (
        <div
          style={{
            width: '52px',
            height: '52px',
            borderRadius: '10px',
            backgroundColor: `${status.color}15`,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          <CategoryIcon category={report.category} color={status.color} />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
          <div
            style={{
              fontSize: '0.875rem',
              fontWeight: 600,
              color: 'var(--text-main)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flex: 1,
            }}
          >
            {truncate(report.plan.summary || report.text, 60)}
          </div>
          <span className="smd-chip" style={{ color: status.color, backgroundColor: status.bg }}>
            {status.label}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '0.72rem',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
            }}
          >
            <CategoryIcon category={report.category} size={12} /> {categoryLabel(report.category)}
          </span>
          <span
            style={{
              fontSize: '0.7rem',
              color: severity.color,
              backgroundColor: severity.bg,
              padding: '0.15rem 0.5rem',
              borderRadius: '4px',
              fontWeight: 500,
            }}
          >
            {severity.label} Priority
          </span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
            #{report.ticketId}
          </span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{timeAgo(report.createdAt)}</span>
        </div>
        {report.plan.keywords.length > 0 && (
          <div
            style={{
              marginTop: '0.4rem',
              fontSize: '0.68rem',
              color: 'var(--text-muted)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {report.plan.keywords.join(', ')}
          </div>
        )}
      </div>
    </li>
  );
}

function SkeletonRows() {
  return (
    <>
      {[0, 1, 2].map((index) => (
        <li
          key={index}
          className="animate-pulse"
          aria-hidden="true"
          style={{
            display: 'flex',
            gap: '0.9rem',
            padding: '1rem 1.1rem',
            backgroundColor: 'var(--glass-bg)',
            borderRadius: '12px',
            border: '1px solid var(--border-light)',
          }}
        >
          <div
            style={{ width: '52px', height: '52px', borderRadius: '10px', backgroundColor: 'var(--border-medium)' }}
          />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center' }}>
            <div
              style={{ height: '14px', width: '80%', backgroundColor: 'var(--border-medium)', borderRadius: '4px' }}
            />
            <div
              style={{ height: '10px', width: '40%', backgroundColor: 'var(--border-medium)', borderRadius: '4px' }}
            />
          </div>
        </li>
      ))}
    </>
  );
}

export function MyReportsView() {
  const { user, refreshSession } = useDashboard();
  const { reports, loading, error, refresh, replace } = useReports();
  const [latest, setLatest] = useState<CivicReport | null>(null);
  const count = (statuses: readonly CivicReport['status'][]) =>
    reports.filter((report) => statuses.includes(report.status)).length;

  const onSubmitted = (report: CivicReport) => {
    setLatest(report);
    replace(report);
    void refreshSession();
  };

  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
      <ViewHeader
        title="My Reports"
        subtitle="Track and manage your civic issue submissions"
        actions={
          <>
            <Pill>
              <PinIcon />
              {user.ward}, {user.stateRegion}
            </Pill>
            <RefreshButton onClick={() => void refresh()} busy={loading} />
          </>
        }
      />
      <div className="smd-stat-grid">
        <StatCard label="Total Submitted" value={reports.length} color="#6366f1" icon="total" />
        <StatCard
          label="Pending Triage"
          value={count(['PENDING_TRIAGE', 'TRIAGE_APPROVED'])}
          color="#d97706"
          icon="pending"
        />
        <StatCard label="Auto-Routed" value={count(['ROUTED'])} color="#2563eb" icon="routed" />
        <StatCard label="Resolved" value={count(['RESOLVED'])} color="#059669" icon="resolved" />
      </div>
      {latest && <TriagePlanCard plan={latest.plan} />}
      <div className="smd-report-grid">
        <ReportForm onSubmitted={onSubmitted} />
        <div className="dashboard-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 1.25rem' }}>
            My Submissions · {reports.length} report{reports.length === 1 ? '' : 's'}
          </h3>
          {error && <Alert tone="error">{error}</Alert>}
          <ul
            aria-busy={loading}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              maxHeight: '520px',
              overflowY: 'auto',
              paddingRight: '0.25rem',
              listStyle: 'none',
              margin: 0,
              paddingLeft: 0,
            }}
          >
            {loading && reports.length === 0 ? (
              <SkeletonRows />
            ) : (
              reports.map((report) => <FeedItem key={report.ticketId} report={report} />)
            )}
          </ul>
          {!loading && reports.length === 0 && (
            <EmptyState>
              <div style={{ color: 'var(--text-main)', fontWeight: 500 }}>No reports yet</div>
              Submit your first issue using the form.
            </EmptyState>
          )}
        </div>
      </div>
    </div>
  );
}

export function ImpactScoreView() {
  const { user } = useDashboard();
  const { reports, loading } = useReports();
  if (loading) {
    return (
      <div
        className="animate-fade-in"
        style={{ padding: '4rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}
      >
        <Spinner label="Calculating impact" style={{ width: '2.5rem', height: '2.5rem', color: '#6366f1' }} />
        <div style={{ color: 'var(--text-muted)' }}>Calculating impact...</div>
      </div>
    );
  }
  const points = user.impactScore;
  const percentage = Math.min(Math.round((points / 500) * 100), 100);
  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
      <h2 className="section-title">Your Impact Score</h2>
      <div className="impact-grid">
        <div
          className="dashboard-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '3rem',
          }}
        >
          <div
            role="img"
            aria-label={`${String(points)} impact points, ${String(percentage)}% of the way to Civic Champion`}
            style={{
              position: 'relative',
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              background: `conic-gradient(var(--color-primary) ${String(percentage)}%, var(--border-medium) 0)`,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '8px',
                backgroundColor: 'var(--bg-card)',
                borderRadius: '50%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  fontSize: '2.5rem',
                  fontWeight: 'bold',
                  fontFamily: 'var(--font-display)',
                  color: 'var(--text-main)',
                }}
              >
                {points}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Points
              </span>
            </div>
          </div>
          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <div style={{ color: '#c2410c', fontWeight: 'bold', fontSize: '1.25rem' }}>
              {points > 200 ? 'Civic Champion' : 'Civic Hero'}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
              +15 per report · +10 when approved · +25 when resolved
            </div>
          </div>
        </div>
        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', padding: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', fontWeight: 500, color: 'var(--text-main)' }}>
            Recent Activity
          </h3>
          <ul
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              maxHeight: '300px',
              overflowY: 'auto',
              paddingRight: '0.5rem',
              listStyle: 'none',
              margin: 0,
              paddingLeft: 0,
            }}
          >
            {reports.map((report) => {
              const earned =
                15 + (report.status === 'PENDING_TRIAGE' ? 0 : 10) + (report.status === 'RESOLVED' ? 25 : 0);
              return (
                <li
                  key={report.ticketId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1rem',
                    backgroundColor: 'var(--glass-bg)',
                    borderRadius: '12px',
                    border: '1px solid var(--border-light)',
                  }}
                >
                  <div>
                    <div style={{ color: 'var(--text-main)', fontWeight: 500, fontSize: '0.9rem' }}>
                      Reported {categoryLabel(report.category)}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                      {statusTone(report.status).label} · {timeAgo(report.createdAt)}
                    </div>
                  </div>
                  <div
                    style={{
                      color: '#c2410c',
                      fontWeight: 'bold',
                      backgroundColor: 'rgba(249, 115, 12, 0.1)',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '999px',
                      fontSize: '0.85rem',
                    }}
                  >
                    +{earned}
                  </div>
                </li>
              );
            })}
          </ul>
          {reports.length === 0 && <EmptyState>No recent activity yet.</EmptyState>}
        </div>
      </div>
    </div>
  );
}

const PODIUM = ['#f59e0b', '#94a3b8', '#cd7c3e'];

function Medal({ rank }: { readonly rank: number }) {
  const fill = PODIUM[rank - 1];
  if (!fill) {
    return <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>#{rank}</span>;
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label={`Rank ${String(rank)}`}>
      <circle cx="12" cy="12" r="9" fill={fill} />
      <text x="12" y="16" textAnchor="middle" fontSize="10" fontWeight="bold" fill="white">
        {rank}
      </text>
    </svg>
  );
}

export function LeaderboardView() {
  const { user } = useDashboard();
  const [leaders, setLeaders] = useState<readonly LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((result) => {
        setLeaders(result.leaderboard);
      })
      .catch((caught: unknown) => {
        setError(errorMessage(caught));
        setLeaders([]);
      });
  }, []);

  const podium = leaders ? [leaders[1], leaders[0], leaders[2]] : [];
  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
      <ViewHeader
        title={
          <>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M18 2H6v7a6 6 0 0 0 12 0V2z" />
            </svg>
            Community Leaderboard
          </>
        }
        subtitle="Top contributors on Samadhan"
        actions={
          <Pill>
            <PinIcon />
            {user.ward}, {user.stateRegion}
          </Pill>
        }
      />
      {error && <Alert tone="error">{error}</Alert>}
      {leaders === null ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem 0', gap: '1rem' }}>
          <Spinner label="Loading leaderboard" style={{ width: '2.5rem', height: '2.5rem', color: '#f59e0b' }} />
        </div>
      ) : leaders.length === 0 ? (
        <div className="dashboard-card" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No leaders found yet. Be the first to earn impact points!
        </div>
      ) : (
        <>
          <div className="smd-podium">
            {podium.map((leader, index) => {
              if (!leader) {
                return <div key={`empty-${String(index)}`} />;
              }
              const color = PODIUM[leader.rank - 1] ?? '#94a3b8';
              const center = index === 1;
              return (
                <div
                  key={leader.userId}
                  className="dashboard-card"
                  style={{
                    padding: '1.5rem 1rem',
                    textAlign: 'center',
                    border: `1px solid ${color}30`,
                    background: center ? `linear-gradient(160deg, ${color}12, transparent)` : undefined,
                    transform: center ? 'scale(1.03)' : undefined,
                  }}
                >
                  <div style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'center' }}>
                    <AvatarCircle seed={leader.name} size={56} padding={4} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                    <Medal rank={leader.rank} />
                  </div>
                  <div
                    style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.25rem' }}
                  >
                    {leader.name}
                  </div>
                  <div
                    style={{
                      fontSize: '1.4rem',
                      fontWeight: 800,
                      color: 'var(--text-main)',
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    {leader.score.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {leader.reports} reports
                  </div>
                </div>
              );
            })}
          </div>
          <div className="dashboard-card smd-table-scroll" style={{ padding: '1.5rem' }}>
            <table className="admin-table">
              <caption className="sr-only">All contributors ranked by impact score</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ width: '56px', textAlign: 'center' }}>
                    Rank
                  </th>
                  <th scope="col">Contributor</th>
                  <th scope="col" className="smd-lb-hide-sm" style={{ textAlign: 'center' }}>
                    Reports
                  </th>
                  <th scope="col" style={{ textAlign: 'right' }}>
                    Score
                  </th>
                </tr>
              </thead>
              <tbody>
                {leaders.map((leader) => {
                  const isYou = leader.userId === user.id;
                  return (
                    <tr key={leader.userId} style={isYou ? { backgroundColor: 'rgba(59,130,246,0.08)' } : undefined}>
                      <td style={{ textAlign: 'center' }}>
                        <Medal rank={leader.rank} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <AvatarCircle seed={leader.name} size={36} padding={2} />
                          <span style={{ fontWeight: 600, color: isYou ? '#2563eb' : 'var(--text-main)' }}>
                            {leader.name}
                            {isYou && (
                              <span
                                className="smd-chip"
                                style={{ marginLeft: '0.4rem', color: '#2563eb', backgroundColor: '#3b82f615' }}
                              >
                                You
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="smd-lb-hide-sm" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        {leader.reports}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                        {leader.score.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p
              style={{
                marginTop: '1.25rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-light)',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
              }}
            >
              Scores combine your base score with points from submitted, approved and resolved tickets.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
