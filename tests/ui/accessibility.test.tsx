// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from '@/ui/auth/LoginForm';
import { SignupForm } from '@/ui/auth/SignupForm';
import { GeminiKeyCard, GeminiUsageSummary, type GeminiState } from '@/ui/dashboard/GeminiPanel';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(cleanup);

/** Runs axe-core against the rendered markup and returns the violated rule ids. */
async function violations(ui: ReactElement): Promise<string[]> {
  const { container } = render(ui);
  // Colour contrast needs real layout, which jsdom does not compute.
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  return results.violations.map((violation) => `${violation.id}: ${violation.nodes.length.toString()}`);
}

function gemini(overrides: Partial<GeminiState> = {}): GeminiState {
  return {
    keyState: { enabled: true, key: { configured: false, hint: null, updatedAt: null } },
    setKeyState: vi.fn(),
    usage: {
      totals: { requests: 4, successful: 3, inputTokens: 1200, outputTokens: 400, ownKeyRequests: 4 },
      recent: [],
    },
    loading: false,
    error: '',
    refresh: vi.fn(() => Promise.resolve()),
    ...overrides,
  };
}

describe('accessibility (axe-core)', () => {
  it('sign-in form has no violations', async () => {
    expect(await violations(<LoginForm />)).toEqual([]);
  });

  it('sign-up form has no violations', async () => {
    expect(await violations(<SignupForm />)).toEqual([]);
  });

  it('Gemini key and usage panels have no violations', async () => {
    expect(
      await violations(
        <main>
          <GeminiUsageSummary gemini={gemini()} />
          <GeminiKeyCard gemini={gemini()} />
        </main>,
      ),
    ).toEqual([]);
  });
});

describe('keyboard and screen-reader behaviour', () => {
  it('labels every sign-in field and toggles password visibility by keyboard', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    const password = screen.getByLabelText('Password');
    expect(screen.getByLabelText('Email')).toBeRequired();
    expect(password).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument();
  });

  it('keeps the key form disabled until a key is typed', async () => {
    const user = userEvent.setup();
    render(<GeminiKeyCard gemini={gemini()} />);
    const save = screen.getByRole('button', { name: 'Verify & Save' });
    expect(save).toBeDisabled();
    await user.type(screen.getByPlaceholderText(/Paste your key/), 'AIzaExampleKey');
    expect(save).toBeEnabled();
  });

  it('summarises usage in words for screen readers', () => {
    render(<GeminiUsageSummary gemini={gemini()} />);
    expect(screen.getByRole('img', { name: '1,200 input tokens and 400 output tokens' })).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('shows the saved key only by its last four characters', () => {
    const saved = gemini({
      keyState: { enabled: true, key: { configured: true, hint: 'x9Q2', updatedAt: '2026-12-03T10:00:00Z' } },
    });
    render(<GeminiUsageSummary gemini={saved} />);
    expect(screen.getByText('Key ••x9Q2')).toBeInTheDocument();
  });
});
