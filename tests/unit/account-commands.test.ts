import { describe, expect, it, vi } from 'vitest';
import type { FederatedIdentity, IdentityProviderPort } from '@/application/ports/repositories';
import { roleFor, signIn, signUp, type AuthDependencies } from '@/application/use-cases/account-commands';
import { InMemoryAccountRepository } from '@/infrastructure/memory/in-memory-account-repository';
import { AppError } from '@/shared/errors/app-error';
import type { SignUpInput } from '@/shared/validation/report-schemas';

const person: FederatedIdentity = { id: 'u-1', email: 'officer@city.gov.in', name: 'Officer' };

function deps(identity: Partial<IdentityProviderPort>, admins: string[] = []): AuthDependencies {
  return {
    identity: {
      register: vi.fn(() => Promise.resolve(person)),
      authenticate: vi.fn(() => Promise.resolve(person)),
      ...identity,
    },
    accounts: new InMemoryAccountRepository(),
    adminEmails: new Set(admins),
  };
}

const signup: SignUpInput = {
  name: 'Asha Rao',
  email: 'officer@city.gov.in',
  password: 'secret123',
  role: 'citizen',
  ward: 'Sector 4',
  stateRegion: 'Delhi',
};

describe('roleFor', () => {
  it('grants admin only to allow-listed emails, case-insensitively', () => {
    const admins = new Set(['officer@city.gov.in']);
    expect(roleFor('Officer@City.gov.in', admins)).toBe('admin');
    expect(roleFor('someone@else.com', admins)).toBe('citizen');
  });
});

describe('signIn', () => {
  it('rejects wrong credentials with a generic 401', async () => {
    const error = await signIn(
      { email: 'x@y.z', password: 'nope' },
      deps({ authenticate: () => Promise.resolve(null) }),
    ).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).httpStatus).toBe(401);
    expect((error as AppError).userMessage).toBe('Invalid email or password.');
  });

  it('creates the profile on first sign-in with the server-decided role', async () => {
    const profile = await signIn({ email: person.email, password: 'secret123' }, deps({}, [person.email]));
    expect(profile).toMatchObject({ id: 'u-1', role: 'admin' });
  });
});

describe('signUp', () => {
  it('refuses a self-declared admin whose email is not approved, before creating any account', async () => {
    const register = vi.fn(() => Promise.resolve(person));
    const error = await signUp({ ...signup, role: 'admin' }, deps({ register })).catch((caught: unknown) => caught);
    expect((error as AppError).httpStatus).toBe(403);
    expect(register).not.toHaveBeenCalled();
  });

  it('registers a citizen and stores ward, state and name on the profile', async () => {
    const profile = await signUp(signup, deps({}));
    expect(profile).toMatchObject({ role: 'citizen', name: 'Asha Rao', ward: 'Sector 4', stateRegion: 'Delhi' });
  });

  it('lets an approved department email sign up as admin', async () => {
    const profile = await signUp({ ...signup, role: 'admin' }, deps({}, ['officer@city.gov.in']));
    expect(profile.role).toBe('admin');
  });
});
