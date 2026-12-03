import type { EvidenceRecord, KeyFact } from '@/domain/models/triage';
import type { RedFlagRule } from './emergency-prescreen';

const MIN_TOKEN_LENGTH = 4;
const CORROBORATION_RATIO = 0.5;

function significantTokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length >= MIN_TOKEN_LENGTH);
}

/** True when at least half of the fact's significant words appear in the reporter's own text. */
export function isCorroboratedByNarrative(statement: string, narrative: string): boolean {
  const tokens = significantTokens(statement);
  if (tokens.length === 0) {
    return false;
  }
  const narrativeTokens = new Set(significantTokens(narrative));
  const matches = tokens.filter((token) => narrativeTokens.has(token)).length;
  return matches / tokens.length >= CORROBORATION_RATIO;
}

function verifyFact(fact: KeyFact, narrative: string, hasMedia: boolean): EvidenceRecord {
  if (fact.source === 'AI_INFERENCE') {
    return {
      ...fact,
      status: 'UNVERIFIED',
      note: 'Model inference. Confirm on site before acting.',
    };
  }
  if (fact.source === 'OBSERVED_IN_MEDIA') {
    return hasMedia
      ? { ...fact, status: 'CONSISTENT', note: 'Seen in the attached photo, document or audio.' }
      : { ...fact, status: 'CONFLICT', note: 'Claimed from media, but no media was attached.' };
  }
  return isCorroboratedByNarrative(fact.statement, narrative)
    ? { ...fact, status: 'CONSISTENT', note: "Matches the reporter's own words." }
    : { ...fact, status: 'UNVERIFIED', note: 'Paraphrased or translated; not word-matched.' };
}

export interface EvidenceInput {
  readonly facts: readonly KeyFact[];
  readonly flags: readonly RedFlagRule[];
  readonly narrative: string;
  readonly hasMedia: boolean;
  readonly severityConflict: boolean;
  readonly external: readonly EvidenceRecord[];
}

/** Builds the provenance ledger that separates verified facts from claims and inferences. */
export function buildEvidenceLedger(input: EvidenceInput): EvidenceRecord[] {
  const ruleEvidence: EvidenceRecord[] = input.flags.map((flag) => ({
    statement: flag.label,
    source: 'SAFETY_RULE',
    status: 'VERIFIED',
    note: 'Deterministic multilingual safety rule matched the report text.',
  }));
  const conflict: EvidenceRecord[] = input.severityConflict
    ? [
        {
          statement: 'AI under-estimated severity',
          source: 'SAFETY_RULE',
          status: 'CONFLICT',
          note: 'Severity raised to the level the safety rules require.',
        },
      ]
    : [];
  const facts = input.facts.map((fact) => verifyFact(fact, input.narrative, input.hasMedia));
  return [...ruleEvidence, ...conflict, ...input.external, ...facts];
}
