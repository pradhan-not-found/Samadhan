import type { EvidenceRecord, GeoPoint, IssueCategory, LocationDetails } from '@/domain/models/triage';

export interface VerificationContext {
  readonly category: IssueCategory;
  readonly location: LocationDetails;
  readonly coordinates: GeoPoint | null;
}

/** Corroborates a report against independent public data (e.g. live weather). */
export interface ContextVerifierPort {
  verify(context: VerificationContext, signal?: AbortSignal): Promise<readonly EvidenceRecord[]>;
}
