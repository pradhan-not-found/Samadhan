import type { z } from 'zod';
import { invalidInput } from '@/shared/errors/app-error';

/** Validates the `[ticketId]` dynamic segment (upper-cased so "smd-ab12" also resolves). */
export function ticketParam(params: Readonly<Record<string, string>>, schema: z.ZodType<string>): string {
  const parsed = schema.safeParse((params.ticketId ?? '').trim().toUpperCase());
  if (!parsed.success) {
    throw invalidInput('Invalid ticket ID.', 'Ticket IDs look like SMD-1A2B3C4D.');
  }
  return parsed.data;
}
