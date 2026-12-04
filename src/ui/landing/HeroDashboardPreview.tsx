'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { Avatar } from '../brand/Avatar';
import { LogoMark } from '../brand/Logo';
import { type PreviewTab, USER } from './preview/preview-data';
import { HomeView, MyReportsView, TrackView, LeaderboardPreview, ProfilePreview, NAV } from './preview/preview-views';
import styles from './preview/preview.module.css';

export type { PreviewTab } from './preview/preview-data';

/**
 * Interactive preview of the citizen dashboard shown on the landing page (the original
 * `DashboardUI`), now fully coded: SVG logo, CSS avatars and vector report scenes.
 * It is a static, illustrative preview for the landing page; the real dashboard is at /dashboard
 * and is only reachable after email sign-in.
 */

const SIDEBAR_AVATAR_STYLE: CSSProperties = { border: '2px solid rgba(99,102,241,0.35)' };
const HEADER_AVATAR_STYLE: CSSProperties = {
  boxShadow: '0 2px 8px rgba(99,102,241,0.25)',
  border: '2px solid rgba(255,255,255,0.7)',
};

const HOME_ICON = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

/** A single dashboard screen without the app chrome (sidebar, header), for floating cards. */
export function DashboardPanel({ view }: { readonly view: 'my-reports' | 'leaderboard' }) {
  return (
    <div className={`dashboard-layout theme-light ${styles.panel}`}>
      {view === 'my-reports' ? <MyReportsView /> : <LeaderboardPreview />}
    </div>
  );
}

interface HeroDashboardPreviewProps {
  /** Screen shown first. */
  readonly initialTab?: PreviewTab;
  /** `window`: borderless, fills an app-window frame (used by the landing showcases). */
  readonly variant?: 'framed' | 'window';
}

export function HeroDashboardPreview({ initialTab = 'home', variant = 'framed' }: HeroDashboardPreviewProps = {}) {
  const [tab, setTab] = useState<PreviewTab>(initialTab);
  const [menuOpen, setMenuOpen] = useState(false);

  const link = (id: PreviewTab, label: string, icon: ReactNode) => (
    <button
      key={id}
      type="button"
      className={`sidebar-link smd-plain-btn ${tab === id ? 'active' : ''}`}
      aria-current={tab === id ? 'page' : undefined}
      onClick={() => {
        setTab(id);
        setMenuOpen(false);
      }}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <section
      aria-label="Citizen dashboard preview"
      className={`dashboard-layout theme-light smd-preview ${variant === 'window' ? styles.previewWindow : styles.previewFramed}`}
    >
      {menuOpen && (
        <div
          className={`smd-preview-overlay ${styles.overlay}`}
          aria-hidden="true"
          onClick={() => {
            setMenuOpen(false);
          }}
        />
      )}

      <aside className={`dashboard-sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <span className={styles.brand}>
            <LogoMark size={32} className={styles.brandMark} />
            Samadhan
          </span>
          <button
            type="button"
            className={`smd-preview-burger ${styles.closeBtn}`}
            aria-label="Close menu"
            onClick={() => {
              setMenuOpen(false);
            }}
          >
            ×
          </button>
        </div>
        <nav aria-label="Preview navigation">
          <div className="sidebar-nav-group">{link('home', 'Home', HOME_ICON)}</div>
          <div className="sidebar-nav-group">
            <div className="sidebar-nav-title">Citizen Tools</div>
            {NAV.map((item) => link(item.id, item.label, item.icon))}
          </div>
        </nav>
        <div className="sidebar-bottom">
          <div className={styles.sidebarUser}>
            <Avatar seed={USER.name} size={32} style={SIDEBAR_AVATAR_STYLE} />
            <div className={styles.column}>
              <span className={styles.sidebarUserName}>{USER.name}</span>
              <span className={styles.sidebarUserRole}>Citizen Account</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="smd-preview-main">
        <header className={styles.topbar}>
          <button
            type="button"
            className={`smd-preview-burger ${styles.menuBtn}`}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen(true);
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <div className={styles.topbarRight}>
            <div className={`smd-desktop ${styles.search}`}>
              <svg
                className={styles.searchIcon}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                aria-label="Search reports (preview)"
                placeholder="Search reports..."
                className={styles.searchInput}
              />
            </div>
            <div className={`smd-desktop ${styles.divider}`} />
            <span className={styles.bell} aria-label="2 unread notifications" role="img">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className={styles.bellDot} />
            </span>
            <div className={styles.topbarUser}>
              <Avatar seed={USER.name} size={36} style={HEADER_AVATAR_STYLE} />
              <div className={`smd-desktop ${styles.column}`}>
                <span className={styles.topbarUserName}>{USER.name}</span>
                <span className={styles.topbarUserRole}>Citizen</span>
              </div>
            </div>
          </div>
        </header>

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
