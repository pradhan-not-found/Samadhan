'use client';

import { type Dispatch, type SetStateAction } from 'react';
import { Avatar } from '../../brand/Avatar';
import type { SessionUser } from '../../lib/types';
import styles from '../LandingNav.module.css';
import { PILL_DARK, PILL_LIGHT, PILL_SM_DARK, PILL_SM_LIGHT } from './nav-classes';

interface NavActionsProps {
  readonly user: SessionUser | null;
  readonly logout: () => Promise<void>;
}

interface AccountMenuState {
  /** Owned by the navbar so it survives the signed-in/out switch exactly as before. */
  readonly menuOpen: boolean;
  readonly setMenuOpen: Dispatch<SetStateAction<boolean>>;
}

type AccountProps = NavActionsProps & AccountMenuState & { readonly user: SessionUser };

/** Signed-in desktop actions: Dashboard pill plus an avatar that opens the account menu on hover or click. */
function AccountMenu({ user, logout, menuOpen, setMenuOpen }: AccountProps) {
  return (
    <div className={styles.account}>
      <a href="/dashboard" className={PILL_DARK}>
        Dashboard
      </a>
      <div
        className={styles.menuAnchor}
        onMouseEnter={() => {
          setMenuOpen(true);
        }}
        onMouseLeave={() => {
          setMenuOpen(false);
        }}
      >
        <button
          type="button"
          className={`smd-plain-btn ${styles.avatarBtn}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label={`Account menu for ${user.name}`}
          onClick={() => {
            setMenuOpen((open) => !open);
          }}
        >
          <Avatar seed={user.name || user.email} size={28} />
        </button>
        {menuOpen && (
          <div className="smd-profile-menu" role="menu">
            <div className={styles.menuHead}>
              <div className={styles.menuName}>{user.name}</div>
              <div className={styles.menuEmail}>{user.email}</div>
            </div>
            <a href="/dashboard" role="menuitem">
              Dashboard
            </a>
            <button type="button" role="menuitem" onClick={() => void logout()}>
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Desktop navbar actions: the account menu when signed in, Sign In / Contact Us otherwise. */
export function DesktopActions({ user, logout, menuOpen, setMenuOpen }: NavActionsProps & AccountMenuState) {
  return (
    <div className="nav-actions desktop-only">
      {user ? (
        <AccountMenu user={user} logout={logout} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      ) : (
        <>
          <a href="/login" className={PILL_DARK}>
            Sign In
          </a>
          <a href="/contact" className={PILL_LIGHT}>
            Contact Us
          </a>
        </>
      )}
    </div>
  );
}

/** Mobile navbar pills: Dashboard / Logout when signed in, Sign In / Contact Us otherwise. */
export function MobilePills({ user, logout }: NavActionsProps) {
  return user ? (
    <>
      <a href="/dashboard" className={PILL_SM_DARK}>
        Dashboard
      </a>
      <button type="button" className={`${PILL_SM_LIGHT} ${styles.logoutBtn}`} onClick={() => void logout()}>
        Logout
      </button>
    </>
  ) : (
    <>
      <a href="/login" className={PILL_SM_DARK}>
        Sign In
      </a>
      <a href="/contact" className={PILL_SM_LIGHT}>
        Contact Us
      </a>
    </>
  );
}

/** Mobile burger that toggles the section links; shows a cross while they are open. */
export function MobileMenuButton({ open, onToggle }: { readonly open: boolean; readonly onToggle: () => void }) {
  return (
    <button
      type="button"
      className="mobile-menu-btn"
      aria-label={open ? 'Close menu' : 'Open menu'}
      aria-expanded={open}
      aria-controls="primary-links"
      onClick={onToggle}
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
        {open ? (
          <>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </>
        ) : (
          <path d="M3 12h18M3 6h18M3 18h18" />
        )}
      </svg>
    </button>
  );
}
