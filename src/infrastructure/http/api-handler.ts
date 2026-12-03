import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import type { z } from 'zod';
import type { UserProfile } from '@/domain/models/report';
import { AppError, forbidden, invalidInput, toAppError, unauthenticated } from '@/shared/errors/app-error';
import { logEvent } from '@/shared/logging/logger';
import { getRuntimeServices, type RuntimeServices } from '../composition/service-factory';
import { assertOriginAllowed, clientIdentifier, readJsonBody } from '../security/request-guard';
import {
  createSessionToken,
  SESSION_COOKIE,
  sessionCookieOptions,
  verifySessionToken,
} from '../security/session-token';

/** public: anyone; optional: actor resolved if signed in; user: any signed-in role; admin: department staff. */
export type AuthLevel = 'public' | 'optional' | 'user' | 'admin';

export interface ApiContext {
  readonly request: Request;
  readonly services: RuntimeServices;
  readonly requestId: string;
  readonly actor: UserProfile | null;
  readonly params: Readonly<Record<string, string>>;
}

export interface ApiOptions {
  readonly auth: AuthLevel;
  readonly stage: string;
  /** Mutating and model-calling endpoints are rate limited per client. */
  readonly rateLimited?: boolean;
}

export type ApiResult = NextResponse | object;

// Next 16 passes a context to every route handler, but `params` resolves to `undefined` on
// routes without dynamic segments, so both levels are optional here.
type RouteContext = { params?: Promise<Record<string, string | string[]> | undefined> };

const NO_STORE = 'no-store';

export function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.get('cookie') ?? '';
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return undefined;
}

async function resolveActor(request: Request, services: RuntimeServices): Promise<UserProfile | null> {
  const claims = verifySessionToken(readCookie(request, SESSION_COOKIE), services.sessionSecret);
  return claims === null ? null : services.accounts.getProfile(claims.uid);
}

function authorize(level: AuthLevel, actor: UserProfile | null): void {
  if ((level === 'user' || level === 'admin') && actor === null) {
    throw unauthenticated();
  }
  if (level === 'admin' && actor?.role !== 'admin') {
    throw forbidden();
  }
}

function enforceRateLimit(request: Request, services: RuntimeServices): void {
  const decision = services.rateLimiter.check(clientIdentifier(request));
  if (!decision.allowed) {
    throw new AppError({
      code: 'RATE_LIMITED',
      httpStatus: 429,
      userMessage: 'Too many requests from this device in a short time.',
      recovery: 'Wait a moment and try again. If anyone is in danger, call 112 now.',
      retryable: true,
      retryAfterSeconds: decision.retryAfterSeconds,
    });
  }
}

function errorResponse(error: unknown, requestId: string, stage: string): NextResponse {
  const appError = toAppError(error);
  logEvent(appError.httpStatus >= 500 ? 'error' : 'warn', appError.internalDetail ?? appError.userMessage, {
    requestId,
    stage,
    meta: { code: appError.code },
  });
  const headers: Record<string, string> = { 'Cache-Control': NO_STORE, 'X-Request-Id': requestId };
  if (appError.retryAfterSeconds !== undefined) {
    headers['Retry-After'] = String(appError.retryAfterSeconds);
  }
  return NextResponse.json(appError.toPublicBody(requestId), { status: appError.httpStatus, headers });
}

async function flattenParams(context: RouteContext | undefined): Promise<Record<string, string>> {
  const raw = (await context?.params) ?? {};
  return Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, Array.isArray(value) ? value.join('/') : value]),
  );
}

/**
 * One wrapper for every API route: request ID, origin check, rate limit, session
 * actor lookup, role authorisation and a uniform, leak-free error body.
 */
export function apiHandler(options: ApiOptions, handle: (context: ApiContext) => Promise<ApiResult>) {
  return async (request: Request, routeContext?: RouteContext): Promise<NextResponse> => {
    const requestId = randomUUID();
    try {
      const services = getRuntimeServices();
      if (request.method !== 'GET') {
        assertOriginAllowed(request, services.config.allowedOrigins);
      }
      if (options.rateLimited === true) {
        enforceRateLimit(request, services);
      }
      const actor = options.auth === 'public' ? null : await resolveActor(request, services);
      authorize(options.auth, actor);
      const params = await flattenParams(routeContext);
      const result = await handle({ request, services, requestId, actor, params });
      const response = result instanceof NextResponse ? result : NextResponse.json(result);
      response.headers.set('Cache-Control', NO_STORE);
      response.headers.set('X-Request-Id', requestId);
      return response;
    } catch (error) {
      return errorResponse(error, requestId, options.stage);
    }
  };
}

/** Reads a JSON body (size-capped) and validates it against a Zod schema. */
export async function parseBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
  const parsed = schema.safeParse(await readJsonBody(request));
  if (!parsed.success) {
    throw invalidInput(parsed.error.issues[0]?.message ?? 'Invalid request.');
  }
  return parsed.data;
}

/** Profile fields safe to send to the browser (never tokens or hashes). */
export function publicProfile(profile: UserProfile) {
  return {
    id: profile.id,
    email: profile.email,
    name: profile.name,
    role: profile.role,
    ward: profile.ward,
    stateRegion: profile.stateRegion,
    bio: profile.bio,
    impactScore: profile.impactScore,
  };
}

/** Issues the HttpOnly session cookie; the role in the token is mirrored from the server-side profile. */
export function withSession(response: NextResponse, profile: UserProfile, services: RuntimeServices): NextResponse {
  const token = createSessionToken({ uid: profile.id, role: profile.role }, services.sessionSecret);
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(services.config.isProduction));
  return response;
}

export function clearSession(response: NextResponse, services: RuntimeServices): NextResponse {
  response.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions(services.config.isProduction), maxAge: 0 });
  return response;
}

/** Narrows the actor for handlers registered with `auth: 'user' | 'admin'`. */
export function requireActor(actor: UserProfile | null): UserProfile {
  if (actor === null) {
    throw unauthenticated();
  }
  return actor;
}
