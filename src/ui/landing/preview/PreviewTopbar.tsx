'use client';

import { Avatar } from '../../brand/Avatar';
import { USER } from './preview-data';
import styles from './preview.module.css';

/** Preview header: burger button, search, notifications bell and the signed-in user. */
export function PreviewTopbar({
  menuOpen,
  onOpenMenu,
}: {
  readonly menuOpen: boolean;
  readonly onOpenMenu: () => void;
}) {
  return (
    <header className={styles.topbar}>
      <button
        type="button"
        className={`smd-preview-burger ${styles.menuBtn}`}
        aria-label="Open menu"
        aria-expanded={menuOpen}
        onClick={onOpenMenu}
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
          <Avatar seed={USER.name} size={36} className={styles.headerAvatar} />
          <div className={`smd-desktop ${styles.column}`}>
            <span className={styles.topbarUserName}>{USER.name}</span>
            <span className={styles.topbarUserRole}>Citizen</span>
          </div>
        </div>
      </div>
    </header>
  );
}
