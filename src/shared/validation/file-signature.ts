export const SUPPORTED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
  'audio/wav',
  'audio/mpeg',
  'audio/ogg',
  'audio/webm',
] as const;

export type SupportedMimeType = (typeof SUPPORTED_MIME_TYPES)[number];

export const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;
export const MAX_ATTACHMENTS = 3;

function hasBytesAt(bytes: Uint8Array, offset: number, signature: readonly number[]): boolean {
  return signature.every((expected, index) => bytes[offset + index] === expected);
}

const RIFF = [0x52, 0x49, 0x46, 0x46];

/** Magic-byte matchers: the declared MIME type must agree with the real file content. */
const SIGNATURE_MATCHERS: Readonly<Record<SupportedMimeType, (bytes: Uint8Array) => boolean>> = {
  'image/png': (b) => hasBytesAt(b, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  'image/jpeg': (b) => hasBytesAt(b, 0, [0xff, 0xd8, 0xff]),
  'image/webp': (b) => hasBytesAt(b, 0, RIFF) && hasBytesAt(b, 8, [0x57, 0x45, 0x42, 0x50]),
  'application/pdf': (b) => hasBytesAt(b, 0, [0x25, 0x50, 0x44, 0x46, 0x2d]),
  'audio/wav': (b) => hasBytesAt(b, 0, RIFF) && hasBytesAt(b, 8, [0x57, 0x41, 0x56, 0x45]),
  'audio/mpeg': (b) => hasBytesAt(b, 0, [0x49, 0x44, 0x33]) || (b[0] === 0xff && ((b[1] ?? 0) & 0xe0) === 0xe0),
  'audio/ogg': (b) => hasBytesAt(b, 0, [0x4f, 0x67, 0x67, 0x53]),
  'audio/webm': (b) => hasBytesAt(b, 0, [0x1a, 0x45, 0xdf, 0xa3]),
};

const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

export type SignatureCheck =
  { readonly valid: true; readonly byteLength: number } | { readonly valid: false; readonly reason: string };

export function verifyAttachmentSignature(base64Data: string, declaredMimeType: SupportedMimeType): SignatureCheck {
  if (base64Data.length === 0 || base64Data.length % 4 !== 0 || !BASE64_PATTERN.test(base64Data)) {
    return { valid: false, reason: 'Attachment data must be valid base64.' };
  }
  const bytes = new Uint8Array(Buffer.from(base64Data, 'base64'));
  if (bytes.byteLength > MAX_ATTACHMENT_BYTES) {
    return { valid: false, reason: 'Attachment exceeds the 4 MB limit.' };
  }
  if (!SIGNATURE_MATCHERS[declaredMimeType](bytes)) {
    return {
      valid: false,
      reason: `File content does not match its declared type (${declaredMimeType}).`,
    };
  }
  return { valid: true, byteLength: bytes.byteLength };
}
