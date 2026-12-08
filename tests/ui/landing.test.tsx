// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CookieBanner } from '@/ui/landing/CookieBanner';
import { HeroDashboardPreview } from '@/ui/landing/HeroDashboardPreview';

afterEach(cleanup);

describe('CookieBanner', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows the notice to a first-time visitor', () => {
    render(<CookieBanner />);
    expect(screen.getByRole('region', { name: 'Cookie notice' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy');
  });

  it('hides the notice and remembers the choice when accepted', async () => {
    const user = userEvent.setup();
    render(<CookieBanner />);

    await user.click(screen.getByRole('button', { name: 'Got it' }));

    expect(screen.queryByRole('region', { name: 'Cookie notice' })).not.toBeInTheDocument();
    expect(window.localStorage.getItem('cookie_consent')).toBe('true');
  });

  it('stays hidden on a later visit once accepted', () => {
    window.localStorage.setItem('cookie_consent', 'true');
    render(<CookieBanner />);
    expect(screen.queryByRole('button', { name: 'Got it' })).not.toBeInTheDocument();
  });
});

describe('HeroDashboardPreview', () => {
  it('opens on the home view with Home marked as the current page', () => {
    render(<HeroDashboardPreview />);
    expect(screen.getByRole('heading', { name: /Welcome back, Venkatesh!/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  });

  it('switches the visible view when another tab is chosen', async () => {
    const user = userEvent.setup();
    render(<HeroDashboardPreview />);

    await user.click(screen.getByRole('button', { name: 'Track Report' }));

    expect(screen.getByRole('heading', { name: 'Track an ongoing issue' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Welcome back/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Track Report' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Home' })).not.toHaveAttribute('aria-current');

    await user.click(screen.getByRole('button', { name: 'Leaderboard' }));
    expect(screen.getByRole('heading', { name: 'City Leaderboard' })).toBeInTheDocument();
  });

  it('jumps from the home view to My Reports via View All', async () => {
    const user = userEvent.setup();
    render(<HeroDashboardPreview />);

    await user.click(screen.getByRole('button', { name: 'View All' }));

    expect(screen.getByRole('heading', { name: 'My Reports' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'My Reports' })).toHaveAttribute('aria-current', 'page');
  });

  it('honours the initial tab it is given', () => {
    render(<HeroDashboardPreview initialTab="my-profile" />);
    expect(screen.getByRole('heading', { name: 'My Profile' })).toBeInTheDocument();
  });

  it('opens and closes the mobile menu', async () => {
    const user = userEvent.setup();
    render(<HeroDashboardPreview />);
    const open = screen.getByRole('button', { name: 'Open menu' });
    expect(open).toHaveAttribute('aria-expanded', 'false');

    await user.click(open);
    expect(open).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('button', { name: 'Close menu' }));
    expect(open).toHaveAttribute('aria-expanded', 'false');
  });
});
