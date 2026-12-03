import { processTriageRequest } from '@/application/use-cases/process-triage-request';
import { aiFor } from '@/infrastructure/composition/ai-for-actor';
import { apiHandler, parseBody } from '@/infrastructure/http/api-handler';
import { logEvent } from '@/shared/logging/logger';
import { TriageRequestSchema } from '@/shared/validation/triage-input-schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Anonymous one-off triage: no ticket is stored; the call is still metered with no user attached. */
export const POST = apiHandler(
  { auth: 'public', stage: 'triage', rateLimited: true },
  async ({ request, services, requestId }) => {
    const input = await parseBody(request, TriageRequestSchema);
    const { deps } = await aiFor(null, services);
    const plan = await processTriageRequest(input, deps.triage, request.signal);
    logEvent('info', 'Triage completed', {
      requestId,
      stage: 'triage',
      latencyMs: plan.latencyMs,
      meta: { severity: plan.severity, engine: plan.engine, review: plan.requiresHumanReview },
    });
    return plan;
  },
);
