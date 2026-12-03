import type { IssueCategory, Severity, TriagePlan } from './triage';

export const REPORT_STATUSES = ['PENDING_TRIAGE', 'TRIAGE_APPROVED', 'ROUTED', 'RESOLVED'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const IMAGE_VERDICTS = ['PENDING', 'VERIFIED', 'FALSE_POSITIVE'] as const;
export type ImageVerdict = (typeof IMAGE_VERDICTS)[number];

export const USER_ROLES = ['citizen', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Gemini vision read-out of a citizen photo (scores are 0–100 likelihoods). */
export interface ImageAnalysis {
  readonly description: string;
  readonly pothole: number;
  readonly waterlogging: number;
  readonly fadedMarkings: number;
  readonly hazards: readonly string[];
  readonly verdict: ImageVerdict;
  readonly analyzedAt: string;
  readonly engine: string;
}

/** A persisted civic ticket: the citizen's words plus the verified triage and its lifecycle. */
export interface CivicReport {
  readonly ticketId: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly reporterId: string;
  readonly reporterName: string;
  readonly text: string;
  readonly location: string;
  readonly ward: string;
  readonly stateRegion: string;
  readonly imageDataUrl: string | null;
  readonly plan: TriagePlan;
  readonly category: IssueCategory;
  readonly severity: Severity;
  readonly status: ReportStatus;
  readonly aiOverridden: boolean;
  readonly reviewedBy: string | null;
  readonly routedTo: string | null;
  readonly routedAt: string | null;
  readonly resolvedAt: string | null;
  readonly imageAnalysis: ImageAnalysis | null;
}

export interface UserProfile {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: UserRole;
  readonly ward: string;
  readonly stateRegion: string;
  readonly bio: string;
  readonly impactScore: number;
}

const PRIORITY_LABELS: Readonly<Record<Severity, string>> = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MODERATE: 'Medium',
  LOW: 'Low',
};

export function priorityLabel(severity: Severity): string {
  return PRIORITY_LABELS[severity];
}

const STATUS_LABELS: Readonly<Record<ReportStatus, string>> = {
  PENDING_TRIAGE: 'Pending Triage',
  TRIAGE_APPROVED: 'Triage Approved',
  ROUTED: 'Routed',
  RESOLVED: 'Resolved',
};

export function statusLabel(status: ReportStatus): string {
  return STATUS_LABELS[status];
}
