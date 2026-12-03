import type { GenerateContentClient } from './gemini-triage-extractor';

export interface MeterReading {
  readonly model: string;
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly latencyMs: number;
  readonly success: boolean;
}

/**
 * Decorator that meters every `generateContent` call (tokens from `usageMetadata`, latency,
 * outcome) without the Gemini adapters knowing about usage tracking at all.
 */
export function meteredClient(
  inner: GenerateContentClient,
  onReading: (reading: MeterReading) => void,
): GenerateContentClient {
  const generateContent: GenerateContentClient['models']['generateContent'] = async (params) => {
    const startedAt = Date.now();
    try {
      const response = await inner.models.generateContent(params);
      const usage = response.usageMetadata;
      onReading({
        model: params.model,
        inputTokens: usage?.promptTokenCount ?? 0,
        outputTokens: (usage?.candidatesTokenCount ?? 0) + (usage?.thoughtsTokenCount ?? 0),
        latencyMs: Date.now() - startedAt,
        success: true,
      });
      return response;
    } catch (error) {
      onReading({
        model: params.model,
        inputTokens: 0,
        outputTokens: 0,
        latencyMs: Date.now() - startedAt,
        success: false,
      });
      throw error;
    }
  };
  return { models: { generateContent } };
}
