import type { UserProfile, UserRole } from '@/domain/models/report';
import { AppError } from '@/shared/errors/app-error';
import type { SignUpInput } from '@/shared/validation/report-schemas';
import type { AccountRepository, Credentials, IdentityProviderPort, ProfileUpdate } from '../ports/repositories';

export interface AuthDependencies {
  readonly identity: IdentityProviderPort;
  readonly accounts: AccountRepository;
  /** Lower-cased emails allowed to hold the department-admin role. */
  readonly adminEmails: ReadonlySet<string>;
}

/**
 * Department-admin access is granted only by the server-side `ADMIN_EMAILS` allowlist, so a
 * member of the public can never promote themselves to the triage console. Comparison is
 * case-insensitive because email providers treat addresses that way.
 */
export function roleFor(email: string, adminEmails: ReadonlySet<string>): UserRole {
  return adminEmails.has(email.trim().toLowerCase()) ? 'admin' : 'citizen';
}

function invalidCredentials(): AppError {
  return new AppError({
    code: 'UNAUTHENTICATED',
    httpStatus: 401,
    userMessage: 'Invalid email or password.',
    recovery: 'Check your details and try again.',
    retryable: false,
  });
}

function adminNotApproved(): AppError {
  return new AppError({
    code: 'FORBIDDEN',
    httpStatus: 403,
    userMessage: 'Department Admin accounts are limited to approved department emails.',
    recovery: 'Sign up as a Citizen, or contact us to have your department email approved.',
    retryable: false,
  });
}

export async function signIn(credentials: Credentials, deps: AuthDependencies): Promise<UserProfile> {
  const identity = await deps.identity.authenticate(credentials);
  if (identity === null) {
    throw invalidCredentials();
  }
  // Upsert keeps the profile in step with the allowlist (promotion or revocation applies at next sign-in).
  return deps.accounts.upsertFromIdentity(identity, roleFor(identity.email, deps.adminEmails));
}

export async function signUp(input: SignUpInput, deps: AuthDependencies): Promise<UserProfile> {
  const role = roleFor(input.email, deps.adminEmails);
  if (input.role === 'admin' && role !== 'admin') {
    throw adminNotApproved();
  }
  const identity = await deps.identity.register({ email: input.email, password: input.password }, input.name);
  await deps.accounts.upsertFromIdentity(identity, role);
  return deps.accounts.updateProfile(identity.id, {
    name: input.name,
    ward: input.ward,
    stateRegion: input.stateRegion,
  });
}

export function updateProfile(
  actor: UserProfile,
  update: ProfileUpdate,
  accounts: AccountRepository,
): Promise<UserProfile> {
  return accounts.updateProfile(actor.id, update);
}
