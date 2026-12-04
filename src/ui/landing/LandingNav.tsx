'use client';

import { useEffect, useState } from 'react';
import { Avatar } from '../brand/Avatar';
import { LogoMark } from '../brand/Logo';
import { useSession } from '../lib/use-session';
import styles from './LandingNav.module.css';

/** In-page anchors: every navbar link stays on the landing page and scrolls to its section. */
const SECTION_LINKS = [
  { href: '#platform', label: 'Report Issue' },
  { href: '#vision', label: 'Track Progress' },
  { href: '#gamification', label: 'Leaderboard' },
] as const;

const PILL_DARK = `btn-hero-dark ${styles.pill} ${styles.pillDark}`;
const PILL_LIGHT = `btn-hero-light ${styles.pill}`;
const PILL_SM_DARK = `btn-hero-dark ${styles.pillSm}`;
const PILL_SM_LIGHT = `btn-hero-light ${styles.pillSm}`;

/** Original flat navbar, now driven by the server session instead of a browser-side SDK. */
export function LandingNav() {
  const { user, logout } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <nav className={`navbar-flat ${scrolled ? 'scrolled' : ''}`} aria-label="Main">
      <div className={`navbar-inner ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="nav-logo-container">
          <a
            href="#top"
            className="logo"
            aria-label="Samadhan, back to top"
            onClick={() => {
              setMobileOpen(false);
            }}
          >
            <LogoMark size={28} className="nav-logo" />
            Samadhan
          </a>
        </div>

        <div id="primary-links" className={`nav-links-center ${mobileOpen ? 'show' : ''}`}>
          {SECTION_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => {
                setMobileOpen(false);
              }}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="nav-actions desktop-only">
          {user ? (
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

        <div className="mobile-actions">
          {user ? (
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
          )}
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="primary-links"
            onClick={() => {
              setMobileOpen((open) => !open);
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
              {mobileOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <path d="M3 12h18M3 6h18M3 18h18" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
}
