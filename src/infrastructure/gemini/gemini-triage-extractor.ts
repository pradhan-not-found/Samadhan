import { GoogleGenAI, type Part } from '@google/genai';
import { z } from 'zod';
import type { ExtractionResult, TriageExtractorPort } from '@/application/ports/triage-extractor';
import type { NormalizedTriageInput } from '@/domain/services/normalize-input';
import { AppError } from '@/shared/errors/app-error';
import { ExtractionSchema } from '@/shared/validation/extraction-schema';
import { TRIAGE_SYSTEM_INSTRUCTION, UNTRUSTED_END, UNTRUSTED_START } from './triage-prompt';

export interface GeminiAdapterConfig {
  readonly apiKey: string;
  readonly model: string;
  readonly timeoutMs: number;
  readonly maxOutputTokens: number;
}

/** Minimal surface of the SDK we depend on, so tests can inject a fake client. */
export interface GenerateContentClient {
  readonly models: Pick<GoogleGenAI['models'], 'generateContent'>;
}

const EXTRACTION_JSON_SCHEMA = z.toJSONSchema(ExtractionSchema);

export function buildPromptParts(input: NormalizedTriageInput): Part[] {
  const narrative = input.narrative.length > 0 ? input.narrative : '(No text provided. Analyse the attachments.)';
  const parts: Part[] = [{ text: `${UNTRUSTED_START}\n${narrative}\n${UNTRUSTED_END}` }];
  for (const attachment of input.attachments) {
    parts.push({ inlineData: { data: attachment.base64Data, mimeType: attachment.mimeType } });
  }
  return parts;
}

function providerError(detail: string): AppError {
  return new AppError({
    code: 'PROVIDER_ERROR',
    httpStatus: 502,
    userMessage: 'The AI service returned an unusable response.',
    recovery: 'Please retry. Safety rules still apply to your report.',
    retryable: true,
    internalDetail: detail,
  });
}

export function parseExtraction(rawText: string | undefined): ExtractionResult['extraction'] {
  if (!rawText || rawText.trim().length === 0) {
    throw providerError('Gemini returned an empty response');
  }
  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    throw providerError('Gemini returned malformed JSON');
  }
  const parsed = ExtractionSchema.safeParse(json);
  if (!parsed.success) {
    throw providerError(`Gemini output failed schema validation: ${parsed.error.message}`);
  }
  return parsed.data;
}

/** Gemini adapter: multimodal, schema-constrained, time-bounded structured extraction. */
export class GeminiTriageExtractor implements TriageExtractorPort {
  private readonly client: GenerateContentClient;

  constructor(
    private readonly config: GeminiAdapterConfig,
    client?: GenerateContentClient,
  ) {
    this.client = client ?? new GoogleGenAI({ apiKey: config.apiKey });
  }

  async extract(input: NormalizedTriageInput, signal?: AbortSignal): Promise<ExtractionResult> {
    const timeout = AbortSignal.timeout(this.config.timeoutMs);
    const response = await this.client.models.generateContent({
      model: this.config.model,
      contents: [{ role: 'user', parts: buildPromptParts(input) }],
      config: {
        systemInstruction: TRIAGE_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseJsonSchema: EXTRACTION_JSON_SCHEMA,
        temperature: 0.1,
        maxOutputTokens: this.config.maxOutputTokens,
        abortSignal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      },
    });
    return {
      extraction: parseExtraction(response.text),
      engine: 'gemini',
      model: this.config.model,
    };
  }
}
