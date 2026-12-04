'use client';

import type { CSSProperties } from 'react';
import { Spinner } from '../brand/Spinner';
import { timeAgo } from '../lib/format';
import { categoryLabel, statusTone } from '../lib/presentation';
import styles from './ImpactScoreView.module.css';
import { EmptyState, useDashboard, useReports } from './shared';

const SPINNER_STYLE: CSSProperties = { width: '2.5rem', height: '2.5rem', color: '#6366f1' };

export function ImpactScoreView() {
  const { user } = useDashboard();
  const { reports, loading } = useReports();
  if (loading) {
    return (
      <div className={`animate-fade-in ${styles.loading}`}>
        <Spinner label="Calculating impact" style={SPINNER_STYLE} />
        <div className={styles.loadingText}>Calculating impact...</div>
      </div>
    );
  }
  const points = user.impactScore;
  const percentage = Math.min(Math.round((points / 500) * 100), 100);
  return (
    <div className="animate-fade-in smd-view">
      <h2 className="section-title">Your Impact Score</h2>
      <div className="impact-grid">
        <div className={`dashboard-card ${styles.scoreCard}`}>
          <div
            role="img"
            aria-label={`${String(points)} impact points, ${String(percentage)}% of the way to Civic Champion`}
            className={styles.ring}
            style={{ '--progress': `${String(percentage)}%` } as CSSProperties}
          >
            <div className={styles.ringInner}>
              <span className={styles.points}>{points}</span>
              <span className={styles.pointsLabel}>Points</span>
            </div>
          </div>
          <div className={styles.tier}>
            <div className={styles.tierName}>{points > 200 ? 'Civic Champion' : 'Civic Hero'}</div>
            <div className={styles.tierHint}>+15 per report · +10 when approved · +25 when resolved</div>
          </div>
        </div>
        <div className={`dashboard-card ${styles.activityCard}`}>
          <h3 className={styles.activityTitle}>Recent Activity</h3>
          <ul className={styles.activityList}>
            {reports.map((report) => {
              const earned =
                15 + (report.status === 'PENDING_TRIAGE' ? 0 : 10) + (report.status === 'RESOLVED' ? 25 : 0);
              return (
                <li key={report.ticketId} className={styles.activityItem}>
                  <div>
                    <div className={styles.itemTitle}>Reported {categoryLabel(report.category)}</div>
                    <div className={styles.itemMeta}>
                      {statusTone(report.status).label} · {timeAgo(report.createdAt)}
                    </div>
                  </div>
                  <div className={styles.earned}>+{earned}</div>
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
