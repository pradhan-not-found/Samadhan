import type { AuthDependencies } from '@/application/use-cases/account-commands';
import type { RuntimeServices } from '@/infrastructure/composition/service-factory';
import { AppError } from '@/shared/errors/app-error';

/** Account features need Supabase Auth; without it the server refuses rather than faking sign-in. */
export function authDependencies(services: RuntimeServices): AuthDependencies {
  if (services.identity === null) {
    throw new AppError({
      code: 'PROVIDER_ERROR',
      httpStatus: 503,
      userMessage: 'Sign-in is not configured on this server yet.',
      recovery: 'Please try again later.',
      retryable: false,
      internalDetail: 'SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY must all be set',
    });
  }
  return { identity: services.identity, accounts: services.accounts, adminEmails: services.config.adminEmails };
}
