import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { Credentials, FederatedIdentity, IdentityProviderPort } from '@/application/ports/repositories';
import { conflict } from '@/shared/errors/app-error';

const deriveKey = promisify(scrypt) as (password: string, salt: Buffer, length: number) => Promise<Buffer>;
const KEY_LENGTH = 64;

interface StoredAccount {
  readonly identity: FederatedIdentity;
  readonly salt: Buffer;
  readonly hash: Buffer;
}

/**
 * Process-local email + password accounts for running the app without Supabase
 * (local development, demos, end-to-end checks). Passwords are kept only as salted scrypt
 * hashes and compared in constant time. Everything resets when the process restarts, and
 * the composition root enables it only when LOCAL_ACCOUNTS=true and Supabase is not configured.
 */
export class InMemoryIdentityProvider implements IdentityProviderPort {
  private readonly accounts = new Map<string, StoredAccount>();

  async register(credentials: Credentials, name: string): Promise<FederatedIdentity> {
    const email = credentials.email.trim().toLowerCase();
    if (this.accounts.has(email)) {
      throw conflict('An account with this email already exists. Please sign in instead.');
    }
    const salt = randomBytes(16);
    const hash = await deriveKey(credentials.password, salt, KEY_LENGTH);
    const identity: FederatedIdentity = { id: randomUUID(), email, name: name.slice(0, 80) };
    this.accounts.set(email, { identity, salt, hash });
    return identity;
  }

  async authenticate(credentials: Credentials): Promise<FederatedIdentity | null> {
    const account = this.accounts.get(credentials.email.trim().toLowerCase());
    if (!account) {
      return null;
    }
    const attempt = await deriveKey(credentials.password, account.salt, KEY_LENGTH);
    return timingSafeEqual(attempt, account.hash) ? account.identity : null;
  }
}
