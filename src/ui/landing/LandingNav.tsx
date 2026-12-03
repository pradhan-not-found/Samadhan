'use client';

import { useEffect, useState } from 'react';
import { Avatar } from '../brand/Avatar';
import { LogoMark } from '../brand/Logo';
import { useSession } from '../lib/use-session';

/** In-page anchors: every navbar link stays on the landing page and scrolls to its section. */
export const SECTION_LINKS = [
  { href: '#platform', label: 'Report Issue' },
  { href: '#vision', label: 'Track Progress' },
  { href: '#gamification', label: 'Leaderboard' },
] as const;

const PILL = { padding: '0.5rem 1.3rem', fontSize: '0.85rem', borderRadius: '999px' } as const;
const PILL_SM = { padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '999px' } as const;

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
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', position: 'relative' }}>
              <a href="/dashboard" className="btn-hero-dark" style={{ ...PILL, backgroundColor: '#23273b' }}>
                Dashboard
              </a>
              <div
                style={{ position: 'relative', padding: '0.5rem 0' }}
                onMouseEnter={() => {
                  setMenuOpen(true);
                }}
                onMouseLeave={() => {
                  setMenuOpen(false);
                }}
              >
                <button
                  type="button"
                  className="smd-plain-btn"
                  style={{
                    width: 'auto',
                    display: 'grid',
                    borderRadius: '50%',
                    boxShadow: '0 0 0 2px rgba(255,255,255,0.2), 0 4px 6px -1px rgba(0,0,0,0.1)',
                  }}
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
                    <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
                      <div style={{ fontSize: '0.85rem', color: '#0f172a', fontWeight: 600 }}>{user.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{user.email}</div>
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
              <a href="/login" className="btn-hero-dark" style={{ ...PILL, backgroundColor: '#23273b' }}>
                Sign In
              </a>
              <a href="/contact" className="btn-hero-light" style={PILL}>
                Contact Us
              </a>
            </>
          )}
        </div>

        <div className="mobile-actions">
          {user ? (
            <>
              <a href="/dashboard" className="btn-hero-dark" style={PILL_SM}>
                Dashboard
              </a>
              <button
                type="button"
                className="btn-hero-light"
                style={{ ...PILL_SM, cursor: 'pointer', border: 'none' }}
                onClick={() => void logout()}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <a href="/login" className="btn-hero-dark" style={PILL_SM}>
                Sign In
              </a>
              <a href="/contact" className="btn-hero-light" style={PILL_SM}>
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
