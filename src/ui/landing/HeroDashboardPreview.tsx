'use client';

import { useState, type ReactNode } from 'react';
import { Avatar } from '../brand/Avatar';
import { LogoMark } from '../brand/Logo';
import { type PreviewTab, USER } from './preview/preview-data';
import { HomeView, MyReportsView, TrackView, LeaderboardPreview, ProfilePreview, NAV } from './preview/preview-views';

export type { PreviewTab } from './preview/preview-data';

/**
 * Interactive preview of the citizen dashboard shown on the landing page (the original
 * `DashboardUI`), now fully coded: SVG logo, CSS avatars and vector report scenes.
 * It is a static, illustrative preview for the landing page; the real dashboard is at /dashboard
 * and is only reachable after email sign-in.
 */

const HOME_ICON = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

/** A single dashboard screen without the app chrome (sidebar, header), for floating cards. */
export function DashboardPanel({ view }: { readonly view: 'my-reports' | 'leaderboard' }) {
  return (
    <div className="dashboard-layout theme-light" style={{ height: '100%', display: 'block', overflow: 'hidden' }}>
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
      className="dashboard-layout theme-light smd-preview"
      style={
        variant === 'window'
          ? { height: '100%', overflow: 'hidden', position: 'relative' }
          : {
              height: '700px',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid var(--border-medium)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
              position: 'relative',
            }
      }
    >
      {menuOpen && (
        <div
          className="smd-preview-overlay"
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 140 }}
          onClick={() => {
            setMenuOpen(false);
          }}
        />
      )}

      <aside className={`dashboard-sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
            <LogoMark size={32} style={{ color: '#111' }} />
            Samadhan
          </span>
          <button
            type="button"
            className="smd-preview-burger"
            aria-label="Close menu"
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: 'var(--text-main)',
              marginLeft: 'auto',
            }}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingTop: '1rem' }}>
            <Avatar seed={USER.name} size={32} style={{ border: '2px solid rgba(99,102,241,0.35)' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }}>{USER.name}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Citizen Account</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="smd-preview-main">
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 2rem',
            borderBottom: '1px solid var(--border-light)',
            backgroundColor: 'white',
          }}
        >
          <button
            type="button"
            className="smd-preview-burger"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#111', padding: '0.5rem' }}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginLeft: 'auto' }}>
            <div style={{ position: 'relative', width: '280px' }} className="smd-desktop">
              <svg
                style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-faint)',
                }}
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
                style={{
                  width: '100%',
                  padding: '0.65rem 1rem 0.65rem 2.8rem',
                  borderRadius: '100px',
                  border: '1px solid var(--border-medium)',
                  backgroundColor: 'var(--bg-main)',
                  fontSize: '0.9rem',
                }}
              />
            </div>
            <div
              style={{ height: '28px', width: '1px', backgroundColor: 'var(--border-light)' }}
              className="smd-desktop"
            />
            <span
              style={{ position: 'relative', color: 'var(--text-muted)', display: 'inline-flex' }}
              aria-label="2 unread notifications"
              role="img"
            >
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
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#ef4444',
                  borderRadius: '50%',
                }}
              />
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '0.5rem' }}>
              <Avatar
                seed={USER.name}
                size={36}
                style={{ boxShadow: '0 2px 8px rgba(99,102,241,0.25)', border: '2px solid rgba(255,255,255,0.7)' }}
              />
              <div className="smd-desktop" style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#111', lineHeight: 1.2 }}>
                  {USER.name}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Citizen</span>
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
