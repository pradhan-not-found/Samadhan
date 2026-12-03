import { GoogleGenAI } from '@google/genai';
import type { AiOperation, KeySource } from '@/application/ports/ai-usage';
import type { ImageAnalyzerPort } from '@/application/ports/repositories';
import type { ReportDependencies } from '@/application/use-cases/report-commands';
import type { UserProfile } from '@/domain/models/report';
import { logEvent } from '@/shared/logging/logger';
import { GeminiImageAnalyzer } from '../gemini/gemini-image-analyzer';
import { GeminiTriageExtractor, type GeminiAdapterConfig } from '../gemini/gemini-triage-extractor';
import { meteredClient } from '../gemini/metered-client';
import { geminiConfig, type RuntimeServices } from './service-factory';

export interface ActorAi {
  readonly deps: ReportDependencies;
  /** Which key powers this request: the user's own, the platform's, or none (offline rules). */
  readonly keySource: KeySource | 'offline';
}

function recorder(services: RuntimeServices, actor: UserProfile | null, operation: AiOperation, keySource: KeySource) {
  return (reading: {
    model: string;
    inputTokens: number;
    outputTokens: number;
    latencyMs: number;
    success: boolean;
  }) => {
    // Metering must never fail or slow down the citizen's request.
    void services.usage
      .record({ ...reading, userId: actor?.id ?? null, operation, keySource, createdAt: services.now().toISOString() })
      .catch((error: unknown) => {
        logEvent('warn', 'AI usage could not be recorded', {
          meta: { reason: error instanceof Error ? error.message : 'unknown' },
        });
      });
  };
}

function geminiAdapters(
  services: RuntimeServices,
  actor: UserProfile | null,
  config: GeminiAdapterConfig,
  keySource: KeySource,
) {
  const sdk = new GoogleGenAI({ apiKey: config.apiKey });
  const extractor = new GeminiTriageExtractor(
    config,
    meteredClient(sdk, recorder(services, actor, 'triage', keySource)),
  );
  const imageAnalyzer: ImageAnalyzerPort = new GeminiImageAnalyzer(
    config,
    meteredClient(sdk, recorder(services, actor, 'image', keySource)),
  );
  return { extractor, imageAnalyzer };
}

/**
 * Per-request AI wiring. A user who saved their own Gemini key is served (and billed) on that
 * key; everyone else uses the platform key. Every Gemini call is metered either way, and the
 * offline safety engine remains the fallback whenever Gemini fails.
 */
export async function aiFor(actor: UserProfile | null, services: RuntimeServices): Promise<ActorAi> {
  const platform = geminiConfig(services.config);
  const ownKey = actor && services.keyVault ? await services.keyVault.reveal(actor.id) : null;
  const base: Omit<GeminiAdapterConfig, 'apiKey'> = {
    model: services.config.geminiModel,
    timeoutMs: services.config.geminiTimeoutMs,
    maxOutputTokens: services.config.geminiMaxOutputTokens,
  };
  const choice: { config: GeminiAdapterConfig; keySource: KeySource } | null =
    ownKey !== null
      ? { config: { ...base, apiKey: ownKey }, keySource: 'own' }
      : platform && { config: platform, keySource: 'platform' };
  if (choice === null) {
    return { deps: services.reportDeps, keySource: 'offline' };
  }
  const { extractor, imageAnalyzer } = geminiAdapters(services, actor, choice.config, choice.keySource);
  return {
    deps: { reports: services.reports, imageAnalyzer, triage: { ...services.triage, extractor } },
    keySource: choice.keySource,
  };
}
