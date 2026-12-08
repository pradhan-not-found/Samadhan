import { type ReactNode } from 'react';
import { NAV_GLYPHS } from '../../brand/nav-glyphs';
import { type PreviewTab } from './preview-data';

/** Sidebar icon in the preview; the last two never had rounded line caps. */
function navIcon(glyph: ReactNode, size: number, rounded = true) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap={rounded ? 'round' : undefined}
      strokeLinejoin={rounded ? 'round' : undefined}
      aria-hidden="true"
    >
      {glyph}
    </svg>
  );
}

/** Sidebar entries of the preview after Home. */
export const NAV: readonly { id: PreviewTab; label: string; icon: ReactNode }[] = [
  {
    id: 'my-reports',
    label: 'My Reports',
    icon: navIcon(NAV_GLYPHS.myReports, 22),
  },
  {
    id: 'track-report',
    label: 'Track Report',
    icon: navIcon(NAV_GLYPHS.trackReport, 22),
  },
  {
    id: 'impact-score',
    label: 'Impact Score',
    icon: navIcon(NAV_GLYPHS.impactScore, 22),
  },
  {
    id: 'leaderboard',
    label: 'Leaderboard',
    icon: navIcon(NAV_GLYPHS.leaderboard, 24, false),
  },
  {
    id: 'my-profile',
    label: 'My Profile',
    icon: navIcon(NAV_GLYPHS.profile, 24, false),
  },
];
