import type { CivicReport, ReportStatus } from '@/domain/models/report';
import type { IssueCategory, Severity } from '@/domain/models/triage';
import { routeToDepartment } from './department-routing';

/** Impact points: rewards verified participation, not volume alone. */
export const IMPACT_POINTS = { SUBMITTED: 15, APPROVED: 10, RESOLVED: 25 } as const;

export class WorkflowError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkflowError';
  }
}

function assertStatus(report: CivicReport, expected: ReportStatus, action: string): void {
  if (report.status !== expected) {
    throw new WorkflowError(`Cannot ${action} ${report.ticketId}: it is ${report.status}, expected ${expected}.`);
  }
}

export interface ReviewDecision {
  readonly reviewer: string;
  readonly category?: IssueCategory;
  readonly severity?: Severity;
}

/** Human-in-the-loop approval. An official may override the AI's category or severity. */
export function approveTriage(report: CivicReport, decision: ReviewDecision, now: string): CivicReport {
  assertStatus(report, 'PENDING_TRIAGE', 'approve');
  const category = decision.category ?? report.category;
  const severity = decision.severity ?? report.severity;
  return {
    ...report,
    category,
    severity,
    aiOverridden: category !== report.plan.category || severity !== report.plan.severity,
    reviewedBy: decision.reviewer,
    status: 'TRIAGE_APPROVED',
    updatedAt: now,
  };
}

/** Routing is deterministic: the department is looked up, never improvised by the model. */
export function routeReport(report: CivicReport, now: string): CivicReport {
  assertStatus(report, 'TRIAGE_APPROVED', 'route');
  return {
    ...report,
    status: 'ROUTED',
    routedTo: routeToDepartment(report.category).name,
    routedAt: now,
    updatedAt: now,
  };
}

export function resolveReport(report: CivicReport, now: string): CivicReport {
  assertStatus(report, 'ROUTED', 'resolve');
  return { ...report, status: 'RESOLVED', resolvedAt: now, updatedAt: now };
}

/** Points a reporter has earned from one report, given how far it progressed. */
export function pointsForReport(report: CivicReport): number {
  let points: number = IMPACT_POINTS.SUBMITTED;
  if (report.status !== 'PENDING_TRIAGE') {
    points += IMPACT_POINTS.APPROVED;
  }
  if (report.status === 'RESOLVED') {
    points += IMPACT_POINTS.RESOLVED;
  }
  return points;
}

/** Picks the next ticket for the routing agent: oldest approved first. */
export function nextRoutable(reports: readonly CivicReport[]): CivicReport | null {
  const approved = reports.filter((report) => report.status === 'TRIAGE_APPROVED');
  approved.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return approved[0] ?? null;
}
