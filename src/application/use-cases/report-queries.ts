import type { CivicReport, UserProfile } from '@/domain/models/report';
import {
  buildLeaderboard,
  computePlatformStats,
  type LeaderboardEntry,
  type PlatformStats,
} from '@/domain/services/report-analytics';
import { pointsForReport } from '@/domain/policies/report-workflow';
import { notFound } from '@/shared/errors/app-error';
import type { AccountRepository, ReportRepository } from '../ports/repositories';
import { assertAdmin } from './report-commands';

function newestFirst(reports: readonly CivicReport[]): CivicReport[] {
  return [...reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Citizens see only their own tickets; department admins see the whole queue. */
export async function listVisibleReports(actor: UserProfile, reports: ReportRepository): Promise<CivicReport[]> {
  const all = newestFirst(await reports.list());
  return actor.role === 'admin' ? all : all.filter((report) => report.reporterId === actor.id);
}

/** Public tracking view: anyone with a ticket ID can follow progress, without reporter identity. */
export function toPublicView(report: CivicReport): CivicReport {
  return { ...report, reporterId: 'redacted', reporterName: 'Citizen', plan: { ...report.plan, coordinates: null } };
}

export async function trackReport(
  ticketId: string,
  actor: UserProfile | null,
  reports: ReportRepository,
): Promise<CivicReport> {
  const report = await reports.get(ticketId);
  if (!report) {
    throw notFound('Ticket');
  }
  const privileged = actor !== null && (actor.role === 'admin' || actor.id === report.reporterId);
  return privileged ? report : toPublicView(report);
}

export async function platformStats(actor: UserProfile, reports: ReportRepository, now: Date): Promise<PlatformStats> {
  assertAdmin(actor);
  return computePlatformStats(await reports.list(), now);
}

export async function leaderboard(accounts: AccountRepository, reports: ReportRepository): Promise<LeaderboardEntry[]> {
  const [profiles, all] = await Promise.all([accounts.listProfiles(), reports.list()]);
  return buildLeaderboard(profiles, all);
}

/** A citizen's current impact score: stored base plus points earned from their tickets. */
export async function impactScore(actor: UserProfile, reports: ReportRepository): Promise<number> {
  const own = (await reports.list()).filter((report) => report.reporterId === actor.id);
  return actor.impactScore + own.reduce((sum, report) => sum + pointsForReport(report), 0);
}
