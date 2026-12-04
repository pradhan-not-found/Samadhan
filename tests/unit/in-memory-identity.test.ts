import { describe, expect, it } from 'vitest';
import { InMemoryIdentityProvider } from '@/infrastructure/memory/in-memory-identity-provider';
import { AppError } from '@/shared/errors/app-error';

const PASSWORD = 'correct horse battery';

describe('in-memory identity provider', () => {
  it('registers an account and signs it in with the same password, ignoring email case', async () => {
    const provider = new InMemoryIdentityProvider();
    const created = await provider.register({ email: 'Asha@Example.com', password: PASSWORD }, 'Asha');
    expect(created).toMatchObject({ email: 'asha@example.com', name: 'Asha' });
    expect(await provider.authenticate({ email: 'ASHA@example.com', password: PASSWORD })).toEqual(created);
  });

  it('treats a wrong password and an unknown email the same way', async () => {
    const provider = new InMemoryIdentityProvider();
    await provider.register({ email: 'asha@example.com', password: PASSWORD }, 'Asha');
    expect(await provider.authenticate({ email: 'asha@example.com', password: 'wrong password' })).toBeNull();
    expect(await provider.authenticate({ email: 'nobody@example.com', password: PASSWORD })).toBeNull();
  });

  it('refuses a second account for the same email', async () => {
    const provider = new InMemoryIdentityProvider();
    await provider.register({ email: 'asha@example.com', password: PASSWORD }, 'Asha');
    await expect(provider.register({ email: 'asha@example.com', password: PASSWORD }, 'Asha')).rejects.toBeInstanceOf(
      AppError,
    );
  });
});
