import { submitReport } from '@/application/use-cases/report-commands';
import { listVisibleReports } from '@/application/use-cases/report-queries';
import { aiFor } from '@/infrastructure/composition/ai-for-actor';
import { apiHandler, parseBody, requireActor } from '@/infrastructure/http/api-handler';
import { logEvent } from '@/shared/logging/logger';
import { SubmitReportSchema } from '@/shared/validation/report-schemas';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export const GET = apiHandler({ auth: 'user', stage: 'reports.list' }, async ({ actor, services }) => ({
  reports: await listVisibleReports(requireActor(actor), services.reports),
}));

/** Citizen submission: Gemini multimodal triage + deterministic safety rules, persisted as a ticket. */
export const POST = apiHandler(
  { auth: 'user', stage: 'reports.submit', rateLimited: true },
  async ({ request, actor, services, requestId }) => {
    const input = await parseBody(request, SubmitReportSchema);
    const citizen = requireActor(actor);
    const ai = await aiFor(citizen, services);
    const report = await submitReport(input, citizen, ai.deps, request.signal);
    logEvent('info', 'Report submitted', {
      requestId,
      stage: 'reports.submit',
      latencyMs: report.plan.latencyMs,
      meta: {
        severity: report.severity,
        engine: report.plan.engine,
        keySource: ai.keySource,
        review: report.plan.requiresHumanReview,
      },
    });
    return { report };
  },
);
