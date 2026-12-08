// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContactForm } from '@/ui/auth/ContactForm';
import { apiError, deferred, json, sentBody, stubApi } from './support';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function fillAndSend(user: UserEvent) {
  await user.type(screen.getByLabelText('Full Name'), 'Asha Rao');
  await user.type(screen.getByLabelText('Email address'), 'asha@example.in');
  await user.type(screen.getByLabelText('Your Message'), 'The streetlight has been out for a week.');
  await user.click(screen.getByRole('button', { name: 'Send Message' }));
}

describe('ContactForm', () => {
  it('shows a sending state, then the reference number, and clears the form', async () => {
    const pending = deferred<Response>();
    const fetchMock = stubApi({ 'POST /api/contact': () => pending.promise });
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillAndSend(user);

    expect(screen.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    pending.resolve(json({ reference: 'MSG-42' }));

    expect(await screen.findByText('Message sent. Your reference is MSG-42.')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toHaveValue('');
    expect(screen.getByLabelText('Your Message')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Send Message' })).toBeEnabled();
    expect(sentBody(fetchMock, 'POST /api/contact')).toEqual({
      name: 'Asha Rao',
      email: 'asha@example.in',
      message: 'The streetlight has been out for a week.',
    });
  });

  it('keeps what was typed and shows the error when sending fails', async () => {
    stubApi({ 'POST /api/contact': () => apiError('Too many messages.', 'Wait a minute and try again.', 429) });
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillAndSend(user);

    expect(await screen.findByText('Too many messages. Wait a minute and try again.')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toHaveValue('Asha Rao');
    expect(screen.queryByText(/Message sent/)).not.toBeInTheDocument();
  });
});
