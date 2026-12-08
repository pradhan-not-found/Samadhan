'use client';

import { AvatarCircle } from '../brand/Avatar';
import { LogoMark } from '../brand/Logo';
import type { SessionUser } from '../lib/types';
import styles from './DashboardApp.module.css';
import {
  ADMIN_AI_NAV,
  ADMIN_TRIAGE_NAV,
  CITIZEN_NAV,
  GROUP_CHEVRON,
  LOGOUT_ICON,
  MENU_ICON,
  type NavItem,
} from './dashboard-nav';

interface NavProps {
  readonly tab: string;
  readonly navigate: (id: string) => void;
}

function NavLink({ item, tab, navigate }: NavProps & { readonly item: NavItem }) {
  return (
    <button
      type="button"
      className={`sidebar-link smd-plain-btn ${tab === item.id ? 'active' : ''}`}
      aria-current={tab === item.id ? 'page' : undefined}
      onClick={() => {
        navigate(item.id);
      }}
    >
      {item.icon}
      {item.label}
    </button>
  );
}

function NavGroup({ title, items, ...nav }: NavProps & { readonly title: string; readonly items: readonly NavItem[] }) {
  return (
    <div className="sidebar-nav-group" role="group" aria-label={title}>
      <div className="sidebar-nav-title">
        {title}
        {GROUP_CHEVRON}
      </div>
      {items.map((item) => (
        <NavLink key={item.id} item={item} {...nav} />
      ))}
    </div>
  );
}

/** The phone-width brand bar with the menu button, and the overlay behind the open sidebar. */
export function MobileHeader({
  mobileOpen,
  setMobileOpen,
}: {
  readonly mobileOpen: boolean;
  readonly setMobileOpen: (open: boolean) => void;
}) {
  return (
    <>
      <div className={`mobile-header ${styles.mobileHeader}`}>
        <div className={styles.mobileBrand}>
          <LogoMark size={28} />
          Samadhan
        </div>
        <button
          type="button"
          onClick={() => {
            setMobileOpen(true);
          }}
          aria-label="Open navigation"
          aria-expanded={mobileOpen}
          aria-controls="dashboard-sidebar"
          className={styles.menuButton}
        >
          {MENU_ICON}
        </button>
      </div>
      <div
        className={`sidebar-overlay ${mobileOpen ? 'active' : ''}`}
        aria-hidden="true"
        onClick={() => {
          setMobileOpen(false);
        }}
      />
    </>
  );
}

function UserRow({
  user,
  navigate,
  logout,
}: {
  readonly user: SessionUser;
  readonly navigate: (id: string) => void;
  readonly logout: () => Promise<void>;
}) {
  return (
    <div className={styles.userRow}>
      <button
        type="button"
        className={`smd-plain-btn ${styles.profileButton}`}
        onClick={() => {
          navigate('profile');
        }}
      >
        <AvatarCircle seed={user.name || user.email} size={32} />
        <span className={styles.userText}>
          <span className={styles.userName}>{user.name}</span>
          <span className={styles.userRole}>{user.role === 'admin' ? 'Administrator' : 'Citizen'}</span>
        </span>
        <span className="sr-only">, open my profile</span>
      </button>
      <button
        type="button"
        onClick={() => void logout()}
        title="Sign Out"
        aria-label="Sign out"
        className={styles.logoutButton}
      >
        {LOGOUT_ICON}
      </button>
    </div>
  );
}

/** The role-aware sidebar: brand, navigation groups and the signed-in user's row. */
export function DashboardSidebar({
  user,
  mobileOpen,
  logout,
  ...nav
}: NavProps & {
  readonly user: SessionUser;
  readonly mobileOpen: boolean;
  readonly logout: () => Promise<void>;
}) {
  return (
    <aside id="dashboard-sidebar" className={`dashboard-sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-header">
        <div className={styles.brand}>
          <LogoMark size={32} />
          Samadhan
        </div>
      </div>
      <nav aria-label="Dashboard">
        {user.role === 'admin' ? (
          <>
            <NavGroup title="Triage & Analytics" items={ADMIN_TRIAGE_NAV} {...nav} />
            <NavGroup title="AI Platform" items={ADMIN_AI_NAV} {...nav} />
          </>
        ) : (
          <NavGroup title="Citizen Tools" items={CITIZEN_NAV} {...nav} />
        )}
      </nav>
      <div className="sidebar-bottom">
        <UserRow user={user} navigate={nav.navigate} logout={logout} />
      </div>
    </aside>
  );
}
