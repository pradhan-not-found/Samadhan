'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { timeAgo, truncate } from '../lib/format';
import { CategoryIcon, categoryLabel, severityTone, statusTone } from '../lib/presentation';
import type { CivicReport } from '../lib/types';
import { ReportForm } from './ReportForm';
import styles from './MyReportsView.module.css';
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
      className={`dashboard-card ${styles.statCard}`}
      style={{ '--stat-color': color, '--stat-tint': `${color}18` } as CSSProperties}
    >
      <div className={styles.statIcon}>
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
        <div className={styles.statValue}>{value}</div>
        <div className={styles.statLabel}>{label}</div>
      </div>
    </div>
  );
}

function FeedItem({ report }: { readonly report: CivicReport }) {
  const status = statusTone(report.status);
  const severity = severityTone(report.severity);
  return (
    <li
      className={`smd-hover-row ${styles.feedItem}`}
      style={
        {
          '--status-color': status.color,
          '--status-bg': status.bg,
          '--status-tint': `${status.color}15`,
          '--severity-color': severity.color,
          '--severity-bg': severity.bg,
        } as CSSProperties
      }
    >
      {report.imageDataUrl ? (
        <ReportThumb src={report.imageDataUrl} size={52} alt={`Photo for ${report.ticketId}`} />
      ) : (
        <div className={styles.placeholder}>
          <CategoryIcon category={report.category} color={status.color} />
        </div>
      )}
      <div className={styles.feedBody}>
        <div className={styles.feedHead}>
          <div className={styles.summary}>{truncate(report.plan.summary || report.text, 60)}</div>
          <span className={`smd-chip ${styles.statusChip}`}>{status.label}</span>
        </div>
        <div className={styles.metaRow}>
          <span className={styles.category}>
            <CategoryIcon category={report.category} size={12} /> {categoryLabel(report.category)}
          </span>
          <span className={styles.severity}>{severity.label} Priority</span>
          <span className={styles.ticket}>#{report.ticketId}</span>
          <span className={styles.time}>{timeAgo(report.createdAt)}</span>
        </div>
        {report.plan.keywords.length > 0 && <div className={styles.keywords}>{report.plan.keywords.join(', ')}</div>}
      </div>
    </li>
  );
}

function SkeletonRows() {
  return (
    <>
      {[0, 1, 2].map((index) => (
        <li key={index} className="smd-feed-skeleton" aria-hidden="true">
          <span className={`smd-skeleton ${styles.skeletonThumb}`} />
          <span className={styles.skeletonLines}>
            <span className={`smd-skeleton ${styles.skeletonLong}`} />
            <span className={`smd-skeleton ${styles.skeletonShort}`} />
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
          <h3 className={styles.submissionsTitle}>
            My Submissions
            {!(loading && reports.length === 0) && (
              <span className={styles.submissionsCount}>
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
              <span className={styles.emptyTitle}>No reports yet</span>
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
