import { z } from 'zod';
import { MAX_ATTACHMENTS, SUPPORTED_MIME_TYPES } from './file-signature';

export const MAX_TEXT_LENGTH = 5000;
export const MAX_LOCATION_LENGTH = 200;
/** Base64 inflates bytes by 4/3; this bounds a 4 MB file. */
const MAX_BASE64_LENGTH = Math.ceil((4 * 1024 * 1024 * 4) / 3) + 4;

export const GeoPointSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const AttachmentSchema = z.object({
  name: z.string().trim().min(1).max(120),
  mimeType: z.enum(SUPPORTED_MIME_TYPES),
  base64Data: z.string().min(4).max(MAX_BASE64_LENGTH),
});

export const TriageRequestSchema = z
  .object({
    text: z.string().max(MAX_TEXT_LENGTH).default(''),
    voiceTranscript: z.string().max(MAX_TEXT_LENGTH).default(''),
    locationHint: z.string().max(MAX_LOCATION_LENGTH).default(''),
    coordinates: GeoPointSchema.nullable().default(null),
    attachments: z.array(AttachmentSchema).max(MAX_ATTACHMENTS).default([]),
  })
  .strict()
  .refine(
    (body) => body.text.trim().length > 0 || body.voiceTranscript.trim().length > 0 || body.attachments.length > 0,
    { error: 'Describe the issue, speak it, or attach a photo, document or audio clip.' },
  );

export type TriageRequest = z.infer<typeof TriageRequestSchema>;
