import { reviewReport } from '@/application/use-cases/report-commands';
import { apiHandler, parseBody, requireActor } from '@/infrastructure/http/api-handler';
import { ReviewSchema, TicketIdSchema } from '@/shared/validation/report-schemas';
import { ticketParam } from '../../ticket-param';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Human-in-the-loop: approve the AI triage as-is, or override category / severity. */
export const POST = apiHandler({ auth: 'admin', stage: 'reports.review' }, async ({ request, actor, services, params }) => {
  const body = await parseBody(request, ReviewSchema);
  const decision = Object.fromEntries(Object.entries(body).filter(([, value]) => value !== undefined));
  return {
    report: await reviewReport(ticketParam(params, TicketIdSchema), decision, requireActor(actor), services.reportDeps, services.now),
  };
});
