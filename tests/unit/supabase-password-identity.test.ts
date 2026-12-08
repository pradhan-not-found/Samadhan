import { afterEach, describe, expect, it, vi } from 'vitest';
import { SupabasePasswordIdentityProvider } from '@/infrastructure/supabase/supabase-password-identity';
import { AppError } from '@/shared/errors/app-error';
import { fakeSupabase } from '../support/fake-supabase';

const URL_BASE = 'https://project.supabase.example';
const ANON_KEY = 'anon-test-key';
const CREDENTIALS = { email: 'Asha@Example.com', password: 'correct horse battery staple' };

function setup() {
  const fake = fakeSupabase();
  return { fake, provider: new SupabasePasswordIdentityProvider(fake.client, URL_BASE, ANON_KEY) };
}

/** Stubs `fetch` with a single response and returns the mock to inspect the request. */
function stubFetch(status: number, body: unknown) {
  const fetchMock = vi.fn((_url: URL, _init: RequestInit) =>
    Promise.resolve(new Response(JSON.stringify(body), { status })),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function rejection(promise: Promise<unknown>): Promise<AppError> {
  const error = await promise.catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(AppError);
  return error as AppError;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Supabase password identity: registration', () => {
  it('creates a confirmed user through the admin API and returns a normalised identity', async () => {
    const { fake, provider } = setup();
    fake.createUser.mockResolvedValue({ data: { user: { id: 'u-1', email: 'Asha@Example.com' } }, error: null });
    await expect(provider.register(CREDENTIALS, 'Asha')).resolves.toEqual({
      id: 'u-1',
      email: 'asha@example.com',
      name: 'Asha',
    });
    expect(fake.createUser).toHaveBeenCalledWith({
      email: CREDENTIALS.email,
      password: CREDENTIALS.password,
      email_confirm: true,
      user_metadata: { full_name: 'Asha' },
    });
  });

  it('falls back to the submitted email when Supabase omits it', async () => {
    const { fake, provider } = setup();
    fake.createUser.mockResolvedValue({ data: { user: { id: 'u-1' } }, error: null });
    await expect(provider.register(CREDENTIALS, 'Asha')).resolves.toMatchObject({ email: 'asha@example.com' });
  });

  it.each(['A user with this email address has already been registered', 'User exists'])(
    'turns "%s" into a sign-in-instead conflict',
    async (message) => {
      const { fake, provider } = setup();
      fake.createUser.mockResolvedValue({ data: { user: null }, error: { message } });
      const error = await rejection(provider.register(CREDENTIALS, 'Asha'));
      expect(error).toMatchObject({ code: 'CONFLICT', httpStatus: 409 });
      expect(error.userMessage).toMatch(/sign in instead/);
    },
  );

  it('asks for a stronger password when Supabase rejects it', async () => {
    const { fake, provider } = setup();
    fake.createUser.mockResolvedValue({ data: { user: null }, error: { message: 'Password should be at least 8' } });
    const error = await rejection(provider.register(CREDENTIALS, 'Asha'));
    expect(error).toMatchObject({ code: 'INVALID_INPUT', recovery: 'Choose a stronger password.' });
  });

  it('reports any other failure as a retryable outage', async () => {
    const { fake, provider } = setup();
    fake.createUser.mockResolvedValue({ data: { user: null }, error: { message: 'Database error' } });
    const error = await rejection(provider.register(CREDENTIALS, 'Asha'));
    expect(error).toMatchObject({ code: 'PROVIDER_ERROR', httpStatus: 503, retryable: true });
    expect(error.internalDetail).toContain('Database error');
  });
});

describe('Supabase password identity: sign-in', () => {
  it('posts the password grant with the anon key and maps the returned user', async () => {
    const fetchMock = stubFetch(200, {
      access_token: 'ignored',
      user: { id: 'u-1', email: 'Asha@Example.com', user_metadata: { full_name: 'Asha Rao', avatar: 'x' } },
    });
    const { provider } = setup();
    await expect(provider.authenticate(CREDENTIALS)).resolves.toEqual({
      id: 'u-1',
      email: 'asha@example.com',
      name: 'Asha Rao',
    });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(String(url)).toBe(`${URL_BASE}/auth/v1/token?grant_type=password`);
    expect(init).toMatchObject({ method: 'POST', cache: 'no-store', headers: { apikey: ANON_KEY } });
    expect(typeof init?.body === 'string' ? JSON.parse(init.body) : null).toEqual(CREDENTIALS);
  });

  it('derives a display name from the email when the profile has none', async () => {
    stubFetch(200, { user: { id: 'u-1', email: 'asha@example.com' } });
    await expect(setup().provider.authenticate(CREDENTIALS)).resolves.toMatchObject({ name: 'asha' });
  });

  it('caps an overlong display name at 80 characters', async () => {
    stubFetch(200, { user: { id: 'u-1', email: 'asha@example.com', user_metadata: { full_name: 'A'.repeat(200) } } });
    const identity = await setup().provider.authenticate(CREDENTIALS);
    expect(identity?.name).toHaveLength(80);
  });

  it.each([400, 401])('treats HTTP %i as wrong credentials, not an error', async (status) => {
    stubFetch(status, { error: 'invalid_grant' });
    await expect(setup().provider.authenticate(CREDENTIALS)).resolves.toBeNull();
  });

  it.each([429, 500, 503])('reports HTTP %i as a retryable outage', async (status) => {
    stubFetch(status, {});
    const error = await rejection(setup().provider.authenticate(CREDENTIALS));
    expect(error).toMatchObject({ code: 'PROVIDER_ERROR', httpStatus: 503 });
    expect(error.internalDetail).toContain(String(status));
  });

  it.each([
    ['no user', { access_token: 'x' }],
    ['an invalid email', { user: { id: 'u-1', email: 'not-an-email' } }],
    ['an empty id', { user: { id: '', email: 'asha@example.com' } }],
  ])('refuses a success body with %s', async (_case, body) => {
    stubFetch(200, body);
    const error = await rejection(setup().provider.authenticate(CREDENTIALS));
    expect(error.internalDetail).toMatch(/unexpected body/);
  });
});
