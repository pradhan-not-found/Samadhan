import { categoryLabel } from '@/domain/models/labels';
import type { CivicReport, UserProfile } from '@/domain/models/report';
import type { IssueCategory } from '@/domain/models/triage';
import { pointsForReport } from '@/domain/policies/report-workflow';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

type ChartGroup = 'roads' | 'water' | 'electrical';

const CHART_GROUPS: Readonly<Partial<Record<IssueCategory, ChartGroup>>> = {
  ROAD_INFRASTRUCTURE: 'roads',
  ROAD_ACCIDENT: 'roads',
  WATER_SUPPLY: 'water',
  SANITATION_WASTE: 'water',
  FLOOD_WEATHER: 'water',
  STREETLIGHT_POWER: 'electrical',
  ELECTRICAL_HAZARD: 'electrical',
};

export interface DailyPoint {
  readonly name: string;
  readonly roads: number;
  readonly water: number;
  readonly electrical: number;
}

export interface PlatformStats {
  readonly totalIssues: number;
  readonly avgResolutionDays: number | null;
  readonly aiAccuracyPct: number | null;
  readonly reviewedCount: number;
  readonly analyticsData: readonly DailyPoint[];
  readonly categoryData: readonly { readonly name: string; readonly count: number }[];
}

function averageResolutionDays(reports: readonly CivicReport[]): number | null {
  const resolved = reports.filter((report) => report.resolvedAt !== null);
  if (resolved.length === 0) {
    return null;
  }
  const totalMs = resolved.reduce(
    (sum, report) => sum + (Date.parse(report.resolvedAt ?? report.createdAt) - Date.parse(report.createdAt)),
    0,
  );
  return Math.round((totalMs / resolved.length / DAY_MS) * 10) / 10;
}

/** Real accuracy: share of human-reviewed tickets where the official kept the AI's triage. */
function aiAccuracy(reports: readonly CivicReport[]): { pct: number | null; reviewed: number } {
  const reviewed = reports.filter((report) => report.status !== 'PENDING_TRIAGE');
  if (reviewed.length === 0) {
    return { pct: null, reviewed: 0 };
  }
  const kept = reviewed.filter((report) => !report.aiOverridden).length;
  return { pct: Math.round((kept / reviewed.length) * 1000) / 10, reviewed: reviewed.length };
}

function weeklySeries(reports: readonly CivicReport[], now: Date): DailyPoint[] {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(now.getTime() - (6 - index) * DAY_MS);
    const key = day.toISOString().slice(0, 10);
    const counts = { roads: 0, water: 0, electrical: 0 };
    for (const report of reports) {
      const group = CHART_GROUPS[report.category];
      if (group && report.createdAt.slice(0, 10) === key) {
        counts[group] += 1;
      }
    }
    return { name: WEEKDAYS[day.getUTCDay()] ?? key, ...counts };
  });
}

function topCategories(reports: readonly CivicReport[]): { name: string; count: number }[] {
  const counts = new Map<IssueCategory, number>();
  for (const report of reports) {
    counts.set(report.category, (counts.get(report.category) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([category, count]) => ({ name: categoryLabel(category), count }));
}

export function computePlatformStats(reports: readonly CivicReport[], now: Date): PlatformStats {
  const accuracy = aiAccuracy(reports);
  return {
    totalIssues: reports.length,
    avgResolutionDays: averageResolutionDays(reports),
    aiAccuracyPct: accuracy.pct,
    reviewedCount: accuracy.reviewed,
    analyticsData: weeklySeries(reports, now),
    categoryData: topCategories(reports),
  };
}

export interface LeaderboardEntry {
  readonly rank: number;
  readonly userId: string;
  readonly name: string;
  readonly score: number;
  readonly reports: number;
}

/** Scores are derived from report outcomes, so they cannot be inflated client-side. */
export function buildLeaderboard(
  profiles: readonly UserProfile[],
  reports: readonly CivicReport[],
  limit = 10,
): LeaderboardEntry[] {
  return profiles
    .filter((profile) => profile.role === 'citizen')
    .map((profile) => {
      const own = reports.filter((report) => report.reporterId === profile.id);
      const earned = own.reduce((sum, report) => sum + pointsForReport(report), 0);
      return { userId: profile.id, name: profile.name, score: profile.impactScore + earned, reports: own.length };
    })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
