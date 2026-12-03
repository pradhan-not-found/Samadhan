import { describe, expect, it } from 'vitest';
import { ApiKeySchema, LoginSchema, SignUpSchema } from '@/shared/validation/report-schemas';

const valid = {
  name: 'Asha Rao',
  email: ' Asha@Example.COM ',
  password: 'secret123',
  role: 'citizen',
  ward: 'Sector 4',
  stateRegion: 'Delhi',
};

describe('SignUpSchema', () => {
  it('normalises the email and accepts a compliant password', () => {
    expect(SignUpSchema.parse(valid).email).toBe('asha@example.com');
  });

  it.each([
    ['short1', 'at least 8'],
    ['onlyletters', 'number'],
    ['12345678', 'letter'],
    [`a1${'x'.repeat(80)}`, 'at most 72'],
  ])('rejects the password %s', (password, message) => {
    const result = SignUpSchema.safeParse({ ...valid, password });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain(message);
  });

  it('rejects unknown fields (no mass assignment of e.g. impactScore)', () => {
    expect(SignUpSchema.safeParse({ ...valid, impactScore: 9999 }).success).toBe(false);
  });
});

describe('LoginSchema', () => {
  it('requires a password and a valid email', () => {
    expect(LoginSchema.safeParse({ email: 'nope', password: 'x' }).success).toBe(false);
    expect(LoginSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false);
  });
});

describe('ApiKeySchema', () => {
  it('accepts a plausible key and rejects junk', () => {
    expect(ApiKeySchema.safeParse({ apiKey: 'fakeKyD-example-key-0123456789abcdefghijk' }).success).toBe(true);
    expect(ApiKeySchema.safeParse({ apiKey: 'short' }).success).toBe(false);
    expect(ApiKeySchema.safeParse({ apiKey: 'AIza key with spaces and symbols!!!!!!!!!' }).success).toBe(false);
  });
});
