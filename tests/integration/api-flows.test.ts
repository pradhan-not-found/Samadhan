import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { POST as analyzeImage } from '@/app/api/analyze-image/route';
import { POST as logout } from '@/app/api/auth/logout/route';
import { GET as leaderboard } from '@/app/api/leaderboard/route';
import { PUT as updateProfile } from '@/app/api/profile/route';
import { PUT as setVerdict, POST as scanTicketImage } from '@/app/api/reports/[ticketId]/image/route';
import { POST as resolve } from '@/app/api/reports/[ticketId]/resolve/route';
import { POST as review } from '@/app/api/reports/[ticketId]/review/route';
import { POST as route } from '@/app/api/reports/[ticketId]/route/route';
import { GET as track } from '@/app/api/reports/[ticketId]/route';
import { GET as listReports, POST as submit } from '@/app/api/reports/route';
import { GET as stats } from '@/app/api/stats/route';
import { POST as triage } from '@/app/api/triage/route';
import type { UserProfile } from '@/domain/models/report';
import { getRuntimeServices, resetRuntimeServicesForTests } from '@/infrastructure/composition/service-factory';
import { createSessionToken, SESSION_COOKIE } from '@/infrastructure/security/session-token';

const ORIGIN = 'http://localhost:3000';
const SECRET = 'integration-test-session-secret-0123456789';
const PNG_URL = `data:image/png;base64,${Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]).toString('base64')}`;
const STATIC = { params: Promise.resolve(undefined) };
const ticket = (ticketId: string) => ({ params: Promise.resolve({ ticketId }) });

