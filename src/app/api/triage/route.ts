import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { processTriageRequest } from '@/application/use-cases/process-triage-request';
import { aiFor } from '@/infrastructure/composition/ai-for-actor';
import { getRuntimeServices, type RuntimeServices } from '@/infrastructure/composition/service-factory';
import { assertOriginAllowed, clientIdentifier, readJsonBody } from '@/infrastructure/security/request-guard';
import { AppError, invalidInput, toAppError } from '@/shared/errors/app-error';
import { logEvent } from '@/shared/logging/logger';
import { TriageRequestSchema } from '@/shared/validation/triage-input-schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function enforceRateLimit(request: Request, services: RuntimeServices): void {
  const decision = services.rateLimiter.check(clientIdentifier(request));
  if (!decision.allowed) {
    throw new AppError({
      code: 'RATE_LIMITED',
      httpStatus: 429,
      userMessage: 'Too many reports from this device in a short time.',
      recovery: 'Wait a moment and try again. If anyone is in danger, call 112 now.',
      retryable: true,
      retryAfterSeconds: decision.retryAfterSeconds,
    });
  }
}

function errorResponse(error: unknown, requestId: string): NextResponse {
  const appError = toAppError(error);
  logEvent('error', appError.internalDetail ?? appError.userMessage, {
    requestId,
    stage: 'triage',
    meta: { code: appError.code },
  });
  const headers: Record<string, string> = { 'Cache-Control': 'no-store', 'X-Request-Id': requestId };
  if (appError.retryAfterSeconds !== undefined) {
    headers['Retry-After'] = String(appError.retryAfterSeconds);
  }
  return NextResponse.json(appError.toPublicBody(requestId), { status: appError.httpStatus, headers });
}

export async function POST(request: Request): Promise<NextResponse> {
  const requestId = randomUUID();
  try {
    const services = getRuntimeServices();
    assertOriginAllowed(request, services.config.allowedOrigins);
    enforceRateLimit(request, services);
    const parsed = TriageRequestSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      throw invalidInput(parsed.error.issues[0]?.message ?? 'Invalid report.');
    }
    // Anonymous endpoint: platform key, still metered (user_id = null).
    const { deps } = await aiFor(null, services);
    const plan = await processTriageRequest(parsed.data, deps.triage, request.signal);
    logEvent('info', 'Triage completed', {
      requestId,
      stage: 'complete',
      latencyMs: plan.latencyMs,
      meta: { severity: plan.severity, engine: plan.engine, review: plan.requiresHumanReview },
    });
    return NextResponse.json(plan, {
      headers: { 'Cache-Control': 'no-store', 'X-Request-Id': requestId },
    });
  } catch (error) {
    return errorResponse(error, requestId);
  }
}
