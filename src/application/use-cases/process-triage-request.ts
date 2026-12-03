import type { EvidenceRecord, Extraction, TriagePlan } from '@/domain/models/triage';
import { applyActionPolicy } from '@/domain/policies/action-policy';
import { routeToDepartment } from '@/domain/policies/department-routing';
import { detectRedFlags } from '@/domain/policies/emergency-prescreen';
import { buildEvidenceLedger } from '@/domain/policies/evidence-verification';
import { uniqueContacts } from '@/domain/policies/helplines';
import { assessRisk } from '@/domain/policies/risk-assessment';
import {
  normalizeTriageInput,
  type NormalizedTriageInput,
  type RawTriageRequest,
} from '@/domain/services/normalize-input';
import { invalidInput } from '@/shared/errors/app-error';
import { verifyAttachmentSignature } from '@/shared/validation/file-signature';
import type { TriageRequest } from '@/shared/validation/triage-input-schema';
import type { ContextVerifierPort } from '../ports/context-verifier';
import type { ExtractionResult, TriageExtractorPort } from '../ports/triage-extractor';

export interface TriageDependencies {
  readonly extractor: TriageExtractorPort;
  readonly fallbackExtractor: TriageExtractorPort;
  readonly verifier: ContextVerifierPort;
  readonly createTicketId: () => string;
  readonly now: () => Date;
}

function assertAttachmentsAuthentic(request: TriageRequest): void {
  for (const attachment of request.attachments) {
    const check = verifyAttachmentSignature(attachment.base64Data, attachment.mimeType);
    if (!check.valid) {
      throw invalidInput(`${attachment.name}: ${check.reason}`, 'Attach a genuine image, PDF or audio file.');
    }
  }
}

async function extractWithFallback(
  input: NormalizedTriageInput,
  deps: TriageDependencies,
  signal?: AbortSignal,
): Promise<{ readonly result: ExtractionResult; readonly degraded: boolean }> {
  try {
    return { result: await deps.extractor.extract(input, signal), degraded: false };
  } catch {
    // Life-safety guidance must never depend on AI availability.
    return { result: await deps.fallbackExtractor.extract(input, signal), degraded: true };
  }
}

async function safeVerify(
  deps: TriageDependencies,
  extraction: Extraction,
  input: NormalizedTriageInput,
  signal?: AbortSignal,
): Promise<readonly EvidenceRecord[]> {
  try {
    return await deps.verifier.verify(
      { category: extraction.category, location: extraction.location, coordinates: input.coordinates },
      signal,
    );
  } catch {
    return [];
  }
}

function missingInformation(extraction: Extraction, input: NormalizedTriageInput): string[] {
  const items = [...extraction.missingInformation];
  const { location } = extraction;
  const hasLocation = input.coordinates !== null || location.description.length > 0 || location.city.length > 0;
  if (!hasLocation) {
    items.unshift('Exact address or nearest landmark');
  }
  return [...new Set(items)].slice(0, 6);
}

interface AssembleContext {
  readonly input: NormalizedTriageInput;
  readonly result: ExtractionResult;
  readonly degraded: boolean;
  readonly preScreen: ReturnType<typeof detectRedFlags>;
  readonly risk: ReturnType<typeof assessRisk>;
  readonly external: readonly EvidenceRecord[];
}

function reviewReasonsFor(degraded: boolean, risk: AssembleContext['risk']): readonly string[] {
  return degraded
    ? ['AI service unavailable; produced by the offline safety engine.', ...risk.reviewReasons]
    : risk.reviewReasons;
}

function evidenceFor({ input, result, preScreen, risk, external }: AssembleContext): TriagePlan['evidence'] {
  return buildEvidenceLedger({
    facts: result.extraction.keyFacts,
    flags: preScreen.flags,
    narrative: input.narrative,
    hasMedia: input.attachments.length > 0,
    severityConflict: risk.severityConflict,
    external,
  });
}

/** Pure assembly of the final plan from the pipeline's intermediate results. */
function assemblePlan(context: AssembleContext, deps: TriageDependencies, startedAt: number): TriagePlan {
  const { input, result, degraded, preScreen, risk } = context;
  const { extraction } = result;
  const department = routeToDepartment(risk.category);
  const emergencyContacts = uniqueContacts([...preScreen.contacts, ...department.contacts]);
  const policy = applyActionPolicy({
    modelActions: extraction.recommendedActions,
    flags: preScreen.flags,
    severity: risk.severity,
    contacts: emergencyContacts,
  });
  const reviewReasons = reviewReasonsFor(degraded, risk);

  return {
    ticketId: deps.createTicketId(),
    createdAt: deps.now().toISOString(),
    engine: result.engine,
    model: result.model,
    degraded,
    modalities: input.modalities,
    summary: extraction.summary,
    detectedLanguage: extraction.detectedLanguage,
    englishTranslation: extraction.englishTranslation,
    category: risk.category,
    severity: risk.severity,
    severityRationale: risk.rationale,
    lifeThreatening: risk.lifeThreatening,
    department,
    emergencyContacts,
    location: extraction.location,
    coordinates: input.coordinates,
    keywords: extraction.keywords,
    evidence: evidenceFor(context),
    actions: policy.actions,
    blockedActionCount: policy.blockedCount,
    missingInformation: missingInformation(extraction, input),
    healthRecord: extraction.healthRecord,
    requiresHumanReview: reviewReasons.length > 0,
    reviewReasons: [...reviewReasons],
    confidence: extraction.confidence,
    latencyMs: Math.max(0, deps.now().getTime() - startedAt),
  };
}

/** Orchestrates: normalise → pre-screen → extract → verify → assess → route → filter actions. */
export async function processTriageRequest(
  request: TriageRequest,
  deps: TriageDependencies,
  signal?: AbortSignal,
): Promise<TriagePlan> {
  const startedAt = deps.now().getTime();
  assertAttachmentsAuthentic(request);
  const input = normalizeTriageInput(request satisfies RawTriageRequest);
  const preScreen = detectRedFlags(input.narrative);
  const { result, degraded } = await extractWithFallback(input, deps, signal);
  const risk = assessRisk({
    extraction: result.extraction,
    preScreen,
    injectionSuspected: input.injectionSuspected,
    hasCoordinates: input.coordinates !== null,
  });
  const external = await safeVerify(deps, { ...result.extraction, category: risk.category }, input, signal);
  return assemblePlan({ input, result, degraded, preScreen, risk, external }, deps, startedAt);
}
