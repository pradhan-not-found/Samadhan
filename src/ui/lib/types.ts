export type { CivicReport, ImageAnalysis, ReportStatus, UserRole } from '@/domain/models/report';
export type { IssueCategory, Severity, TriagePlan } from '@/domain/models/triage';
export type { LeaderboardEntry, PlatformStats } from '@/domain/services/report-analytics';

/** Profile shape returned by the API (never contains secrets). */
export interface SessionUser {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: 'citizen' | 'admin';
  readonly ward: string;
  readonly stateRegion: string;
  readonly bio: string;
  readonly impactScore: number;
}
