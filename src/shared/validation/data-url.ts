import { SUPPORTED_MIME_TYPES, type SupportedMimeType } from './file-signature';

export const IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;

const DATA_URL_PATTERN = /^data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/]+={0,2})$/;

export interface ParsedDataUrl {
  readonly mimeType: SupportedMimeType;
  readonly base64Data: string;
}

function isSupported(mime: string): mime is SupportedMimeType {
  return (SUPPORTED_MIME_TYPES as readonly string[]).includes(mime);
}

/** Splits a `data:` URL into MIME type and base64 payload, rejecting anything unsupported. */
export function parseDataUrl(value: string): ParsedDataUrl | null {
  const match = DATA_URL_PATTERN.exec(value);
  const mimeType = match?.[1];
  const base64Data = match?.[2];
  if (!mimeType || !base64Data || !isSupported(mimeType)) {
    return null;
  }
  return { mimeType, base64Data };
}

export function isImageMime(mime: string): boolean {
  return (IMAGE_MIME_TYPES as readonly string[]).includes(mime);
}
