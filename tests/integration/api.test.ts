import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GET as health } from '@/app/api/health/route';
import { POST as login } from '@/app/api/auth/login/route';
import { GET as session } from '@/app/api/auth/session/route';
import { GET as aiKey } from '@/app/api/ai-key/route';
import { GET as usage } from '@/app/api/usage/route';
import { resetRuntimeServicesForTests } from '@/infrastructure/composition/service-factory';

const ORIGIN = 'http://localhost:3000';
/** Next 16 passes `params` that resolve to undefined on static routes; handlers must cope. */
const STATIC_ROUTE = { params: Promise.resolve(undefined) };

function jsonRequest(path: string, body: unknown, origin = ORIGIN) {
  return new Request(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, Host: 'localhost:3000' },
    body: JSON.stringify(body),
  });
}

describe('API route handlers (no Supabase configured)', () => {
  const saved = { ...process.env };

  beforeEach(() => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    process.env.SESSION_SECRET = 'integration-test-session-secret-0123456789';
    resetRuntimeServicesForTests();
  });

  afterEach(() => {
    process.env = { ...saved };
    resetRuntimeServicesForTests();
  });

  it('health responds, reports the database and is never cached', async () => {
    const response = await health();
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const body = (await response.json()) as { status: string; database: { ok: boolean } };
    expect(body.database.ok).toBe(true);
    expect(body.status).toBe('ok');
  });

  it('session returns user: null for anonymous visitors', async () => {
    const response = await session(new Request(`${ORIGIN}/api/auth/session`), STATIC_ROUTE);
    expect(await response.json()).toEqual({ user: null });
  });

  it('refuses sign-in honestly when Supabase Auth is not configured', async () => {
    const response = await login(
      jsonRequest('/api/auth/login', { email: 'a@b.co', password: 'secret123' }),
      STATIC_ROUTE,
    );
    expect(response.status).toBe(503);
  });

  it('rejects cross-origin writes before touching credentials', async () => {
    const response = await login(
      jsonRequest('/api/auth/login', { email: 'a@b.co', password: 'secret123' }, 'https://evil.example'),
      STATIC_ROUTE,
    );
    expect(response.status).toBe(403);
  });

  it('validates input with a friendly message', async () => {
    const response = await login(jsonRequest('/api/auth/login', { email: 'not-an-email', password: '' }), STATIC_ROUTE);
    expect(response.status).toBe(400);
    const body = (await response.json()) as { error: { code: string } };
    expect(body.error.code).toBe('INVALID_INPUT');
  });

  it('keeps API keys and usage behind authentication', async () => {
    expect((await aiKey(new Request(`${ORIGIN}/api/ai-key`), STATIC_ROUTE)).status).toBe(401);
    expect((await usage(new Request(`${ORIGIN}/api/usage`), STATIC_ROUTE)).status).toBe(401);
  });
});
