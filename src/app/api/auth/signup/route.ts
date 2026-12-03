import { NextResponse } from 'next/server';
import { signUp } from '@/application/use-cases/account-commands';
import { apiHandler, parseBody, publicProfile, withSession } from '@/infrastructure/http/api-handler';
import { SignUpSchema } from '@/shared/validation/report-schemas';
import { authDependencies } from '../auth-deps';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = apiHandler(
  { auth: 'public', stage: 'auth.signup', rateLimited: true },
  async ({ request, services }) => {
    const input = await parseBody(request, SignUpSchema);
    const profile = await signUp(input, authDependencies(services));
    return withSession(NextResponse.json({ user: publicProfile(profile) }, { status: 201 }), profile, services);
  },
);
