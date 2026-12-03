import type { ApiKeyVerifier } from '@/application/ports/ai-usage';
import { AppError } from '@/shared/errors/app-error';

const MODELS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1';
const VERIFY_TIMEOUT_MS = 8000;

/**
 * Verifies a Gemini key with a free, read-only `models.list` call. The key travels in the
 * `x-goog-api-key` header (never in a URL, so it cannot leak into logs).
 */
export class GeminiKeyVerifier implements ApiKeyVerifier {
  async verify(apiKey: string, signal?: AbortSignal): Promise<boolean> {
    const response = await fetch(MODELS_ENDPOINT, {
      headers: { 'x-goog-api-key': apiKey },
      signal: signal ?? AbortSignal.timeout(VERIFY_TIMEOUT_MS),
      cache: 'no-store',
    });
    if (response.ok) {
      return true;
    }
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      return false;
    }
    throw new AppError({
      code: 'PROVIDER_ERROR',
      httpStatus: 502,
      userMessage: 'Google could not verify the key right now.',
      recovery: 'Please try again in a minute.',
      retryable: true,
      internalDetail: `Gemini key verification returned HTTP ${String(response.status)}`,
    });
  }
}
