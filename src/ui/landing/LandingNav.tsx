'use client';

import { useState } from 'react';
import { LogoMark } from '../brand/Logo';
import { useSession } from '../lib/use-session';
import { DesktopActions, MobileMenuButton, MobilePills } from './nav/NavActions';
import { useScrolled } from './use-scrolled';

/** In-page anchors: every navbar link stays on the landing page and scrolls to its section. */
const SECTION_LINKS = [
  { href: '#platform', label: 'Report Issue' },
  { href: '#vision', label: 'Track Progress' },
  { href: '#gamification', label: 'Leaderboard' },
] as const;

/** Original flat navbar, now driven by the server session instead of a browser-side SDK. */
export function LandingNav() {
  const { user, logout } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useScrolled(20);
  const [menuOpen, setMenuOpen] = useState(false);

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

        <DesktopActions user={user} logout={logout} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

        <div className="mobile-actions">
          <MobilePills user={user} logout={logout} />
          <MobileMenuButton
            open={mobileOpen}
            onToggle={() => {
              setMobileOpen((open) => !open);
            }}
          />
        </div>
      </div>
    </nav>
  );
}
