import { AppError, invalidInput } from '@/shared/errors/app-error';

/** 3 attachments × 4 MB, base64-inflated, plus text fields. */
export const MAX_BODY_BYTES = 17 * 1024 * 1024;

export function clientIdentifier(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded && forwarded.length > 0 ? forwarded : (request.headers.get('x-real-ip') ?? 'anonymous');
}

/** Same-origin by default; extra origins must be explicitly allow-listed. */
export function assertOriginAllowed(request: Request, allowedOrigins: readonly string[]): void {
  const origin = request.headers.get('origin');
  if (origin === null) {
    return;
  }
  // Behind a proxy (Vercel, Cloud Run) the public host may arrive as x-forwarded-host.
  const hosts = [request.headers.get('x-forwarded-host'), request.headers.get('host')].filter(
    (value): value is string => value !== null && value.length > 0,
  );
  const sameOrigin = hosts.some((host) => origin === `https://${host}` || origin === `http://${host}`);
  if (!sameOrigin && !allowedOrigins.includes(origin)) {
    throw new AppError({
      code: 'FORBIDDEN_ORIGIN',
      httpStatus: 403,
      userMessage: 'Requests from this origin are not allowed.',
      recovery: 'Open Samadhan from its official address.',
      retryable: false,
    });
  }
}

function tooLarge(): AppError {
  return new AppError({
    code: 'PAYLOAD_TOO_LARGE',
    httpStatus: 413,
    userMessage: 'The report is too large.',
    recovery: 'Attach at most 3 files of up to 4 MB each.',
    retryable: false,
  });
}

/** Reads a JSON body while enforcing content type and a hard streaming size cap. */
export async function readJsonBody(request: Request): Promise<unknown> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().startsWith('application/json')) {
    throw new AppError({
      code: 'UNSUPPORTED_MEDIA',
      httpStatus: 415,
      userMessage: 'Reports must be sent as JSON.',
      recovery: 'Submit the report from the Samadhan form.',
      retryable: false,
    });
  }
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > MAX_BODY_BYTES) {
    throw tooLarge();
  }
  const text = await readBounded(request);
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw invalidInput('The report could not be read (malformed JSON).');
  }
}

async function readBounded(request: Request): Promise<string> {
  if (!request.body) {
    return '';
  }
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    total += chunk.value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw tooLarge();
    }
    chunks.push(chunk.value);
  }
  return Buffer.concat(chunks).toString('utf8');
}
