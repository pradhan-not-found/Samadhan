import type { Extraction, IssueCategory, Severity } from '@/domain/models/triage';
import { maxSeverity, severityRank } from '@/domain/models/triage';
import type { PreScreenResult } from './emergency-prescreen';

export const LOW_CONFIDENCE_THRESHOLD = 0.6;

const EMERGENCY_CATEGORIES: ReadonlySet<IssueCategory> = new Set<IssueCategory>([
  'MEDICAL_EMERGENCY',
  'FIRE_HAZARD',
  'ROAD_ACCIDENT',
  'FLOOD_WEATHER',
  'ELECTRICAL_HAZARD',
  'GAS_LEAK',
  'PUBLIC_SAFETY',
  'WOMEN_CHILD_SAFETY',
  'MENTAL_HEALTH',
]);

export interface RiskInput {
  readonly extraction: Extraction;
  readonly preScreen: PreScreenResult;
  readonly injectionSuspected: boolean;
  readonly hasCoordinates: boolean;
}

export interface RiskAssessment {
  readonly category: IssueCategory;
  readonly severity: Severity;
  readonly lifeThreatening: boolean;
  readonly rationale: readonly string[];
  readonly reviewReasons: readonly string[];
  readonly severityConflict: boolean;
}

export function isEmergencyCategory(category: IssueCategory): boolean {
  return EMERGENCY_CATEGORIES.has(category);
}

/** A safety rule overrides the model's category only when the model under-classified an emergency. */
export function resolveCategory(aiCategory: IssueCategory, hint: IssueCategory | null): IssueCategory {
  if (hint !== null && isEmergencyCategory(hint) && !isEmergencyCategory(aiCategory)) {
    return hint;
  }
  return aiCategory;
}

function hasUsableLocation(input: RiskInput): boolean {
  const { location } = input.extraction;
  return input.hasCoordinates || location.description.length > 0 || location.city.length > 0;
}

function collectReviewReasons(input: RiskInput, category: IssueCategory, conflict: boolean): string[] {
  const reasons: string[] = [];
  if (input.extraction.confidence < LOW_CONFIDENCE_THRESHOLD) {
    reasons.push(`AI confidence ${Math.round(input.extraction.confidence * 100)}% is below 60%.`);
  }
  if (conflict) {
    reasons.push('AI severity was lower than the safety rules require; escalated automatically.');
  }
  if (category !== input.extraction.category) {
    reasons.push('Safety rules re-classified the category the AI proposed.');
  }
  if (input.injectionSuspected) {
    reasons.push('Report contains instruction-like text; treated strictly as data.');
  }
  if (!hasUsableLocation(input)) {
    reasons.push('Location is missing or unclear.');
  }
  return reasons;
}

/**
 * Conservative fusion of the model's judgement and deterministic rules:
 * severity can only be raised by rules, never lowered.
 */
export function assessRisk(input: RiskInput): RiskAssessment {
  const { extraction, preScreen } = input;
  const category = resolveCategory(extraction.category, preScreen.categoryHint);
  const severityConflict = severityRank(extraction.severity) < severityRank(preScreen.minimumSeverity);
  const lifeThreatening = extraction.lifeThreatening || preScreen.minimumSeverity === 'CRITICAL';

  let severity = maxSeverity(extraction.severity, preScreen.minimumSeverity);
  if (lifeThreatening) {
    severity = 'CRITICAL';
  }

  const rationale = [
    `AI assessed severity as ${extraction.severity}.`,
    ...preScreen.flags.map((flag) => `Safety rule matched: ${flag.label} (min ${flag.minimumSeverity}).`),
  ];
  if (lifeThreatening) {
    rationale.push('Potential threat to life: escalated to CRITICAL.');
  }

  return {
    category,
    severity,
    lifeThreatening,
    rationale,
    reviewReasons: collectReviewReasons(input, category, severityConflict),
    severityConflict,
  };
}
