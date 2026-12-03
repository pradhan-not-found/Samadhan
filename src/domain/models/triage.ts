/**
 * Core domain vocabulary for Samadhan. Pure types and constants only:
 * no framework, SDK or I/O dependencies are allowed in the domain layer.
 */

export const SEVERITY_LEVELS = ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] as const;
export type Severity = (typeof SEVERITY_LEVELS)[number];

export const ISSUE_CATEGORIES = [
  'MEDICAL_EMERGENCY',
  'FIRE_HAZARD',
  'ROAD_ACCIDENT',
  'FLOOD_WEATHER',
  'ELECTRICAL_HAZARD',
  'GAS_LEAK',
  'PUBLIC_SAFETY',
  'WOMEN_CHILD_SAFETY',
  'MENTAL_HEALTH',
  'PUBLIC_HEALTH',
  'ROAD_INFRASTRUCTURE',
  'WATER_SUPPLY',
  'SANITATION_WASTE',
  'STREETLIGHT_POWER',
  'OTHER',
] as const;
export type IssueCategory = (typeof ISSUE_CATEGORIES)[number];

export const FACT_SOURCES = ['USER_REPORTED', 'OBSERVED_IN_MEDIA', 'AI_INFERENCE'] as const;
export type FactSource = (typeof FACT_SOURCES)[number];

export const VERIFICATION_STATUSES = ['VERIFIED', 'CONSISTENT', 'UNVERIFIED', 'CONFLICT'] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const ACTION_ACTORS = ['CITIZEN', 'AUTHORITY', 'EMERGENCY_SERVICES'] as const;
export type ActionActor = (typeof ACTION_ACTORS)[number];

export const ACTION_URGENCIES = ['IMMEDIATE', 'WITHIN_24H', 'ROUTINE'] as const;
export type ActionUrgency = (typeof ACTION_URGENCIES)[number];

export const INPUT_MODALITIES = ['TEXT', 'VOICE', 'IMAGE', 'DOCUMENT', 'AUDIO', 'LOCATION'] as const;
export type InputModality = (typeof INPUT_MODALITIES)[number];

export interface GeoPoint {
  readonly latitude: number;
  readonly longitude: number;
}

export interface LocationDetails {
  readonly description: string;
  readonly landmark: string;
  readonly city: string;
}

export interface KeyFact {
  readonly statement: string;
  readonly source: FactSource;
}

export interface RecommendedAction {
  readonly title: string;
  readonly detail: string;
  readonly actor: ActionActor;
  readonly urgency: ActionUrgency;
}

export interface HealthRecord {
  readonly conditions: readonly string[];
  readonly medications: readonly string[];
  readonly allergies: readonly string[];
}

/** Structured interpretation of a messy report, produced by Gemini or the offline engine. */
export interface Extraction {
  readonly summary: string;
  readonly detectedLanguage: string;
  readonly englishTranslation: string;
  readonly category: IssueCategory;
  readonly severity: Severity;
  readonly lifeThreatening: boolean;
  readonly location: LocationDetails;
  readonly keyFacts: readonly KeyFact[];
  readonly keywords: readonly string[];
  readonly missingInformation: readonly string[];
  readonly recommendedActions: readonly RecommendedAction[];
  readonly healthRecord: HealthRecord;
  readonly confidence: number;
}

export interface EmergencyContact {
  readonly label: string;
  readonly number: string;
}

export interface Department {
  readonly code: string;
  readonly name: string;
  readonly channel: string;
  readonly contacts: readonly EmergencyContact[];
}

export interface EvidenceRecord {
  readonly statement: string;
  readonly source: FactSource | 'SAFETY_RULE' | 'PUBLIC_DATA';
  readonly status: VerificationStatus;
  readonly note: string;
}

export const ENGINES = ['gemini', 'offline-rules'] as const;
export type Engine = (typeof ENGINES)[number];

/** Final, verified, routable output returned to the citizen and the review queue. */
export interface TriagePlan {
  readonly ticketId: string;
  readonly createdAt: string;
  readonly engine: Engine;
  readonly model: string;
  readonly degraded: boolean;
  readonly modalities: readonly InputModality[];
  readonly summary: string;
  readonly detectedLanguage: string;
  readonly englishTranslation: string;
  readonly category: IssueCategory;
  readonly severity: Severity;
  readonly severityRationale: readonly string[];
  readonly lifeThreatening: boolean;
  readonly department: Department;
  readonly emergencyContacts: readonly EmergencyContact[];
  readonly location: LocationDetails;
  readonly coordinates: GeoPoint | null;
  readonly keywords: readonly string[];
  readonly evidence: readonly EvidenceRecord[];
  readonly actions: readonly RecommendedAction[];
  readonly blockedActionCount: number;
  readonly missingInformation: readonly string[];
  readonly healthRecord: HealthRecord;
  readonly requiresHumanReview: boolean;
  readonly reviewReasons: readonly string[];
  readonly confidence: number;
  readonly latencyMs: number;
}

export function severityRank(severity: Severity): number {
  return SEVERITY_LEVELS.indexOf(severity);
}

export function maxSeverity(a: Severity, b: Severity): Severity {
  return severityRank(a) >= severityRank(b) ? a : b;
}
