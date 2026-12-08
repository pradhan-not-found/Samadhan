// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from '@/ui/auth/LoginForm';
import { PasswordInput } from '@/ui/auth/PasswordInput';
import { apiError, deferred, json, sentBody, stubApi } from './support';

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router, useSearchParams: () => new URLSearchParams() }));

beforeEach(() => {
  router.push.mockClear();
  router.refresh.mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), 'asha@example.in');
  await user.type(screen.getByLabelText('Password'), 'secret123');
  await user.click(screen.getByRole('button', { name: 'Sign In' }));
}

describe('LoginForm', () => {
  it('posts the typed credentials and sends the user to the dashboard on success', async () => {
    const fetchMock = stubApi({ 'POST /api/auth/login': () => json({ user: { id: 'u1' } }) });
    render(<LoginForm />);
    await fillAndSubmit();

    await vi.waitFor(() => {
      expect(router.push).toHaveBeenCalledWith('/dashboard');
    });
    expect(router.refresh).toHaveBeenCalled();
    expect(sentBody(fetchMock, 'POST /api/auth/login')).toEqual({ email: 'asha@example.in', password: 'secret123' });
  });

  it("shows the server's error message and recovery hint when sign-in is rejected", async () => {
    stubApi({ 'POST /api/auth/login': () => apiError('Invalid email or password.', 'Check and try again.', 401) });
    render(<LoginForm />);
    await fillAndSubmit();

    expect(await screen.findByText('Invalid email or password. Check and try again.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeEnabled();
    expect(router.push).not.toHaveBeenCalled();
  });

  it('disables the submit button and says it is signing in while the request is in flight', async () => {
    const pending = deferred<Response>();
    stubApi({ 'POST /api/auth/login': () => pending.promise });
    render(<LoginForm />);
    await fillAndSubmit();

    expect(screen.getByRole('button', { name: 'Signing in…' })).toBeDisabled();
    pending.resolve(json({}));
    await vi.waitFor(() => {
      expect(router.push).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('reports a network failure in plain words', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('offline'))),
    );
    render(<LoginForm />);
    await fillAndSubmit();

    expect(
      await screen.findByText('Could not reach Samadhan. Check your connection and try again.'),
    ).toBeInTheDocument();
  });
});

describe('PasswordInput', () => {
  function renderInput() {
    render(
      <>
        <label htmlFor="pw">Password</label>
        <PasswordInput
          id="pw"
          value="hunter22"
          onChange={vi.fn()}
          autoComplete="current-password"
          placeholder=""
          inputClassName=""
          groupClassName=""
        />
      </>,
    );
  }

  it('starts hidden and reveals the password when the toggle is pressed', async () => {
    const user = userEvent.setup();
    renderInput();
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Show password' }));

    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Hide password' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('hides the password again on a second press', async () => {
    const user = userEvent.setup();
    renderInput();
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    await user.click(screen.getByRole('button', { name: 'Hide password' }));

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute('aria-pressed', 'false');
  });
});
