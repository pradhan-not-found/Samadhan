import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { impactScore } from '@/application/use-cases/report-queries';
import { getRuntimeServices } from '@/infrastructure/composition/service-factory';
import { publicProfile } from '@/infrastructure/http/api-handler';
import { SESSION_COOKIE, verifySessionToken } from '@/infrastructure/security/session-token';
import { DashboardApp } from '@/ui/dashboard/DashboardApp';

export const metadata: Metadata = { title: 'Dashboard', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

/** Server-side session guard: the dashboard is never rendered for anonymous visitors. */
export default async function DashboardPage({
  searchParams,
}: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const services = getRuntimeServices();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const claims = verifySessionToken(token, services.sessionSecret);
  const profile = claims ? await services.accounts.getProfile(claims.uid) : null;
  if (!profile) {
    redirect('/login');
  }
  const score = await impactScore(profile, services.reports);
  const { tab } = await searchParams;
  return (
    <DashboardApp
      initialUser={{ ...publicProfile(profile), impactScore: score }}
      requestedTab={typeof tab === 'string' ? tab : null}
    />
  );
}
