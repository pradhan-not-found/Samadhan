import type { ExtractionResult, TriageExtractorPort } from '@/application/ports/triage-extractor';
import type { Extraction, IssueCategory, Severity } from '@/domain/models/triage';
import { detectRedFlags } from '@/domain/policies/emergency-prescreen';
import type { NormalizedTriageInput } from '@/domain/services/normalize-input';
import { extractHealthRecord, extractLandmark, findCity } from './text-heuristics';

export const OFFLINE_MODEL_NAME = 'samadhan-offline-rules-v1';
const OFFLINE_CONFIDENCE = 0.55;

const CIVIC_KEYWORDS: readonly (readonly [IssueCategory, RegExp])[] = [
  ['PUBLIC_HEALTH', /fever|dengue|malaria|cholera|diarrh|vomit|prescription|tablet|\bmg\b|बुखार|জ্বর/iu],
  ['ROAD_INFRASTRUCTURE', /pothole|road|drain|footpath|gaddha|सड़क|गड्ढ|রাস্তা/iu],
  ['WATER_SUPPLY', /water supply|no water|pipeline|tap water|contaminated water|पानी|জল নেই/iu],
  ['SANITATION_WASTE', /garbage|trash|waste|sewage|dump|kachra|कचरा|ময়লা|আবর্জনা/iu],
  ['STREETLIGHT_POWER', /streetlight|street light|power cut|no electricity|bijli|बिजली|বিদ্যুৎ নেই/iu],
];

const AGGRAVATING = /danger|dangerous|children|school|hospital|elderly|days|week|बच्चे|খুব/iu;

function civicCategory(narrative: string): IssueCategory {
  const match = CIVIC_KEYWORDS.find(([, pattern]) => pattern.test(narrative));
  return match ? match[0] : 'OTHER';
}

const KEYWORD_PATTERN =
  /pothole|garbage|streetlight|water|drain|sewage|flood|fire|wire|accident|leak|school|hospital|children|traffic/gi;

export function offlineKeywords(narrative: string): string[] {
  const matches = narrative.toLowerCase().match(KEYWORD_PATTERN) ?? [];
  return [...new Set(matches)].slice(0, 6);
}

function detectLanguage(narrative: string): string {
  if (/[ঀ-৿]/u.test(narrative)) {
    return 'Bengali';
  }
  if (/[ऀ-ॿ]/u.test(narrative)) {
    return 'Hindi';
  }
  return 'English';
}

function firstSentence(narrative: string): string {
  const sentence = narrative.split(/(?<=[.!?।])\s/u)[0] ?? narrative;
  return sentence.slice(0, 280);
}

/**
 * Deterministic fallback interpreter. Used when no Gemini key is configured or the
 * AI is unavailable, so the app remains fully usable and safety rules still apply.
 */
export function offlineExtract(input: NormalizedTriageInput): Extraction {
  const { narrative } = input;
  const preScreen = detectRedFlags(narrative);
  const category = preScreen.categoryHint ?? civicCategory(narrative);
  const baseline: Severity = AGGRAVATING.test(narrative) ? 'MODERATE' : 'LOW';
  const severity = preScreen.flags.length > 0 ? preScreen.minimumSeverity : baseline;
  const healthRecord = extractHealthRecord(narrative);

  return {
    summary: narrative.length > 0 ? firstSentence(narrative) : 'Report submitted with attachments only.',
    detectedLanguage: detectLanguage(narrative),
    englishTranslation: '',
    category,
    severity,
    lifeThreatening: severity === 'CRITICAL',
    location: {
      description: input.locationHint,
      landmark: extractLandmark(narrative),
      city: findCity(narrative),
    },
    keyFacts: preScreen.flags.map((flag) => ({ statement: flag.label, source: 'AI_INFERENCE' as const })),
    keywords: offlineKeywords(narrative),
    missingInformation: ['How many people are affected?', 'When did this start?'],
    recommendedActions: [
      {
        title: 'Inspect and resolve on site',
        detail: 'Responsible department to verify the report on site and update the ticket.',
        actor: 'AUTHORITY',
        urgency: severity === 'LOW' ? 'ROUTINE' : 'WITHIN_24H',
      },
    ],
    healthRecord,
    confidence: OFFLINE_CONFIDENCE,
  };
}

export class OfflineRulesExtractor implements TriageExtractorPort {
  extract(input: NormalizedTriageInput): Promise<ExtractionResult> {
    return Promise.resolve({
      extraction: offlineExtract(input),
      engine: 'offline-rules',
      model: OFFLINE_MODEL_NAME,
    });
  }
}
