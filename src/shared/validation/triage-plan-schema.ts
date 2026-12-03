import { z } from 'zod';
import {
  ENGINES,
  FACT_SOURCES,
  INPUT_MODALITIES,
  ISSUE_CATEGORIES,
  SEVERITY_LEVELS,
  VERIFICATION_STATUSES,
} from '@/domain/models/triage';
import { GeoPointSchema } from './triage-input-schema';
import { HealthRecordSchema, LocationSchema, RecommendedActionSchema } from './extraction-schema';

const ContactSchema = z.object({ label: z.string(), number: z.string() });

const EvidenceSchema = z.object({
  statement: z.string(),
  source: z.enum([...FACT_SOURCES, 'SAFETY_RULE', 'PUBLIC_DATA']),
  status: z.enum(VERIFICATION_STATUSES),
  note: z.string(),
});

/** Runtime contract for the API response; the browser validates every plan it receives or restores. */
export const TriagePlanSchema = z.object({
  ticketId: z.string(),
  createdAt: z.string(),
  engine: z.enum(ENGINES),
  model: z.string(),
  degraded: z.boolean(),
  modalities: z.array(z.enum(INPUT_MODALITIES)),
  summary: z.string(),
  detectedLanguage: z.string(),
  englishTranslation: z.string(),
  category: z.enum(ISSUE_CATEGORIES),
  severity: z.enum(SEVERITY_LEVELS),
  severityRationale: z.array(z.string()),
  lifeThreatening: z.boolean(),
  department: z.object({
    code: z.string(),
    name: z.string(),
    channel: z.string(),
    contacts: z.array(ContactSchema),
  }),
  emergencyContacts: z.array(ContactSchema),
  location: LocationSchema,
  coordinates: GeoPointSchema.nullable(),
  keywords: z.array(z.string()),
  evidence: z.array(EvidenceSchema),
  actions: z.array(RecommendedActionSchema),
  blockedActionCount: z.number().int().min(0),
  missingInformation: z.array(z.string()),
  healthRecord: HealthRecordSchema,
  requiresHumanReview: z.boolean(),
  reviewReasons: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  latencyMs: z.number().min(0),
});

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    recovery: z.string(),
    retryable: z.boolean(),
    requestId: z.string(),
  }),
});
