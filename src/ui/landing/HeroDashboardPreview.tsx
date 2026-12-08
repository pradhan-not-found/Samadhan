'use client';

import { useState } from 'react';
import { HomeView } from './preview/HomeView';
import { LeaderboardPreview } from './preview/LeaderboardPreview';
import { MyReportsView } from './preview/MyReportsView';
import { type PreviewTab } from './preview/preview-data';
import { PreviewSidebar } from './preview/PreviewSidebar';
import { PreviewTopbar } from './preview/PreviewTopbar';
import { ProfilePreview } from './preview/ProfilePreview';
import { TrackView } from './preview/TrackView';
import styles from './preview/preview.module.css';

export type { PreviewTab } from './preview/preview-data';

/**
 * Interactive preview of the citizen dashboard shown on the landing page (the original
 * `DashboardUI`), now fully coded: SVG logo, CSS avatars and vector report scenes.
 * It is a static, illustrative preview for the landing page; the real dashboard is at /dashboard
 * and is only reachable after email sign-in.
 */

/** A single dashboard screen without the app chrome (sidebar, header), for floating cards. */
export function DashboardPanel({ view }: { readonly view: 'my-reports' | 'leaderboard' }) {
  return (
    <div className={`dashboard-layout theme-light ${styles.panel}`}>
      {view === 'my-reports' ? <MyReportsView /> : <LeaderboardPreview />}
    </div>
  );
}

const VARIANT_CLASS = { framed: styles.previewFramed, window: styles.previewWindow };

interface HeroDashboardPreviewProps {
  /** Screen shown first. */
  readonly initialTab?: PreviewTab;
  /** `window`: borderless, fills an app-window frame (used by the landing showcases). */
  readonly variant?: 'framed' | 'window';
}

export function HeroDashboardPreview({ initialTab = 'home', variant = 'framed' }: HeroDashboardPreviewProps = {}) {
  const [tab, setTab] = useState<PreviewTab>(initialTab);
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <section
      aria-label="Citizen dashboard preview"
      className={`dashboard-layout theme-light smd-preview ${VARIANT_CLASS[variant]}`}
    >
      {menuOpen && <div className={`smd-preview-overlay ${styles.overlay}`} aria-hidden="true" onClick={closeMenu} />}

      <PreviewSidebar
        tab={tab}
        menuOpen={menuOpen}
        onSelect={(id) => {
          setTab(id);
          setMenuOpen(false);
        }}
        onClose={closeMenu}
      />

      <div className="smd-preview-main">
        <PreviewTopbar
          menuOpen={menuOpen}
          onOpenMenu={() => {
            setMenuOpen(true);
          }}
        />

        {/* One slot per screen, kept as siblings of the header so the element tree (and the
            React-generated SVG ids inside it) matches the original markup. */}
        {(tab === 'home' || tab === 'impact-score') && (
          <HomeView
            onViewAll={() => {
              setTab('my-reports');
            }}
          />
        )}
        {tab === 'my-reports' && <MyReportsView />}
        {tab === 'track-report' && <TrackView />}
        {tab === 'leaderboard' && <LeaderboardPreview />}
        {tab === 'my-profile' && <ProfilePreview />}
      </div>
    </section>
  );
}
