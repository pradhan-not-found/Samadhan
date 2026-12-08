'use client';

import { type CSSProperties, type ReactNode } from 'react';
import { type ReportArtKind } from '../ReportArt';
import styles from './preview.module.css';
import { textShade } from '../../lib/presentation';

/** Demo data and small building blocks for the landing-page dashboard preview. */

export type PreviewTab = 'home' | 'my-reports' | 'track-report' | 'impact-score' | 'leaderboard' | 'my-profile';
export type PreviewStatus = 'resolved' | 'in_progress' | 'pending';
export type PreviewCategory = 'Electrical' | 'Infrastructure' | 'Sanitation';

export interface PreviewReport {
  readonly id: string;
  readonly title: string;
  readonly category: PreviewCategory;
  readonly status: PreviewStatus;
  readonly date: string;
  readonly color: string;
  readonly bg: string;
  readonly art: ReportArtKind;
}

export const USER = { name: 'Venkatesh D.', impactScore: 1250, rank: 42, email: 'venkatesh.d@example.in' };

export const REPORTS: readonly PreviewReport[] = [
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

export const LEADERS = [
  { rank: 1, name: 'Aarav K.', score: 4500 },
  { rank: 2, name: 'Neha S.', score: 4120 },
  { rank: 3, name: 'Rahul M.', score: 3890 },
  { rank: 42, name: USER.name, score: USER.impactScore },
];

const STATUS: Readonly<Record<PreviewStatus, { className: string | undefined; label: string }>> = {
  resolved: { className: styles.pillResolved, label: 'Resolved' },
  in_progress: { className: styles.pillInProgress, label: 'In Progress' },
  pending: { className: styles.pillPending, label: 'Pending Review' },
};

export function CategoryGlyph({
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

export function StatusPill({ status }: { readonly status: PreviewStatus }) {
  const tone = STATUS[status];
  return <span className={`${styles.pill} ${tone.className}`}>{tone.label}</span>;
}

export function StatTile({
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
    <div
      className={`${styles.card} ${styles.statTile}`}
      style={{ '--tile-color': textShade(color), '--tile-tint': `${color}15` } as CSSProperties}
    >
      <div className={styles.statIcon}>{icon}</div>
      <div>
        <div className={styles.statValue}>{value}</div>
        <div className={styles.statLabel}>{label}</div>
      </div>
    </div>
  );
}
