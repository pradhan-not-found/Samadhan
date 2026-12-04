'use client';

import { type ReactNode } from 'react';
import { type ReportArtKind } from '../ReportArt';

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

const STATUS: Readonly<Record<PreviewStatus, { color: string; label: string }>> = {
  resolved: { color: '#10b981', label: 'Resolved' },
  in_progress: { color: '#f59e0b', label: 'In Progress' },
  pending: { color: '#ef4444', label: 'Pending Review' },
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

export const SCROLL_STYLE = { padding: '2rem', overflowY: 'auto', flex: 1 } as const;
export const CARD_STYLE = {
  backgroundColor: 'var(--glass-bg)',
  borderRadius: '16px',
  border: '1px solid var(--border-medium)',
} as const;
export const H1_STYLE = { fontSize: '1.8rem', color: '#111', fontWeight: 600, margin: '0 0 1.5rem 0' } as const;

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
