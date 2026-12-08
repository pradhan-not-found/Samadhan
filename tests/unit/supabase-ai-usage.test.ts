import { describe, expect, it } from 'vitest';
import type { UsageEvent } from '@/application/ports/ai-usage';
import { KeyCipher } from '@/infrastructure/security/key-cipher';
import { SupabaseApiKeyVault, SupabaseUsageRepository } from '@/infrastructure/supabase/supabase-ai-usage';
import { failed, fakeSupabase, ok } from '../support/fake-supabase';

const KEYS = 'user_api_keys';
const USAGE = 'ai_usage_events';
const cipher = new KeyCipher('a-vault-secret-that-is-comfortably-over-32-chars');
// Built at runtime so the secret scanner never sees a key-shaped literal.
const API_KEY = ['AIza', 'x'.repeat(31), 'k9Zq'].join('');

function vault() {
  const fake = fakeSupabase();
  return { fake, vault: new SupabaseApiKeyVault(fake.client, cipher) };
}

/** The row the vault last upserted, as the database would return it. */
function storedRow(fake: ReturnType<typeof fakeSupabase>): Record<string, unknown> {
  const [args] = fake.callsTo(KEYS, 'upsert');
  return args?.[0] as Record<string, unknown>;
}

describe('Supabase API-key vault', () => {
  it('stores only ciphertext and a four-character hint, keyed on the user', async () => {
    const { fake, vault: keys } = vault();
    const status = await keys.save('u-1', API_KEY);
    expect(status).toMatchObject({ configured: true, hint: 'k9Zq' });
    const row = storedRow(fake);
    expect(row).toMatchObject({ user_id: 'u-1', key_hint: 'k9Zq', updated_at: status.updatedAt });
    expect(row.encrypted_key).toMatch(/^v1\./);
    expect(JSON.stringify(row)).not.toContain(API_KEY);
    expect(fake.callsTo(KEYS, 'upsert')[0]?.[1]).toEqual({ onConflict: 'user_id' });
  });

  it('round-trips a saved key back to its owner', async () => {
    const { fake, vault: keys } = vault();
    await keys.save('u-1', API_KEY);
    fake.respond(KEYS, ok(storedRow(fake)));
    await expect(keys.reveal('u-1')).resolves.toBe(API_KEY);
    expect(fake.callsTo(KEYS, 'eq')).toEqual([['user_id', 'u-1']]);
  });

  it('will not decrypt a ciphertext copied onto another user', async () => {
    const { fake, vault: keys } = vault();
    await keys.save('u-1', API_KEY);
    fake.respond(KEYS, ok(storedRow(fake)));
    await expect(keys.reveal('u-2')).resolves.toBeNull();
  });

  it('reveals nothing when no key or a malformed row is stored', async () => {
    const { fake, vault: keys } = vault();
    fake.respond(KEYS, ok(null), ok({ encrypted_key: 42 }));
    await expect(keys.reveal('u-1')).resolves.toBeNull();
    await expect(keys.reveal('u-1')).resolves.toBeNull();
  });

  it('reports status from the stored hint without decrypting', async () => {
    const { fake, vault: keys } = vault();
    fake.respond(
      KEYS,
      ok({ encrypted_key: 'v1.garbage', key_hint: 'abcd', updated_at: '2026-12-01T00:00:00Z' }),
      ok(null),
    );
    await expect(keys.status('u-1')).resolves.toEqual({
      configured: true,
      hint: 'abcd',
      updatedAt: '2026-12-01T00:00:00Z',
    });
    await expect(keys.status('u-1')).resolves.toEqual({ configured: false, hint: null, updatedAt: null });
  });

  it('surfaces save and removal failures', async () => {
    const { fake, vault: keys } = vault();
    fake.respond(KEYS, failed('row level security'), failed('timeout'));
    await expect(keys.save('u-1', API_KEY)).rejects.toThrow('API key save failed: row level security');
    await expect(keys.remove('u-1')).rejects.toThrow('API key removal failed: timeout');
  });

  it("deletes only the caller's key", async () => {
    const { fake, vault: keys } = vault();
    await expect(keys.remove('u-1')).resolves.toBeUndefined();
    expect(fake.callsTo(KEYS, 'delete')).toEqual([[]]);
    expect(fake.callsTo(KEYS, 'eq')).toEqual([['user_id', 'u-1']]);
  });
});

const event = (overrides: Partial<UsageEvent> = {}): UsageEvent => ({
  userId: 'u-1',
  operation: 'triage',
  model: 'gemini-test',
  keySource: 'platform',
  inputTokens: 100,
  outputTokens: 40,
  latencyMs: 800,
  success: true,
  createdAt: '2026-12-01T10:00:00Z',
  ...overrides,
});

const usageRow = (e: UsageEvent) => ({
  user_id: e.userId,
  operation: e.operation,
  model: e.model,
  key_source: e.keySource,
  input_tokens: e.inputTokens,
  output_tokens: e.outputTokens,
  latency_ms: e.latencyMs,
  success: e.success,
  created_at: e.createdAt,
});

describe('Supabase AI usage repository', () => {
  it('records an event under snake_case columns', async () => {
    const fake = fakeSupabase();
    const sample = event({ keySource: 'own', operation: 'image' });
    await new SupabaseUsageRepository(fake.client).record(sample);
    expect(fake.callsTo(USAGE, 'insert')).toEqual([[usageRow(sample)]]);
  });

  it('surfaces a failed insert', async () => {
    const fake = fakeSupabase();
    fake.respond(USAGE, failed('quota exceeded'));
    await expect(new SupabaseUsageRepository(fake.client).record(event())).rejects.toThrow(
      'Usage insert failed: quota exceeded',
    );
  });

  it("aggregates the user's history, skips malformed rows and keeps the newest events", async () => {
    const fake = fakeSupabase();
    const older = event({ createdAt: '2026-12-01T09:00:00Z', success: false, inputTokens: 10, outputTokens: 0 });
    const newer = event({ createdAt: '2026-12-02T09:00:00Z', keySource: 'own' });
    const newest = event({ createdAt: '2026-12-03T09:00:00Z', operation: 'image' });
    fake.respond(USAGE, ok([usageRow(older), { operation: 'unknown' }, usageRow(newest), usageRow(newer)]));
    const summary = await new SupabaseUsageRepository(fake.client).summary('u-1', 2);
    expect(summary.totals).toEqual({
      requests: 3,
      successful: 2,
      inputTokens: 210,
      outputTokens: 80,
      ownKeyRequests: 1,
    });
    expect(summary.recent).toEqual([newest, newer]);
    expect(fake.callsTo(USAGE, 'eq')).toEqual([['user_id', 'u-1']]);
    expect(fake.callsTo(USAGE, 'order')).toEqual([['created_at', { ascending: false }]]);
    expect(fake.callsTo(USAGE, 'limit')).toEqual([[5000]]);
  });

  it('summarises an empty history when the query returns no data', async () => {
    const fake = fakeSupabase();
    const summary = await new SupabaseUsageRepository(fake.client).summary('u-1', 5);
    expect(summary).toEqual({
      totals: { requests: 0, successful: 0, inputTokens: 0, outputTokens: 0, ownKeyRequests: 0 },
      recent: [],
    });
  });
});
