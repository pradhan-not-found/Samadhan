'use client';

import { type CSSProperties } from 'react';
import { ReportArt } from '../ReportArt';
import { CategoryGlyph, REPORTS, StatusPill } from './preview-data';
import { SCROLL_CLASS } from './preview-classes';
import styles from './preview.module.css';

/** Preview "My Reports" screen: every demo report with its scene and status. */
export function MyReportsView() {
  return (
    <div className={SCROLL_CLASS}>
      <h3 className={styles.pageTitle}>My Reports</h3>
      <div className={styles.reportList}>
        {REPORTS.map((report) => (
          <div key={report.id} className={`${styles.card} ${styles.reportRow}`}>
            <div
              className={styles.reportThumb}
              style={
                { '--accent-border': `${report.color}30`, '--accent-shadow': `${report.color}25` } as CSSProperties
              }
            >
              <ReportArt kind={report.art} />
            </div>
            <div className={styles.grow}>
              <div className={styles.reportTopRow}>
                <span className={styles.reportMeta}>
                  {report.id} • {report.date}
                </span>
                <StatusPill status={report.status} />
              </div>
              <h4 className={styles.reportTitle}>{report.title}</h4>
              <div className={styles.reportCategory}>
                <CategoryGlyph category={report.category} color="var(--text-muted)" /> {report.category}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
