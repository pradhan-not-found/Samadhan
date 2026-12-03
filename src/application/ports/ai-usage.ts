/** Bring-your-own-key (BYOK) storage and per-user AI usage metering. */

export interface StoredKeyStatus {
  readonly configured: boolean;
  /** Last four characters only; the full key is never returned to any client. */
  readonly hint: string | null;
  readonly updatedAt: string | null;
}

/** Encrypted-at-rest store for each user's own Gemini API key. */
export interface ApiKeyVault {
  /** Decrypted key for server-side use only. */
  reveal(userId: string): Promise<string | null>;
  status(userId: string): Promise<StoredKeyStatus>;
  save(userId: string, apiKey: string): Promise<StoredKeyStatus>;
  remove(userId: string): Promise<void>;
}

/** Confirms a key is genuine (and has Gemini access) before it is stored. */
export interface ApiKeyVerifier {
  verify(apiKey: string, signal?: AbortSignal): Promise<boolean>;
}

export const AI_OPERATIONS = ['triage', 'image'] as const;
export type AiOperation = (typeof AI_OPERATIONS)[number];

export const KEY_SOURCES = ['own', 'platform'] as const;
export type KeySource = (typeof KEY_SOURCES)[number];

export interface UsageEvent {
  readonly userId: string | null;
  readonly operation: AiOperation;
  readonly model: string;
  readonly keySource: KeySource;
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly latencyMs: number;
  readonly success: boolean;
  readonly createdAt: string;
}

export interface UsageTotals {
  readonly requests: number;
  readonly successful: number;
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly ownKeyRequests: number;
}

export interface UsageSummary {
  readonly totals: UsageTotals;
  readonly recent: readonly UsageEvent[];
}

export interface UsageRepository {
  record(event: UsageEvent): Promise<void>;
  /** Totals over the user's history plus the most recent `limit` events, newest first. */
  summary(userId: string, limit: number): Promise<UsageSummary>;
}

/** Pure aggregation shared by every UsageRepository adapter. */
export function summarizeUsage(events: readonly UsageEvent[], limit: number): UsageSummary {
  const totals = events.reduce<UsageTotals>(
    (sum, event) => ({
      requests: sum.requests + 1,
      successful: sum.successful + (event.success ? 1 : 0),
      inputTokens: sum.inputTokens + event.inputTokens,
      outputTokens: sum.outputTokens + event.outputTokens,
      ownKeyRequests: sum.ownKeyRequests + (event.keySource === 'own' ? 1 : 0),
    }),
    { requests: 0, successful: 0, inputTokens: 0, outputTokens: 0, ownKeyRequests: 0 },
  );
  const recent = [...events].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
  return { totals, recent };
}
