import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { ReportRepository } from '@/application/ports/repositories';
import { IMAGE_VERDICTS, REPORT_STATUSES, type CivicReport } from '@/domain/models/report';
import { ISSUE_CATEGORIES, SEVERITY_LEVELS } from '@/domain/models/triage';
import { logEvent } from '@/shared/logging/logger';
import { TriagePlanSchema } from '@/shared/validation/triage-plan-schema';

const TABLE = 'reports';

const ImageAnalysisSchema = z.object({
  description: z.string(),
  pothole: z.number(),
  waterlogging: z.number(),
  fadedMarkings: z.number(),
  hazards: z.array(z.string()),
  verdict: z.enum(IMAGE_VERDICTS),
  analyzedAt: z.string(),
  engine: z.string(),
});

const RowSchema = z.object({
  ticket_id: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  reporter_id: z.string(),
  reporter_name: z.string(),
  text: z.string(),
  location: z.string(),
  ward: z.string(),
  state_region: z.string(),
  image_url: z.string().nullable(),
  triage: TriagePlanSchema,
  category: z.enum(ISSUE_CATEGORIES),
  severity: z.enum(SEVERITY_LEVELS),
  status: z.enum(REPORT_STATUSES),
  ai_overridden: z.boolean(),
  reviewed_by: z.string().nullable(),
  routed_to: z.string().nullable(),
  routed_at: z.string().nullable(),
  resolved_at: z.string().nullable(),
  image_analysis: ImageAnalysisSchema.nullable(),
});
type Row = z.infer<typeof RowSchema>;

export function toRow(report: CivicReport): Row {
  return {
    ticket_id: report.ticketId,
    created_at: report.createdAt,
    updated_at: report.updatedAt,
    reporter_id: report.reporterId,
    reporter_name: report.reporterName,
    text: report.text,
    location: report.location,
    ward: report.ward,
    state_region: report.stateRegion,
    image_url: report.imageDataUrl,
    triage: report.plan,
    category: report.category,
    severity: report.severity,
    status: report.status,
    ai_overridden: report.aiOverridden,
    reviewed_by: report.reviewedBy,
    routed_to: report.routedTo,
    routed_at: report.routedAt,
    resolved_at: report.resolvedAt,
    image_analysis: report.imageAnalysis,
  } as Row;
}

/** Rows that fail validation are skipped and logged, never trusted. */
export function fromRow(raw: unknown): CivicReport | null {
  const parsed = RowSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }
  const row = parsed.data;
  return {
    ticketId: row.ticket_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    reporterId: row.reporter_id,
    reporterName: row.reporter_name,
    text: row.text,
    location: row.location,
    ward: row.ward,
    stateRegion: row.state_region,
    imageDataUrl: row.image_url,
    plan: row.triage,
    category: row.category,
    severity: row.severity,
    status: row.status,
    aiOverridden: row.ai_overridden,
    reviewedBy: row.reviewed_by,
    routedTo: row.routed_to,
    routedAt: row.routed_at,
    resolvedAt: row.resolved_at,
    imageAnalysis: row.image_analysis,
  };
}

export class SupabaseReportRepository implements ReportRepository {
  constructor(private readonly client: SupabaseClient) {}

  async list(): Promise<readonly CivicReport[]> {
    const { data, error } = await this.client
      .from(TABLE)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) {
      throw new Error(`Supabase list failed: ${error.message}`);
    }
    const rows: unknown[] = data;
    const reports = rows.map(fromRow).filter((report): report is CivicReport => report !== null);
    if (reports.length < rows.length) {
      logEvent('warn', 'Skipped invalid report rows', { meta: { skipped: rows.length - reports.length } });
    }
    return reports;
  }

  async get(ticketId: string): Promise<CivicReport | null> {
    const { data, error }: { data: unknown; error: { message: string } | null } = await this.client
      .from(TABLE)
      .select('*')
      .eq('ticket_id', ticketId)
      .maybeSingle();
    if (error) {
      throw new Error(`Supabase get failed: ${error.message}`);
    }
    return data === null ? null : fromRow(data);
  }

  async save(report: CivicReport): Promise<void> {
    const { error } = await this.client.from(TABLE).upsert(toRow(report), { onConflict: 'ticket_id' });
    if (error) {
      throw new Error(`Supabase save failed: ${error.message}`);
    }
  }
}
