import { NextResponse } from 'next/server';
import { apiHandler, clearSession } from '@/infrastructure/http/api-handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = apiHandler({ auth: 'public', stage: 'auth.logout' }, ({ services }) =>
  Promise.resolve(clearSession(NextResponse.json({ ok: true }), services)),
);
