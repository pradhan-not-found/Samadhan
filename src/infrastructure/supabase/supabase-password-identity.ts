import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Credentials, FederatedIdentity, IdentityProviderPort } from '@/application/ports/repositories';
import { AppError, conflict, invalidInput } from '@/shared/errors/app-error';

const REQUEST_TIMEOUT_MS = 10_000;

const TokenResponseSchema = z.object({
  user: z.object({
    id: z.string().min(1),
    email: z.email(),
    user_metadata: z.object({ full_name: z.string().optional() }).loose().default({}),
  }),
});

function toIdentity(id: string, email: string, name: string | undefined): FederatedIdentity {
  const normalized = email.toLowerCase();
  return { id, email: normalized, name: (name ?? normalized.split('@')[0] ?? 'Citizen').slice(0, 80) };
}

function authUnavailable(detail: string): AppError {
  return new AppError({
    code: 'PROVIDER_ERROR',
    httpStatus: 503,
    userMessage: 'Sign-in is temporarily unavailable.',
    recovery: 'Please try again in a minute.',
    retryable: true,
    internalDetail: detail,
  });
}

/**
 * Email + password accounts in Supabase Auth. Registration uses the server-only admin API
 * (account is active immediately); sign-in uses the password grant. Supabase's tokens are not
 * forwarded to the browser: the server issues its own signed, HttpOnly session instead.
 */
export class SupabasePasswordIdentityProvider implements IdentityProviderPort {
  constructor(
    private readonly admin: SupabaseClient,
    private readonly supabaseUrl: string,
    private readonly anonKey: string,
  ) {}

  async register(credentials: Credentials, name: string): Promise<FederatedIdentity> {
    const { data, error } = await this.admin.auth.admin.createUser({
      email: credentials.email,
      password: credentials.password,
      email_confirm: true,
      user_metadata: { full_name: name },
    });
    if (error) {
      const message = error.message.toLowerCase();
      if (message.includes('already') || message.includes('exists')) {
        throw conflict('An account with this email already exists. Please sign in instead.');
      }
      if (message.includes('password')) {
        throw invalidInput(error.message, 'Choose a stronger password.');
      }
      throw authUnavailable(`Supabase createUser failed: ${error.message}`);
    }
    return toIdentity(data.user.id, data.user.email ?? credentials.email, name);
  }

  async authenticate(credentials: Credentials): Promise<FederatedIdentity | null> {
    const url = new URL('/auth/v1/token', this.supabaseUrl);
    url.searchParams.set('grant_type', 'password');
    const response = await fetch(url, {
      method: 'POST',
      headers: { apikey: this.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: credentials.email, password: credentials.password }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: 'no-store',
    });
    if (response.status === 400 || response.status === 401) {
      return null;
    }
    if (!response.ok) {
      throw authUnavailable(`Supabase password grant returned HTTP ${String(response.status)}`);
    }
    const parsed = TokenResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw authUnavailable('Supabase password grant returned an unexpected body');
    }
    const { id, email, user_metadata: meta } = parsed.data.user;
    return toIdentity(id, email, meta.full_name);
  }
}
