import type { GeoPoint, InputModality } from '@/domain/models/triage';

export interface RawAttachment {
  readonly name: string;
  readonly mimeType: string;
  readonly base64Data: string;
}

export interface RawTriageRequest {
  readonly text: string;
  readonly voiceTranscript: string;
  readonly locationHint: string;
  readonly coordinates: GeoPoint | null;
  readonly attachments: readonly RawAttachment[];
}

export interface NormalizedTriageInput {
  readonly narrative: string;
  readonly locationHint: string;
  readonly coordinates: GeoPoint | null;
  readonly attachments: readonly RawAttachment[];
  readonly modalities: readonly InputModality[];
  readonly injectionSuspected: boolean;
}

const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const EXCESS_SPACES = /[ \t]{2,}/g;
const EXCESS_NEWLINES = /\n{3,}/g;

const INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore (all |any )?(previous|prior|above) (instructions|rules)/i,
  /disregard (the )?(system|previous) (prompt|instructions)/i,
  /you are now (a|an|in) /i,
  /reveal (your|the) (system )?prompt/i,
  /set (severity|priority) to (low|none)/i,
];

/** Unicode-normalises and strips control characters while keeping Indic scripts intact. */
export function sanitizeText(value: string): string {
  return value
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL_CHARACTERS, '')
    .replace(EXCESS_SPACES, ' ')
    .replace(EXCESS_NEWLINES, '\n\n')
    .trim();
}

export function detectPromptInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

function modalityForMime(mimeType: string): InputModality {
  if (mimeType.startsWith('image/')) {
    return 'IMAGE';
  }
  if (mimeType.startsWith('audio/')) {
    return 'AUDIO';
  }
  return 'DOCUMENT';
}

function collectModalities(request: RawTriageRequest, text: string, voice: string): InputModality[] {
  const modalities = new Set<InputModality>();
  if (text.length > 0) {
    modalities.add('TEXT');
  }
  if (voice.length > 0) {
    modalities.add('VOICE');
  }
  if (request.coordinates !== null || request.locationHint.trim().length > 0) {
    modalities.add('LOCATION');
  }
  for (const attachment of request.attachments) {
    modalities.add(modalityForMime(attachment.mimeType));
  }
  return [...modalities];
}

export function normalizeTriageInput(request: RawTriageRequest): NormalizedTriageInput {
  const text = sanitizeText(request.text);
  const voice = sanitizeText(request.voiceTranscript);
  const locationHint = sanitizeText(request.locationHint);
  const sections = [text, voice.length > 0 ? `[Voice transcript] ${voice}` : ''];
  if (locationHint.length > 0) {
    sections.push(`[Location given by reporter] ${locationHint}`);
  }
  const narrative = sections.filter((section) => section.length > 0).join('\n\n');

  return {
    narrative,
    locationHint,
    coordinates: request.coordinates,
    attachments: request.attachments,
    modalities: collectModalities(request, text, voice),
    injectionSuspected: detectPromptInjection(narrative),
  };
}
