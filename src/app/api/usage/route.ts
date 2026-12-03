import { apiHandler, requireActor } from '@/infrastructure/http/api-handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const RECENT_EVENTS = 20;

/** The caller's own Gemini usage: totals plus the most recent calls. */
export const GET = apiHandler({ auth: 'user', stage: 'usage.summary' }, async ({ actor, services }) => ({
  usage: await services.usage.summary(requireActor(actor).id, RECENT_EVENTS),
}));
