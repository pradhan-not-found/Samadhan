'use client';

import { type CSSProperties } from 'react';
import { ReportArt } from '../ReportArt';
import { USER, REPORTS, CategoryGlyph, StatusPill, StatTile } from './preview-data';
import { CARD_CLIP_CLASS, SCROLL_CLASS } from './preview-classes';
import styles from './preview.module.css';

/** Greeting row with the "New Report" call to action. */
function HomeHeader() {
  return (
    <div className={styles.homeHeader}>
      <div className={styles.grow}>
        <h3 className={styles.welcome}>Welcome back, {USER.name.split(' ')[0]}!</h3>
        <p className={styles.welcomeSub}>Here&apos;s the impact you&apos;re making in your community.</p>
      </div>
      <a href="/login" className={`btn-hero-dark ${styles.newReport}`}>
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
  );
}

/** Impact score, resolved count and city rank tiles. */
function HomeStats() {
  return (
    <div className={styles.statGrid}>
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
  );
}

/** The two most recent reports, with a "View All" jump to My Reports. */
function RecentActivity({ onViewAll }: { readonly onViewAll: () => void }) {
  return (
    <div className={CARD_CLIP_CLASS}>
      <div className={styles.activityHeader}>
        <h4 className={styles.activityTitle}>Recent Activity</h4>
        <button type="button" className={`smd-plain-btn ${styles.viewAll}`} onClick={onViewAll}>
          View All
        </button>
      </div>
      {REPORTS.slice(0, 2).map((report) => (
        <div key={report.id} className={styles.activityRow}>
          <div className={styles.activityThumb} style={{ '--accent-border': `${report.color}30` } as CSSProperties}>
            <div className={styles.activityThumbArt}>
              <ReportArt kind={report.art} />
            </div>
            <div className={styles.activityBadge}>
              <CategoryGlyph category={report.category} color={report.color} />
            </div>
          </div>
          <div className={styles.grow}>
            <div className={styles.activityTitleRow}>
              <h5 className={styles.activityItemTitle}>{report.title}</h5>
              <StatusPill status={report.status} />
            </div>
            <div className={styles.activityMeta}>
              <span>{report.id}</span>
              <span aria-hidden="true">•</span>
              <span className={styles.inlineIcon}>
                <CategoryGlyph category={report.category} color="var(--text-muted)" /> {report.category}
              </span>
              <span aria-hidden="true">•</span>
              <span>{report.date}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Preview home screen: greeting, stat tiles and recent activity. */
export function HomeView({ onViewAll }: { readonly onViewAll: () => void }) {
  return (
    <div className={SCROLL_CLASS}>
      <HomeHeader />

      <HomeStats />

      <RecentActivity onViewAll={onViewAll} />
    </div>
  );
}
