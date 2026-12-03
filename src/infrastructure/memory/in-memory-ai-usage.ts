import {
  summarizeUsage,
  type ApiKeyVault,
  type StoredKeyStatus,
  type UsageEvent,
  type UsageRepository,
  type UsageSummary,
} from '@/application/ports/ai-usage';
import { keyHint, type KeyCipher } from '../security/key-cipher';

interface VaultRow {
  readonly encryptedKey: string;
  readonly hint: string;
  readonly updatedAt: string;
}

const NOT_CONFIGURED: StoredKeyStatus = { configured: false, hint: null, updatedAt: null };

/** Test double that still encrypts, so tests exercise the real cipher path. */
export class InMemoryApiKeyVault implements ApiKeyVault {
  private readonly rows = new Map<string, VaultRow>();

  constructor(private readonly cipher: KeyCipher) {}

  reveal(userId: string): Promise<string | null> {
    const row = this.rows.get(userId);
    return Promise.resolve(row ? this.cipher.decrypt(row.encryptedKey, userId) : null);
  }

  status(userId: string): Promise<StoredKeyStatus> {
    const row = this.rows.get(userId);
    return Promise.resolve(row ? { configured: true, hint: row.hint, updatedAt: row.updatedAt } : NOT_CONFIGURED);
  }

  save(userId: string, apiKey: string): Promise<StoredKeyStatus> {
    const row = {
      encryptedKey: this.cipher.encrypt(apiKey, userId),
      hint: keyHint(apiKey),
      updatedAt: new Date().toISOString(),
    };
    this.rows.set(userId, row);
    return Promise.resolve({ configured: true, hint: row.hint, updatedAt: row.updatedAt });
  }

  remove(userId: string): Promise<void> {
    this.rows.delete(userId);
    return Promise.resolve();
  }
}

const MAX_EVENTS = 5000;

export class InMemoryUsageRepository implements UsageRepository {
  private readonly events: UsageEvent[] = [];

  record(event: UsageEvent): Promise<void> {
    this.events.push(event);
    if (this.events.length > MAX_EVENTS) {
      this.events.shift();
    }
    return Promise.resolve();
  }

  summary(userId: string, limit: number): Promise<UsageSummary> {
    return Promise.resolve(
      summarizeUsage(
        this.events.filter((event) => event.userId === userId),
        limit,
      ),
    );
  }
}
