import { analyzeTicketImage, setImageVerdict } from '@/application/use-cases/report-commands';
import { aiFor } from '@/infrastructure/composition/ai-for-actor';
import { apiHandler, parseBody, requireActor } from '@/infrastructure/http/api-handler';
import { ImageVerdictSchema, TicketIdSchema } from '@/shared/validation/report-schemas';
import { ticketParam } from '../../ticket-param';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Runs Gemini vision over the ticket's photo evidence. */
export const POST = apiHandler(
  { auth: 'admin', stage: 'reports.image.analyze', rateLimited: true },
  async ({ request, actor, services, params }) => {
    const officer = requireActor(actor);
    const { deps } = await aiFor(officer, services);
    return { report: await analyzeTicketImage(ticketParam(params, TicketIdSchema), officer, deps, request.signal) };
  },
);

/** Officer confirms or rejects the vision result (human verification of AI output). */
export const PUT = apiHandler({ auth: 'admin', stage: 'reports.image.verdict' }, async ({ request, actor, services, params }) => {
  const { verdict } = await parseBody(request, ImageVerdictSchema);
  return {
    report: await setImageVerdict(ticketParam(params, TicketIdSchema), verdict, requireActor(actor), services.reportDeps),
  };
});
