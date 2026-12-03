import { analyzeTicketImage, analyzeUploadedImage } from '@/application/use-cases/report-commands';
import { aiFor } from '@/infrastructure/composition/ai-for-actor';
import { apiHandler, parseBody, requireActor } from '@/infrastructure/http/api-handler';
import { AnalyzeImageSchema, TicketIdSchema } from '@/shared/validation/report-schemas';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Vision scan for either a stored ticket or an ad-hoc upload from the Image Analysis console. */
export const POST = apiHandler(
  { auth: 'admin', stage: 'analyze-image', rateLimited: true },
  async ({ request, actor, services }) => {
    const body = await parseBody(request, AnalyzeImageSchema);
    const officer = requireActor(actor);
    const { deps } = await aiFor(officer, services);
    if (body.ticketId !== undefined) {
      const ticketId = TicketIdSchema.parse(body.ticketId.trim().toUpperCase());
      const report = await analyzeTicketImage(ticketId, officer, deps, request.signal);
      return { analysis: report.imageAnalysis, report };
    }
    return { analysis: await analyzeUploadedImage(body.imageDataUrl ?? '', deps, request.signal) };
  },
);
