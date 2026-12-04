'use client';

import { type CSSProperties, type ReactNode } from 'react';
import { Avatar } from '../../brand/Avatar';
import { ReportArt } from '../ReportArt';
import { type PreviewTab, USER, REPORTS, LEADERS, CategoryGlyph, StatusPill, StatTile } from './preview-data';
import styles from './preview.module.css';
import { NAV_GLYPHS } from '../../brand/nav-glyphs';

/** The five demo screens of the landing-page dashboard preview. */

const LEADER_AVATAR_STYLE: CSSProperties = {
  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  border: '2px solid rgba(255,255,255,0.8)',
};
const PROFILE_AVATAR_STYLE: CSSProperties = {
  boxShadow: '0 8px 32px rgba(99,102,241,0.3)',
  border: '3px solid rgba(255,255,255,0.9)',
  outline: '2px solid rgba(99,102,241,0.15)',
};
const SCROLL_CLASS = `smd-preview-scroll ${styles.scroll}`;
const CARD_CLIP_CLASS = `${styles.card} ${styles.clip}`;

export function HomeView({ onViewAll }: { readonly onViewAll: () => void }) {
  return (
    <div className={SCROLL_CLASS}>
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
    </div>
  );
}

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

export function LeaderboardPreview() {
  return (
    <div className={SCROLL_CLASS}>
      <h3 className={styles.pageTitle}>City Leaderboard</h3>
      <div className={CARD_CLIP_CLASS}>
        <div className={styles.leaderHead}>
          <div>RANK</div>
          <div>CITIZEN</div>
          <div className={styles.alignRight}>SCORE</div>
        </div>
        {LEADERS.map((leader) => {
          const isYou = leader.name === USER.name;
          return (
            <div key={leader.rank} className={`${styles.leaderRow} ${isYou ? styles.leaderRowYou : ''}`}>
              <div className={`${styles.leaderRank} ${leader.rank <= 3 ? styles.leaderRankTop : ''}`}>
                #{leader.rank}
              </div>
              <div className={styles.leaderCitizen}>
                <Avatar seed={leader.name} size={32} style={LEADER_AVATAR_STYLE} />
                <div className={styles.leaderName}>
                  {leader.name} {isYou && '(You)'}
                </div>
              </div>
              <div className={styles.leaderScore}>{leader.score}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProfilePreview() {
  return (
    <div className={SCROLL_CLASS}>
      <h3 className={styles.pageTitle}>My Profile</h3>
      <div className={`${styles.card} ${styles.profileCard}`}>
        <Avatar seed={USER.name} size={120} style={PROFILE_AVATAR_STYLE} />
        <div>
          <h4 className={styles.profileName}>{USER.name}</h4>
          <div className={styles.muted}>{USER.email}</div>
          <a href="/login" className={styles.profileEdit}>
            Edit Profile
          </a>
        </div>
      </div>
    </div>
  );
}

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
