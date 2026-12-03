import { NextResponse } from 'next/server';
import { signIn } from '@/application/use-cases/account-commands';
import { apiHandler, parseBody, publicProfile, withSession } from '@/infrastructure/http/api-handler';
import { LoginSchema } from '@/shared/validation/report-schemas';
import { authDependencies } from '../auth-deps';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = apiHandler(
  { auth: 'public', stage: 'auth.login', rateLimited: true },
  async ({ request, services }) => {
    const credentials = await parseBody(request, LoginSchema);
    const profile = await signIn(credentials, authDependencies(services));
    return withSession(NextResponse.json({ user: publicProfile(profile) }), profile, services);
  },
);
