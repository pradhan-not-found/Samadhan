import { leaderboard } from '@/application/use-cases/report-queries';
import { apiHandler } from '@/infrastructure/http/api-handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = apiHandler({ auth: 'user', stage: 'leaderboard' }, async ({ services }) => ({
  leaderboard: await leaderboard(services.accounts, services.reports),
}));
