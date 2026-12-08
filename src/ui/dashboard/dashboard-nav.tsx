import type { ReactNode } from 'react';
import type { SessionUser } from '../lib/types';
import { NAV_GLYPHS } from '../brand/nav-glyphs';

const svg = (children: ReactNode, size = 22) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly icon: ReactNode;
}

export const CITIZEN_NAV: readonly NavItem[] = [
  {
    id: 'my-reports',
    label: 'My Reports',
    icon: svg(NAV_GLYPHS.myReports),
  },
  {
    id: 'track-report',
    label: 'Track Report',
    icon: svg(NAV_GLYPHS.trackReport),
  },
  {
    id: 'impact-score',
    label: 'Impact Score',
    icon: svg(NAV_GLYPHS.impactScore),
  },
  {
    id: 'leaderboard',
    label: 'Leaderboard',
    icon: svg(NAV_GLYPHS.leaderboard, 24),
  },
  {
    id: 'profile',
    label: 'My Profile',
    icon: svg(NAV_GLYPHS.profile, 24),
  },
];

export const ADMIN_TRIAGE_NAV: readonly NavItem[] = [
  {
    id: 'analytics',
    label: 'Platform Analytics',
    icon: svg(
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="9" y1="21" x2="9" y2="9" />
      </>,
      24,
    ),
  },
  {
    id: 'incoming-issues',
    label: 'Incoming Issues',
    icon: svg(
      <>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </>,
      24,
    ),
  },
];

export const ADMIN_AI_NAV: readonly NavItem[] = [
  { id: 'issue-categorization', label: 'Issue Categorization', icon: svg(<path d="M2 12h4l2-9 4 18 2-9h4" />, 24) },
  {
    id: 'auto-routing',
    label: 'Auto-Routing',
    icon: svg(
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </>,
      24,
    ),
  },
  {
    id: 'image-analysis',
    label: 'Image Analysis',
    icon: svg(
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </>,
      24,
    ),
  },
  { id: 'track-report', label: 'Track Report', icon: CITIZEN_NAV[1]?.icon },
  { id: 'profile', label: 'My Profile', icon: CITIZEN_NAV[4]?.icon },
];

export const GROUP_CHEVRON = svg(<polyline points="18 15 12 9 6 15" />, 12);

export const MENU_ICON = svg(
  <>
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </>,
  24,
);

export const LOGOUT_ICON = svg(
  <>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </>,
  18,
);

export const CREDITS_ICON = svg(
  <>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </>,
  14,
);

/** The tab ids a user of this role may open. */
export function allowedTabs(role: SessionUser['role']): readonly string[] {
  return (role === 'admin' ? [...ADMIN_TRIAGE_NAV, ...ADMIN_AI_NAV] : CITIZEN_NAV).map((item) => item.id);
}
