import type { Engine, Extraction } from '@/domain/models/triage';
import type { NormalizedTriageInput } from '@/domain/services/normalize-input';

export interface ExtractionResult {
  readonly extraction: Extraction;
  readonly engine: Engine;
  readonly model: string;
}

/** Converts a normalised, untrusted report into a structured extraction. */
export interface TriageExtractorPort {
  extract(input: NormalizedTriageInput, signal?: AbortSignal): Promise<ExtractionResult>;
}
