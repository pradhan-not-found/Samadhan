import { z } from 'zod';
import {
  ACTION_ACTORS,
  ACTION_URGENCIES,
  FACT_SOURCES,
  ISSUE_CATEGORIES,
  SEVERITY_LEVELS,
} from '@/domain/models/triage';

const shortText = (max: number) => z.string().max(max);
const stringList = (maxItems: number) => z.array(shortText(160)).max(maxItems);

export const LocationSchema = z.object({
  description: shortText(240),
  landmark: shortText(160),
  city: shortText(80),
});

export const KeyFactSchema = z.object({
  statement: shortText(240),
  source: z.enum(FACT_SOURCES),
});

export const RecommendedActionSchema = z.object({
  title: shortText(90),
  detail: shortText(280),
  actor: z.enum(ACTION_ACTORS),
  urgency: z.enum(ACTION_URGENCIES),
});

export const HealthRecordSchema = z.object({
  conditions: stringList(10),
  medications: stringList(15),
  allergies: stringList(10),
});

/**
 * Contract for Gemini's structured output. It is converted to JSON Schema and sent
 * as `responseJsonSchema`, then every model response is re-validated at runtime.
 */
export const ExtractionSchema = z.object({
  summary: shortText(600).describe('One or two neutral English sentences describing the situation.'),
  detectedLanguage: shortText(40).describe('Language(s) of the original report, e.g. "Hindi", "Bengali + English".'),
  englishTranslation: shortText(1500).describe('Faithful English translation of the report text.'),
  category: z.enum(ISSUE_CATEGORIES),
  severity: z.enum(SEVERITY_LEVELS),
  lifeThreatening: z.boolean(),
  location: LocationSchema,
  keyFacts: z.array(KeyFactSchema).max(8),
  keywords: z.array(shortText(40)).max(6).describe('Up to six short English tags, e.g. "pothole", "school zone".'),
  missingInformation: stringList(5).describe('Questions a responder must still ask.'),
  recommendedActions: z.array(RecommendedActionSchema).max(6),
  healthRecord: HealthRecordSchema.describe('Only for medical inputs; otherwise empty lists.'),
  confidence: z.number().min(0).max(1),
});

export type ExtractionPayload = z.infer<typeof ExtractionSchema>;
