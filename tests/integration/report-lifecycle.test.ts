import { describe, expect, it, vi } from 'vitest';
import type { TriageExtractorPort } from '@/application/ports/triage-extractor';
import {
  reviewReport,
  resolveTicket,
  routeTicket,
  submitReport,
  type ReportDependencies,
} from '@/application/use-cases/report-commands';
import { listVisibleReports, toPublicView } from '@/application/use-cases/report-queries';
import type { UserProfile } from '@/domain/models/report';
import { pointsForReport } from '@/domain/policies/report-workflow';
import { InMemoryReportRepository } from '@/infrastructure/memory/in-memory-report-repository';
import { OfflineRulesExtractor } from '@/infrastructure/offline/offline-rules-extractor';
import { AppError } from '@/shared/errors/app-error';

const citizen: UserProfile = {
  id: 'citizen-1',
  email: 'asha@example.com',
  name: 'Asha',
  role: 'citizen',
  ward: 'Ward 12',
  stateRegion: 'Delhi',
  bio: '',
  impactScore: 0,
};
const neighbour: UserProfile = { ...citizen, id: 'citizen-2', email: 'ravi@example.com', name: 'Ravi' };
const officer: UserProfile = { ...citizen, id: 'admin-1', email: 'officer@city.gov.in', role: 'admin' };

function dependencies(extractor: TriageExtractorPort = new OfflineRulesExtractor()): ReportDependencies {
  let sequence = 0;
  return {
    reports: new InMemoryReportRepository(),
    triage: {
      extractor,
      fallbackExtractor: new OfflineRulesExtractor(),
      verifier: { verify: () => Promise.resolve([]) },
      createTicketId: () => `SMD-TEST${String(++sequence).padStart(4, '0')}`,
      now: () => new Date('2026-12-03T10:00:00Z'),
    },
    imageAnalyzer: { analyze: vi.fn() },
  };
}

const report = (text: string, location = 'MG Road, Delhi') => ({
  text,
  voiceTranscript: '',
  location,
  coordinates: null,
  imageDataUrl: null,
});

const now = () => new Date('2026-12-03T12:00:00Z');

describe('report lifecycle', () => {
  it('triages a civic complaint into a routed department with a pending ticket', async () => {
    const deps = dependencies();
    const ticket = await submitReport(report('Garbage has not been collected on our street for a week'), citizen, deps);
    expect(ticket.status).toBe('PENDING_TRIAGE');
    expect(ticket.reporterId).toBe(citizen.id);
    expect(ticket.plan.department.name.length).toBeGreaterThan(0);
    expect(pointsForReport(ticket)).toBe(15);
  });

  it('escalates an emergency inside a report and surfaces 112', async () => {
    const ticket = await submitReport(
      report('Fire in the electrical shop, smoke filling the lane'),
      citizen,
      dependencies(),
    );
    expect(ticket.severity).toBe('CRITICAL');
    expect(ticket.plan.emergencyContacts.map((contact) => contact.number)).toContain('112');
    expect(ticket.plan.actions[0]?.urgency).toBe('IMMEDIATE');
  });

  it('falls back to the offline engine when Gemini fails', async () => {
    const failing: TriageExtractorPort = { extract: () => Promise.reject(new Error('quota exceeded')) };
    const ticket = await submitReport(
      report('Broken water pipe flooding the footpath'),
      citizen,
      dependencies(failing),
    );
    expect(ticket.plan.engine).toBe('offline-rules');
    expect(ticket.plan.degraded).toBe(true);
  });

  it('moves through officer review, routing and resolution', async () => {
    const deps = dependencies();
    const ticket = await submitReport(report('Streetlight not working near the school'), citizen, deps);
    const approved = await reviewReport(ticket.ticketId, { severity: 'HIGH' }, officer, deps, now);
    expect(approved.status).toBe('TRIAGE_APPROVED');
    expect(approved.aiOverridden).toBe(true);
    expect(approved.reviewedBy).toBeTruthy();
    const routed = await routeTicket(ticket.ticketId, officer, deps, now);
    expect(routed.status).toBe('ROUTED');
    expect(routed.routedTo).toBe(ticket.plan.department.name);
    const resolved = await resolveTicket(ticket.ticketId, officer, deps, now);
    expect(resolved.status).toBe('RESOLVED');
    expect(pointsForReport(resolved)).toBe(50);
  });

  it('refuses out-of-order transitions', async () => {
    const deps = dependencies();
    const ticket = await submitReport(report('Pothole outside gate 3'), citizen, deps);
    await expect(resolveTicket(ticket.ticketId, officer, deps, now)).rejects.toBeInstanceOf(AppError);
  });

  it('lets only officers review, route or resolve', async () => {
    const deps = dependencies();
    const ticket = await submitReport(report('Pothole outside gate 3'), citizen, deps);
    expect(() => reviewReport(ticket.ticketId, {}, citizen, deps, now)).toThrow(AppError);
    expect(() => routeTicket(ticket.ticketId, citizen, deps, now)).toThrow(AppError);
    expect(() => resolveTicket(ticket.ticketId, citizen, deps, now)).toThrow(AppError);
  });

  it('shows citizens only their own tickets, and officers the whole queue', async () => {
    const deps = dependencies();
    await submitReport(report('Overflowing drain near the market'), citizen, deps);
    await submitReport(report('Stray cattle blocking the road'), neighbour, deps);
    expect(await listVisibleReports(citizen, deps.reports)).toHaveLength(1);
    expect(await listVisibleReports(officer, deps.reports)).toHaveLength(2);
  });

  it('redacts the reporter and coordinates in the public tracking view', async () => {
    const ticket = await submitReport(
      { ...report('Pothole outside gate 3'), coordinates: { latitude: 28.6, longitude: 77.2 } },
      citizen,
      dependencies(),
    );
    const view = toPublicView(ticket);
    expect(view.reporterId).toBe('redacted');
    expect(view.reporterName).toBe('Citizen');
    expect(view.plan.coordinates).toBeNull();
  });
});
