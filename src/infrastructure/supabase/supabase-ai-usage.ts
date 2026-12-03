import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import {
  AI_OPERATIONS,
  KEY_SOURCES,
  summarizeUsage,
  type ApiKeyVault,
  type StoredKeyStatus,
  type UsageEvent,
  type UsageRepository,
  type UsageSummary,
} from '@/application/ports/ai-usage';
import { keyHint, type KeyCipher } from '../security/key-cipher';

const KEYS_TABLE = 'user_api_keys';
const USAGE_TABLE = 'ai_usage_events';
/** Upper bound on rows aggregated per summary request. */
const MAX_SUMMARY_ROWS = 5000;

const KeyRowSchema = z.object({ encrypted_key: z.string(), key_hint: z.string(), updated_at: z.string() });

const UsageRowSchema = z.object({
  user_id: z.string().nullable(),
  operation: z.enum(AI_OPERATIONS),
  model: z.string(),
  key_source: z.enum(KEY_SOURCES),
  input_tokens: z.number(),
  output_tokens: z.number(),
  latency_ms: z.number(),
  success: z.boolean(),
  created_at: z.string(),
});

const NOT_CONFIGURED: StoredKeyStatus = { configured: false, hint: null, updatedAt: null };

/** `user_api_keys` holds only AES-256-GCM ciphertext; the decryption secret lives in server env, not the DB. */
export class SupabaseApiKeyVault implements ApiKeyVault {
  constructor(
    private readonly client: SupabaseClient,
    private readonly cipher: KeyCipher,
  ) {}

  private async row(userId: string) {
    const { data }: { data: unknown } = await this.client
      .from(KEYS_TABLE)
      .select('encrypted_key, key_hint, updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    const parsed = KeyRowSchema.safeParse(data);
    return parsed.success ? parsed.data : null;
  }

  async reveal(userId: string): Promise<string | null> {
    const row = await this.row(userId);
    return row ? this.cipher.decrypt(row.encrypted_key, userId) : null;
  }

  async status(userId: string): Promise<StoredKeyStatus> {
    const row = await this.row(userId);
    return row ? { configured: true, hint: row.key_hint, updatedAt: row.updated_at } : NOT_CONFIGURED;
  }

  async save(userId: string, apiKey: string): Promise<StoredKeyStatus> {
    const updatedAt = new Date().toISOString();
    const row = {
      user_id: userId,
      encrypted_key: this.cipher.encrypt(apiKey, userId),
      key_hint: keyHint(apiKey),
      updated_at: updatedAt,
    };
    const { error } = await this.client.from(KEYS_TABLE).upsert(row, { onConflict: 'user_id' });
    if (error) {
      throw new Error(`API key save failed: ${error.message}`);
    }
    return { configured: true, hint: row.key_hint, updatedAt };
  }

  async remove(userId: string): Promise<void> {
    const { error } = await this.client.from(KEYS_TABLE).delete().eq('user_id', userId);
    if (error) {
      throw new Error(`API key removal failed: ${error.message}`);
    }
  }
}

export class SupabaseUsageRepository implements UsageRepository {
  constructor(private readonly client: SupabaseClient) {}

  async record(event: UsageEvent): Promise<void> {
    const { error } = await this.client.from(USAGE_TABLE).insert({
      user_id: event.userId,
      operation: event.operation,
      model: event.model,
      key_source: event.keySource,
      input_tokens: event.inputTokens,
      output_tokens: event.outputTokens,
      latency_ms: event.latencyMs,
      success: event.success,
      created_at: event.createdAt,
    });
    if (error) {
      throw new Error(`Usage insert failed: ${error.message}`);
    }
  }

  async summary(userId: string, limit: number): Promise<UsageSummary> {
    const { data } = await this.client
      .from(USAGE_TABLE)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(MAX_SUMMARY_ROWS);
    const rows: unknown[] = data ?? [];
    const events = rows.flatMap((raw): UsageEvent[] => {
      const parsed = UsageRowSchema.safeParse(raw);
      if (!parsed.success) {
        return [];
      }
      const row = parsed.data;
      return [
        {
          userId: row.user_id,
          operation: row.operation,
          model: row.model,
          keySource: row.key_source,
          inputTokens: row.input_tokens,
          outputTokens: row.output_tokens,
          latencyMs: row.latency_ms,
          success: row.success,
          createdAt: row.created_at,
        },
      ];
    });
    return summarizeUsage(events, limit);
  }
}
