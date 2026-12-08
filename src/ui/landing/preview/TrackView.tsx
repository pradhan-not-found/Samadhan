'use client';

import { SCROLL_CLASS } from './preview-classes';
import styles from './preview.module.css';

/** Preview "Track Report" screen: a pointer to the real tracker. */
export function TrackView() {
  return (
    <div className={SCROLL_CLASS}>
      <h3 className={styles.pageTitle}>Track Report</h3>
      <div className={`${styles.card} ${styles.trackCard}`}>
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#6366f1"
          strokeWidth="1.5"
          className={styles.trackIcon}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <h4 className={styles.trackTitle}>Track an ongoing issue</h4>
        <p className={styles.trackText}>Enter a ticket ID to see its current status and resolution timeline.</p>
        <a href="/dashboard?tab=track-report" className={styles.trackLink}>
          Open tracker
        </a>
      </div>
    </div>
  );
}
