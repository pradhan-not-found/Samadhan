import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const VERSION = 'v1';
const IV_BYTES = 12;
const TAG_BYTES = 16;

/**
 * Envelope for secrets at rest: AES-256-GCM with a key derived (HKDF-SHA256) from the
 * server-only `KEY_ENCRYPTION_SECRET`. The owner's user ID is bound in as additional
 * authenticated data, so a ciphertext copied onto another user's row will not decrypt.
 * Format: `v1.<iv>.<tag>.<ciphertext>` (base64url parts), self-describing for rotation.
 */
export class KeyCipher {
  private readonly key: Buffer;

  constructor(secret: string) {
    this.key = Buffer.from(hkdfSync('sha256', secret, 'samadhan-key-vault', 'gemini-api-key/v1', 32));
  }

  encrypt(plaintext: string, ownerId: string): string {
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(ALGORITHM, this.key, iv, { authTagLength: TAG_BYTES });
    cipher.setAAD(Buffer.from(ownerId, 'utf8'));
    const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    return [VERSION, iv, cipher.getAuthTag(), ciphertext]
      .map((part) => (typeof part === 'string' ? part : part.toString('base64url')))
      .join('.');
  }

  /** Returns `null` (never throws) for tampered, foreign or malformed envelopes. */
  decrypt(envelope: string, ownerId: string): string | null {
    const [version, iv, tag, ciphertext] = envelope.split('.');
    if (version !== VERSION || !iv || !tag || !ciphertext) {
      return null;
    }
    try {
      const decipher = createDecipheriv(ALGORITHM, this.key, Buffer.from(iv, 'base64url'), {
        authTagLength: TAG_BYTES,
      });
      decipher.setAAD(Buffer.from(ownerId, 'utf8'));
      decipher.setAuthTag(Buffer.from(tag, 'base64url'));
      return Buffer.concat([decipher.update(Buffer.from(ciphertext, 'base64url')), decipher.final()]).toString('utf8');
    } catch {
      return null;
    }
  }
}

/** Display hint: the last four characters, e.g. `••••a1B2`. */
export function keyHint(apiKey: string): string {
  return apiKey.slice(-4);
}
