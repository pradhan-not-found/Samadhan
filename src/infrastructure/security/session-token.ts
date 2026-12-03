import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { USER_ROLES } from '@/domain/models/report';

export const SESSION_COOKIE = 'smd_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

const SessionSchema = z.object({
  uid: z.string().min(1),
  role: z.enum(USER_ROLES),
  exp: z.number().int(),
});
export type SessionClaims = z.infer<typeof SessionSchema>;

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

/** Compact HMAC-SHA256 token: base64url(JSON claims) + "." + signature. */
export function createSessionToken(
  claims: Omit<SessionClaims, 'exp'>,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): string {
  const payload = Buffer.from(JSON.stringify({ ...claims, exp: nowSeconds + SESSION_TTL_SECONDS })).toString(
    'base64url',
  );
  return `${payload}.${sign(payload, secret)}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): SessionClaims | null {
  const [payload, signature] = token?.split('.') ?? [];
  if (!payload || !signature) {
    return null;
  }
  const expected = Buffer.from(sign(payload, secret));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return null;
  }
  try {
    const claims = SessionSchema.parse(JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')));
    return claims.exp > nowSeconds ? claims : null;
  } catch {
    return null;
  }
}

export function sessionCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  };
}
