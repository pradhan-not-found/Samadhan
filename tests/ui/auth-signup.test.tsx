// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SignupForm } from '@/ui/auth/SignupForm';
import { apiError, json, sentBody, stubApi } from './support';

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router, useSearchParams: () => new URLSearchParams() }));

beforeEach(() => {
  router.push.mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function fillForm(user: UserEvent) {
  await user.type(screen.getByLabelText(/First Name/), 'Asha');
  await user.type(screen.getByLabelText(/Last Name/), 'Rao');
  await user.type(screen.getByLabelText(/^Email/), 'asha@pwd.gov.in');
  await user.type(screen.getByLabelText(/^Password/), 'secret123');
  await user.selectOptions(screen.getByLabelText(/State \/ Region/), 'Karnataka');
  await user.type(screen.getByLabelText(/Ward \/ Sector/), 'Ward 12');
}

describe('SignupForm', () => {
  it('selects Citizen by default and switches the role when Department Admin is chosen', async () => {
    const user = userEvent.setup();
    render(<SignupForm />);
    const citizen = screen.getByRole('radio', { name: 'Citizen' });
    const admin = screen.getByRole('radio', { name: 'Department Admin' });
    expect(citizen).toBeChecked();
    expect(screen.queryByText(/approved by the Samadhan team/)).not.toBeInTheDocument();

    await user.click(admin);

    expect(admin).toBeChecked();
    expect(citizen).not.toBeChecked();
    expect(screen.getByText(/approved by the Samadhan team/)).toBeInTheDocument();
  });

  it('blocks submission and flags the empty required fields', async () => {
    const fetchMock = stubApi({});
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.click(screen.getByRole('button', { name: 'Continue >' }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/First Name/)).toBeInvalid();
    expect(screen.getByLabelText(/State \/ Region/)).toBeInvalid();
  });

  it('tells the user the password rule and enforces an eight-character minimum', () => {
    render(<SignupForm />);
    const password = screen.getByLabelText(/^Password/);
    expect(password).toHaveAccessibleDescription('At least 8 characters, including a letter and a number.');
    expect(password).toHaveAttribute('minLength', '8');
    expect(password).toBeRequired();
  });

  it('tracks how much of the form has been completed', async () => {
    const user = userEvent.setup();
    render(<SignupForm />);
    const progress = screen.getByRole('progressbar', { name: 'Form completion' });
    expect(progress).toHaveAttribute('aria-valuenow', '0');

    await user.type(screen.getByLabelText(/First Name/), 'Asha');
    await user.type(screen.getByLabelText(/Last Name/), 'Rao');

    expect(progress).toHaveAttribute('aria-valuenow', '33');
  });

  it('creates the account with the chosen role and opens the dashboard', async () => {
    const fetchMock = stubApi({ 'POST /api/auth/signup': () => json({ user: { id: 'u1' } }, 201) });
    const user = userEvent.setup();
    render(<SignupForm />);
    await fillForm(user);

    await user.click(screen.getByRole('button', { name: 'Continue >' }));

    await vi.waitFor(() => {
      expect(router.push).toHaveBeenCalledWith('/dashboard');
    });
    expect(sentBody(fetchMock, 'POST /api/auth/signup')).toEqual({
      name: 'Asha Rao',
      email: 'asha@pwd.gov.in',
      password: 'secret123',
      stateRegion: 'Karnataka',
      ward: 'Ward 12',
      role: 'citizen',
    });
  });

  it('explains when an admin sign-up is refused because the email is not approved', async () => {
    const fetchMock = stubApi({
      'POST /api/auth/signup': () =>
        apiError(
          'This email is not approved for Department Admin.',
          'Sign up as a citizen or ask the Samadhan team.',
          403,
        ),
    });
    const user = userEvent.setup();
    render(<SignupForm />);
    await fillForm(user);
    await user.click(screen.getByRole('radio', { name: 'Department Admin' }));

    await user.click(screen.getByRole('button', { name: 'Continue >' }));

    expect(await screen.findByText(/not approved for Department Admin/)).toBeInTheDocument();
    expect(sentBody(fetchMock, 'POST /api/auth/signup')).toMatchObject({ role: 'admin' });
    expect(router.push).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Continue >' })).toBeEnabled();
  });
});
