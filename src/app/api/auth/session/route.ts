import { impactScore } from '@/application/use-cases/report-queries';
import { apiHandler, publicProfile } from '@/infrastructure/http/api-handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Who am I? Returns `{ user: null }` for anonymous visitors instead of an error. */
export const GET = apiHandler({ auth: 'optional', stage: 'auth.session' }, async ({ actor, services }) => {
  if (actor === null) {
    return { user: null };
  }
  const score = await impactScore(actor, services.reports);
  return { user: { ...publicProfile(actor), impactScore: score } };
});
