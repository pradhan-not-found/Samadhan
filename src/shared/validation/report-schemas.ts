import { z } from 'zod';
import { ISSUE_CATEGORIES, SEVERITY_LEVELS } from '@/domain/models/triage';
import { GeoPointSchema, MAX_TEXT_LENGTH } from './triage-input-schema';

/** ~4 MB image as a base64 data URL. Images are downscaled client-side well below this. */
const MAX_DATA_URL_LENGTH = 5_600_000;

export const SubmitReportSchema = z
  .object({
    text: z.string().max(MAX_TEXT_LENGTH).default(''),
    voiceTranscript: z.string().max(MAX_TEXT_LENGTH).default(''),
    location: z.string().max(200).default(''),
    coordinates: GeoPointSchema.nullable().default(null),
    imageDataUrl: z.string().max(MAX_DATA_URL_LENGTH).nullable().default(null),
  })
  .strict()
  .refine(
    (body) => body.text.trim().length > 0 || body.voiceTranscript.trim().length > 0 || body.imageDataUrl !== null,
    {
      error: 'Please enter a description, use voice input or upload a photo.',
    },
  );
export type SubmitReportInput = z.infer<typeof SubmitReportSchema>;

export const ReviewSchema = z
  .object({
    category: z.enum(ISSUE_CATEGORIES).optional(),
    severity: z.enum(SEVERITY_LEVELS).optional(),
  })
  .strict();

export const ImageVerdictSchema = z.object({ verdict: z.enum(['VERIFIED', 'FALSE_POSITIVE']) }).strict();

export const AnalyzeImageSchema = z
  .object({
    ticketId: z.string().max(40).optional(),
    imageDataUrl: z.string().max(MAX_DATA_URL_LENGTH).optional(),
  })
  .strict()
  .refine((body) => body.ticketId !== undefined || body.imageDataUrl !== undefined, {
    error: 'Provide a ticket or an image to analyse.',
  });

/** Trim and lower-case first, then validate, so a pasted " Name@Mail.com " is accepted. */
const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.').max(254));

export const LoginSchema = z.object({ email, password: z.string().min(1, 'Enter your password.').max(72) }).strict();

/** Password policy: 8–72 characters (72 is the bcrypt limit used by Supabase Auth), letters and digits. */
const newPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72, 'Password must be at most 72 characters.')
  .regex(/[A-Za-z]/, 'Password must contain a letter.')
  .regex(/\d/, 'Password must contain a number.');

export const SignUpSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name.').max(80),
    email,
    password: newPassword,
    role: z.enum(['citizen', 'admin']),
    ward: z.string().trim().min(1, 'Ward is required.').max(60),
    stateRegion: z.string().trim().min(1, 'State is required.').max(60),
  })
  .strict();
export type SignUpInput = z.infer<typeof SignUpSchema>;

export const ProfileUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    ward: z.string().trim().max(60).optional(),
    stateRegion: z.string().trim().max(60).optional(),
    bio: z.string().trim().max(400).optional(),
  })
  .strict();

export const ContactSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z
      .email()
      .max(254)
      .transform((value) => value.trim().toLowerCase()),
    message: z.string().trim().min(10, 'Please write at least 10 characters.').max(2000),
  })
  .strict();

export const TicketIdSchema = z.string().regex(/^[A-Z0-9-]{4,40}$/, 'Invalid ticket ID.');

/** A Gemini API key: opaque URL-safe token. Format is checked loosely; Google verifies it for real. */
export const ApiKeySchema = z
  .object({
    apiKey: z
      .string()
      .trim()
      .min(30, 'That does not look like a Gemini API key.')
      .max(200)
      .regex(/^[A-Za-z0-9_-]+$/, 'That does not look like a Gemini API key.'),
  })
  .strict();
