'use client';

import { type ReactNode } from 'react';
import { Avatar } from '../../brand/Avatar';
import { LogoMark } from '../../brand/Logo';
import { type PreviewTab, USER } from './preview-data';
import { NAV } from './preview-nav';
import styles from './preview.module.css';

const HOME_ICON = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

interface SidebarLinkProps {
  readonly id: PreviewTab;
  readonly label: string;
  readonly icon: ReactNode;
  readonly tab: PreviewTab;
  readonly onSelect: (id: PreviewTab) => void;
}

/** One sidebar button; the current screen is marked active and `aria-current`. */
function SidebarLink({ id, label, icon, tab, onSelect }: SidebarLinkProps) {
  return (
    <button
      type="button"
      className={`sidebar-link smd-plain-btn ${tab === id ? 'active' : ''}`}
      aria-current={tab === id ? 'page' : undefined}
      onClick={() => {
        onSelect(id);
      }}
    >
      {icon}
      {label}
    </button>
  );
}

interface PreviewSidebarProps {
  readonly tab: PreviewTab;
  readonly menuOpen: boolean;
  readonly onSelect: (id: PreviewTab) => void;
  readonly onClose: () => void;
}

/** Preview sidebar: brand, screen navigation and the signed-in user. */
export function PreviewSidebar({ tab, menuOpen, onSelect, onClose }: PreviewSidebarProps) {
  return (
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
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <nav aria-label="Preview navigation">
        <div className="sidebar-nav-group">
          <SidebarLink id="home" label="Home" icon={HOME_ICON} tab={tab} onSelect={onSelect} />
        </div>
        <div className="sidebar-nav-group">
          <div className="sidebar-nav-title">Citizen Tools</div>
          {NAV.map((item) => (
            <SidebarLink key={item.id} id={item.id} label={item.label} icon={item.icon} tab={tab} onSelect={onSelect} />
          ))}
        </div>
      </nav>
      <div className="sidebar-bottom">
        <div className={styles.sidebarUser}>
          <Avatar seed={USER.name} size={32} className={styles.sidebarAvatar} />
          <div className={styles.column}>
            <span className={styles.sidebarUserName}>{USER.name}</span>
            <span className={styles.sidebarUserRole}>Citizen Account</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
