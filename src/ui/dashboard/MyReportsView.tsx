'use client';

import { useState, type ReactNode } from 'react';
import { timeAgo, truncate } from '../lib/format';
import { CategoryIcon, categoryLabel, severityTone, statusTone } from '../lib/presentation';
import type { CivicReport } from '../lib/types';
import { ReportForm } from './ReportForm';
import { Alert, Pill, PinIcon, RefreshButton, ReportThumb, useDashboard, useReports, ViewHeader } from './shared';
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
        <li key={index} className="smd-feed-skeleton" aria-hidden="true">
          <span className="smd-skeleton" style={{ width: '48px', height: '48px', borderRadius: '10px' }} />
          <span style={{ flex: 1, display: 'grid', gap: '0.5rem' }}>
            <span className="smd-skeleton" style={{ height: '12px', width: '72%' }} />
            <span className="smd-skeleton" style={{ height: '10px', width: '38%' }} />
          </span>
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
    <div className="animate-fade-in smd-view">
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
        <div className="dashboard-card smd-card-body">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 1.25rem' }}>
            My Submissions
            {!(loading && reports.length === 0) && (
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                {' '}
                · {reports.length} report{reports.length === 1 ? '' : 's'}
              </span>
            )}
          </h3>
          {error && <Alert tone="error">{error}</Alert>}
          {!loading && reports.length === 0 && !error ? (
            <div className="smd-empty">
              <span className="smd-empty-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <line x1="9" y1="15" x2="15" y2="15" />
                </svg>
              </span>
              <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>No reports yet</span>
              <span>Describe an issue in the form and it will appear here with its live status.</span>
            </div>
          ) : (
            <ul className="smd-feed" aria-busy={loading}>
              {loading && reports.length === 0 ? (
                <SkeletonRows />
              ) : (
                reports.map((report) => <FeedItem key={report.ticketId} report={report} />)
              )}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
