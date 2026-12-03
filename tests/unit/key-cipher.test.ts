import { describe, expect, it } from 'vitest';
import { KeyCipher, keyHint } from '@/infrastructure/security/key-cipher';

const SECRET = 'test-secret-with-at-least-thirty-two-characters!!';
const KEY = 'fakeKyD-example-key-0123456789abcdefghijk';

describe('KeyCipher', () => {
  const cipher = new KeyCipher(SECRET);

  it('round-trips a key for its owner', () => {
    const envelope = cipher.encrypt(KEY, 'user-1');
    expect(envelope.startsWith('v1.')).toBe(true);
    expect(envelope).not.toContain(KEY);
    expect(cipher.decrypt(envelope, 'user-1')).toBe(KEY);
  });

  it('uses a fresh IV, so the same key never encrypts to the same ciphertext', () => {
    expect(cipher.encrypt(KEY, 'user-1')).not.toBe(cipher.encrypt(KEY, 'user-1'));
  });

  it('refuses to decrypt a ciphertext copied onto another user (AAD binding)', () => {
    expect(cipher.decrypt(cipher.encrypt(KEY, 'user-1'), 'user-2')).toBeNull();
  });

  it('detects tampering and malformed envelopes', () => {
    const [version, iv, tag, body] = cipher.encrypt(KEY, 'user-1').split('.');
    const flipped = `${body?.startsWith('A') === true ? 'B' : 'A'}${body?.slice(1) ?? ''}`;
    expect(cipher.decrypt([version, iv, tag, flipped].join('.'), 'user-1')).toBeNull();
    expect(cipher.decrypt('not-an-envelope', 'user-1')).toBeNull();
    expect(cipher.decrypt('v2.a.b.c', 'user-1')).toBeNull();
  });

  it('cannot be decrypted with a different server secret', () => {
    const other = new KeyCipher('a-completely-different-secret-of-32-plus-chars');
    expect(other.decrypt(cipher.encrypt(KEY, 'user-1'), 'user-1')).toBeNull();
  });

  it('exposes only the last four characters as a hint', () => {
    expect(keyHint(KEY)).toBe('hijk');
  });
});
