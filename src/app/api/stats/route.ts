import { platformStats } from '@/application/use-cases/report-queries';
import { apiHandler, requireActor } from '@/infrastructure/http/api-handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = apiHandler({ auth: 'admin', stage: 'stats' }, async ({ actor, services }) => ({
  stats: await platformStats(requireActor(actor), services.reports, services.now()),
}));
