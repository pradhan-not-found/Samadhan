import type { ReportRepository } from '@/application/ports/repositories';
import type { CivicReport } from '@/domain/models/report';

export const MAX_MEMORY_REPORTS = 500;

/**
 * Process-local ticket store used by the automated tests (and as a no-database fallback).
 * Bounded so a flood of submissions cannot exhaust server memory.
 */
export class InMemoryReportRepository implements ReportRepository {
  private readonly reports = new Map<string, CivicReport>();
  private seeded: Promise<void> | null = null;

  constructor(private readonly seed: () => Promise<readonly CivicReport[]> = () => Promise.resolve([])) {}

  private ensureSeeded(): Promise<void> {
    this.seeded ??= this.seed().then((reports) => {
      for (const report of reports) {
        this.reports.set(report.ticketId, report);
      }
    });
    return this.seeded;
  }

  async list(): Promise<readonly CivicReport[]> {
    await this.ensureSeeded();
    return [...this.reports.values()];
  }

  async get(ticketId: string): Promise<CivicReport | null> {
    await this.ensureSeeded();
    return this.reports.get(ticketId) ?? null;
  }

  async save(report: CivicReport): Promise<void> {
    await this.ensureSeeded();
    this.reports.set(report.ticketId, report);
    while (this.reports.size > MAX_MEMORY_REPORTS) {
      const oldest = this.reports.keys().next().value;
      if (oldest === undefined) {
        break;
      }
      this.reports.delete(oldest);
    }
  }
}
