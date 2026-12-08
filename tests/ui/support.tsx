import { render } from '@testing-library/react';
import { useState, type ReactElement } from 'react';
import { vi } from 'vitest';
import type { CivicReport, SessionUser, TriagePlan } from '@/ui/lib/types';
import { DashboardContext } from '@/ui/dashboard/shared';

/** Shared fixtures for the UI behaviour suites: fetch routing, a signed-in citizen, a ticket. */

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

export function apiError(message: string, recovery: string, status = 400): Response {
  return json({ error: { message, recovery } }, status);
}

type Route = (init: RequestInit | undefined) => Response | Promise<Response>;

function requestKey(input: RequestInfo | URL, init: RequestInit | undefined): string {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  return `${init?.method ?? 'GET'} ${url}`;
}

/** Parses the JSON body of a request the UI made. */
export function bodyOf(init: RequestInit | undefined): unknown {
  return typeof init?.body === 'string' ? (JSON.parse(init.body) as unknown) : undefined;
}

/**
 * Stubs `fetch` with a table keyed by "METHOD /path". Unknown routes fail the test loudly,
 * so a component calling an endpoint the test did not expect is caught.
 */
export function stubApi(routes: Readonly<Record<string, Route>>) {
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const key = requestKey(input, init);
    const route = routes[key];
    if (!route) {
      throw new Error(`Unexpected request: ${key}`);
    }
    return Promise.resolve(route(init));
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

/** The JSON body a stubbed fetch was called with, for asserting what the UI sent. */
export function sentBody(fetchMock: ReturnType<typeof stubApi>, key: string): unknown {
  const call = fetchMock.mock.calls.find(([input, init]) => requestKey(input, init) === key);
  return bodyOf(call?.[1]);
}

/** A promise the test resolves by hand, to observe in-flight UI states without sleeping. */
export function deferred<T>() {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

export const CITIZEN: SessionUser = {
  id: 'user-1',
  email: 'asha@example.in',
  name: 'Asha Rao',
  role: 'citizen',
  ward: 'Ward 12',
  stateRegion: 'Karnataka',
  bio: '',
  impactScore: 40,
};

function DashboardHarness({
  ui,
  refreshSession,
}: {
  readonly ui: ReactElement;
  readonly refreshSession: () => Promise<void>;
}) {
  const [user, setUser] = useState(CITIZEN);
  return <DashboardContext value={{ user, setUser, refreshSession }}>{ui}</DashboardContext>;
}

/** Renders a dashboard view inside a working context with a signed-in citizen. */
export function renderInDashboard(ui: ReactElement) {
  const refreshSession = vi.fn(() => Promise.resolve());
  return { ...render(<DashboardHarness ui={ui} refreshSession={refreshSession} />), refreshSession };
}

export function plan(overrides: Partial<TriagePlan> = {}): TriagePlan {
  return {
    ticketId: 'SMD-1A2B3C4D',
    createdAt: '2026-12-01T09:00:00Z',
    engine: 'offline-rules',
    model: 'rules',
    degraded: false,
    modalities: ['TEXT'],
    summary: 'Deep pothole outside the primary school',
    detectedLanguage: 'English',
    englishTranslation: '',
    category: 'ROAD_INFRASTRUCTURE',
    severity: 'MODERATE',
    severityRationale: [],
    lifeThreatening: false,
    department: { code: 'PWD', name: 'Public Works Department', channel: 'Ward office', contacts: [] },
    emergencyContacts: [],
    location: { description: 'Main Street', landmark: 'School', city: 'Bengaluru' },
    coordinates: null,
    keywords: ['pothole'],
    evidence: [],
    actions: [],
    blockedActionCount: 0,
    missingInformation: [],
    healthRecord: { conditions: [], medications: [], allergies: [] },
    requiresHumanReview: false,
    reviewReasons: [],
    confidence: 0.8,
    latencyMs: 12,
    ...overrides,
  };
}

export function report(overrides: Partial<CivicReport> = {}): CivicReport {
  const triage = plan({ ticketId: overrides.ticketId ?? 'SMD-1A2B3C4D' });
  return {
    ticketId: triage.ticketId,
    createdAt: '2026-12-01T09:00:00Z',
    updatedAt: '2026-12-01T09:00:00Z',
    reporterId: CITIZEN.id,
    reporterName: CITIZEN.name,
    text: 'Deep pothole near the school gate',
    location: 'Main Street',
    ward: CITIZEN.ward,
    stateRegion: CITIZEN.stateRegion,
    imageDataUrl: null,
    plan: triage,
    category: triage.category,
    severity: triage.severity,
    status: 'PENDING_TRIAGE',
    aiOverridden: false,
    reviewedBy: null,
    routedTo: null,
    routedAt: null,
    resolvedAt: null,
    imageAnalysis: null,
    ...overrides,
  };
}