function request(path: string, init: { method?: string; body?: unknown; actor?: UserProfile | null } = {}) {
  const headers = new Headers({ Origin: ORIGIN, Host: 'localhost:3000' });
  if (init.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  if (init.actor) {
    headers.set(
      'Cookie',
      `${SESSION_COOKIE}=${createSessionToken({ uid: init.actor.id, role: init.actor.role }, SECRET)}`,
    );
  }
  return new Request(`${ORIGIN}${path}`, {
    method: init.method ?? (init.body === undefined ? 'GET' : 'POST'),
    headers,
    body: init.body === undefined ? null : JSON.stringify(init.body),
  });
}

// The type parameter only labels the parsed body for the assertions that follow.
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
async function json<T>(response: Response): Promise<{ status: number; body: T }> {
  return { status: response.status, body: (await response.json()) as T };
}

interface ReportBody {
  report: { ticketId: string; status: string; reporterName: string; imageAnalysis: { verdict: string } | null };
}

describe('API flows (in-memory storage, offline engine)', () => {
  const saved = { ...process.env };
  let citizen: UserProfile;
  let officer: UserProfile;

  beforeEach(async () => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.GEMINI_API_KEY;
    process.env.SESSION_SECRET = SECRET;
    resetRuntimeServicesForTests();
    const { accounts } = getRuntimeServices();
    citizen = await accounts.upsertFromIdentity({ id: 'c-1', email: 'asha@example.com', name: 'Asha' }, 'citizen');
    officer = await accounts.upsertFromIdentity({ id: 'a-1', email: 'officer@city.gov.in', name: 'Officer' }, 'admin');
  });

  afterEach(() => {
    process.env = { ...saved };
    resetRuntimeServicesForTests();
  });

  it('takes a citizen report from submission to resolution', async () => {
    const created = await json<ReportBody>(
      await submit(
        request('/api/reports', {
          actor: citizen,
          body: {
            text: 'Garbage not collected near the market for a week',
            location: 'Ward 12',
            imageDataUrl: PNG_URL,
          },
        }),
        STATIC,
      ),
    );
    expect(created.status).toBe(200);
    const { ticketId } = created.body.report;

    const mine = await json<{ reports: unknown[] }>(
      await listReports(request('/api/reports', { actor: citizen }), STATIC),
    );
    expect(mine.body.reports).toHaveLength(1);

    const asOfficer = (path: string, body: unknown = {}) => request(path, { actor: officer, body });
    expect(
      (await review(asOfficer(`/api/reports/${ticketId}/review`, { severity: 'HIGH' }), ticket(ticketId))).status,
    ).toBe(200);
    expect((await route(asOfficer(`/api/reports/${ticketId}/route`), ticket(ticketId))).status).toBe(200);

    const scanned = await json<ReportBody>(
      await scanTicketImage(asOfficer(`/api/reports/${ticketId}/image`), ticket(ticketId)),
    );
    expect(scanned.body.report.imageAnalysis?.verdict).toBe('PENDING');
    const verdict = await json<ReportBody>(
      await setVerdict(
        request(`/api/reports/${ticketId}/image`, { actor: officer, method: 'PUT', body: { verdict: 'VERIFIED' } }),
        ticket(ticketId),
      ),
    );
    expect(verdict.body.report.imageAnalysis?.verdict).toBe('VERIFIED');

    const resolved = await json<ReportBody>(
      await resolve(asOfficer(`/api/reports/${ticketId}/resolve`), ticket(ticketId)),
    );
    expect(resolved.body.report.status).toBe('RESOLVED');

    const board = await json<{ leaderboard: { name: string; score: number }[] }>(
      await leaderboard(request('/api/leaderboard', { actor: citizen }), STATIC),
    );
    expect(board.body.leaderboard[0]).toMatchObject({ name: 'Asha', score: 50 });

    const platform = await json<{ stats: { totalIssues: number } }>(
      await stats(request('/api/stats', { actor: officer }), STATIC),
    );
    expect(platform.body.stats.totalIssues).toBe(1);
  });

  it('enforces sign-in, roles and the workflow order', async () => {
    const created = await json<ReportBody>(
      await submit(request('/api/reports', { actor: citizen, body: { text: 'Pothole outside gate 3' } }), STATIC),
    );
    const { ticketId } = created.body.report;

    expect((await listReports(request('/api/reports'), STATIC)).status).toBe(401);
    expect((await stats(request('/api/stats', { actor: citizen }), STATIC)).status).toBe(403);
    expect(
      (await review(request(`/api/reports/${ticketId}/review`, { actor: citizen, body: {} }), ticket(ticketId))).status,
    ).toBe(403);
    expect(
      (await resolve(request(`/api/reports/${ticketId}/resolve`, { actor: officer, body: {} }), ticket(ticketId)))
        .status,
    ).toBe(409);
    expect(
      (
        await setVerdict(
          request(`/api/reports/${ticketId}/image`, { actor: officer, method: 'PUT', body: { verdict: 'VERIFIED' } }),
          ticket(ticketId),
        )
      ).status,
    ).toBe(409);
    expect(
      (await scanTicketImage(request(`/api/reports/${ticketId}/image`, { actor: officer, body: {} }), ticket(ticketId)))
        .status,
    ).toBe(400);
  });

  it('redacts tickets for the public and 404s unknown ones', async () => {
    const created = await json<ReportBody>(
      await submit(request('/api/reports', { actor: citizen, body: { text: 'Streetlight broken on lane 4' } }), STATIC),
    );
    const { ticketId } = created.body.report;
    const anonymous = await json<ReportBody>(await track(request(`/api/reports/${ticketId}`), ticket(ticketId)));
    expect(anonymous.body.report.reporterName).toBe('Citizen');
    expect((await track(request('/api/reports/SMD-NOPE0001'), ticket('SMD-NOPE0001'))).status).toBe(404);
  });

  it('updates the profile and rejects unknown fields', async () => {
    const ok = await json<{ user: { name: string; ward: string } }>(
      await updateProfile(
        request('/api/profile', { actor: citizen, method: 'PUT', body: { name: 'Asha Verma', ward: 'Ward 7' } }),
        STATIC,
      ),
    );
    expect(ok.body.user).toMatchObject({ name: 'Asha Verma', ward: 'Ward 7' });
    const mass = await updateProfile(
      request('/api/profile', { actor: citizen, method: 'PUT', body: { role: 'admin' } }),
      STATIC,
    );
    expect(mass.status).toBe(400);
  });

  it('triages anonymously, analyses uploads and clears the session on logout', async () => {
    const plan = await json<{ severity: string; engine: string }>(
      await triage(
        request('/api/triage', { body: { text: 'Fire in the electrical shop near the bus stand' } }),
        STATIC,
      ),
    );
    expect(plan.body).toMatchObject({ severity: 'CRITICAL', engine: 'offline-rules' });

    const upload = await json<{ analysis: { engine: string } }>(
      await analyzeImage(request('/api/analyze-image', { actor: officer, body: { imageDataUrl: PNG_URL } }), STATIC),
    );
    expect(upload.status).toBe(200);
    expect(JSON.stringify(upload.body)).toContain('offline');

    const out = await logout(request('/api/auth/logout', { body: {} }), STATIC);
    expect(out.headers.get('set-cookie')).toMatch(new RegExp(`${SESSION_COOKIE}=;`));
  });

  it('rejects oversized, non-JSON and malformed bodies', async () => {
    const bad = (body: string, headers: Record<string, string>) =>
      triage(
        new Request(`${ORIGIN}/api/triage`, {
          method: 'POST',
          headers: { Origin: ORIGIN, Host: 'localhost:3000', ...headers },
          body,
        }),
        STATIC,
      );
    expect((await bad('text', { 'Content-Type': 'text/plain' })).status).toBe(415);
    expect((await bad('{', { 'Content-Type': 'application/json' })).status).toBe(400);
    expect(
      (await bad('{}', { 'Content-Type': 'application/json', 'Content-Length': String(18 * 1024 * 1024) })).status,
    ).toBe(413);
    expect((await bad('x'.repeat(17 * 1024 * 1024 + 10), { 'Content-Type': 'application/json' })).status).toBe(413);
  });
});
