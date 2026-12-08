// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GeminiKeyCard, type GeminiState } from '@/ui/dashboard/GeminiPanel';
import { ProfileView } from '@/ui/dashboard/ProfileView';
import { apiError, bodyOf, CITIZEN, json, renderInDashboard, sentBody, stubApi } from './support';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const NO_KEY = { enabled: true, key: { configured: false, hint: null, updatedAt: null } };
const NO_USAGE = {
  usage: { totals: { requests: 0, successful: 0, inputTokens: 0, outputTokens: 0, ownKeyRequests: 0 }, recent: [] },
};

function gemini(overrides: Partial<GeminiState> = {}): GeminiState {
  return {
    keyState: NO_KEY,
    setKeyState: vi.fn(),
    usage: NO_USAGE.usage,
    loading: false,
    error: '',
    refresh: vi.fn(() => Promise.resolve()),
    ...overrides,
  };
}

describe('ProfileView', () => {
  it('saves the edited profile and shows the new details', async () => {
    const fetchMock = stubApi({
      'GET /api/ai-key': () => json(NO_KEY),
      'GET /api/usage': () => json(NO_USAGE),
      'PUT /api/profile': (init) => json({ user: { ...CITIZEN, ...(bodyOf(init) as object) } }),
    });
    const user = userEvent.setup();
    renderInDashboard(<ProfileView />);
    await screen.findByText('No Gemini calls yet', { exact: false });

    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    const ward = screen.getByLabelText('Ward / Sector');
    await user.clear(ward);
    await user.type(ward, 'Ward 7');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Profile saved.');
    expect(screen.getByText('Ward 7, Karnataka')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit Profile' })).toBeInTheDocument();
    expect(sentBody(fetchMock, 'PUT /api/profile')).toEqual({
      name: CITIZEN.name,
      ward: 'Ward 7',
      stateRegion: CITIZEN.stateRegion,
      bio: '',
    });
  });

  it('stays in edit mode and shows the error when saving fails', async () => {
    stubApi({
      'GET /api/ai-key': () => json(NO_KEY),
      'GET /api/usage': () => json(NO_USAGE),
      'PUT /api/profile': () => apiError('Name is too short.', 'Use at least two characters.'),
    });
    const user = userEvent.setup();
    renderInDashboard(<ProfileView />);

    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Name is too short. Use at least two characters.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeEnabled();
  });

  it('discards edits on cancel', async () => {
    stubApi({ 'GET /api/ai-key': () => json(NO_KEY), 'GET /api/usage': () => json(NO_USAGE) });
    const user = userEvent.setup();
    renderInDashboard(<ProfileView />);

    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    expect(screen.getByLabelText('Full Name')).toHaveValue(CITIZEN.name);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByLabelText('Full Name')).not.toBeInTheDocument();
  });
});

describe('GeminiKeyCard', () => {
  it('keeps Verify & Save disabled for a blank or whitespace-only key', async () => {
    const user = userEvent.setup();
    render(<GeminiKeyCard gemini={gemini()} />);
    await user.type(screen.getByLabelText('Gemini API key', { selector: 'input' }), '   ');
    expect(screen.getByRole('button', { name: 'Verify & Save' })).toBeDisabled();
  });

  it('shows why Google rejected the key and keeps it out of the saved state', async () => {
    stubApi({ 'PUT /api/ai-key': () => apiError('Google rejected this key.', 'Check it in Google AI Studio.', 422) });
    const state = gemini();
    const user = userEvent.setup();
    render(<GeminiKeyCard gemini={state} />);

    await user.type(screen.getByLabelText('Gemini API key', { selector: 'input' }), 'AIzaBadKey');
    await user.click(screen.getByRole('button', { name: 'Verify & Save' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Google rejected this key. Check it in Google AI Studio.',
    );
    expect(state.setKeyState).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Gemini API key', { selector: 'input' })).toHaveValue('AIzaBadKey');
  });

  it('saves a verified key, clears the field and confirms it', async () => {
    const saved = { enabled: true, key: { configured: true, hint: 'Ab12', updatedAt: '2026-12-01T09:00:00Z' } };
    const fetchMock = stubApi({ 'PUT /api/ai-key': () => json(saved) });
    const state = gemini();
    const user = userEvent.setup();
    render(<GeminiKeyCard gemini={state} />);

    await user.type(screen.getByLabelText('Gemini API key', { selector: 'input' }), 'AIzaGoodKeyAb12');
    await user.click(screen.getByRole('button', { name: 'Verify & Save' }));

    expect(await screen.findByRole('status')).toHaveTextContent(/Key verified with Google/);
    expect(state.setKeyState).toHaveBeenCalledWith(saved);
    expect(screen.getByLabelText('Gemini API key', { selector: 'input' })).toHaveValue('');
    expect(sentBody(fetchMock, 'PUT /api/ai-key')).toEqual({ apiKey: 'AIzaGoodKeyAb12' });
  });

  it('disables the form when personal keys are turned off on the server', () => {
    render(<GeminiKeyCard gemini={gemini({ keyState: { enabled: false, key: null } })} />);
    expect(screen.getByRole('status')).toHaveTextContent('Personal keys are not enabled on this server.');
    expect(screen.getByLabelText('Gemini API key', { selector: 'input' })).toBeDisabled();
  });
});
