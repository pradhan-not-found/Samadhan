import { describe, expect, it, vi } from 'vitest';
import { summarizeUsage, type UsageEvent } from '@/application/ports/ai-usage';
import { meteredClient } from '@/infrastructure/gemini/metered-client';
import type { GenerateContentClient } from '@/infrastructure/gemini/gemini-triage-extractor';
import { InMemoryApiKeyVault, InMemoryUsageRepository } from '@/infrastructure/memory/in-memory-ai-usage';
import { KeyCipher } from '@/infrastructure/security/key-cipher';

const event = (overrides: Partial<UsageEvent>): UsageEvent => ({
  userId: 'u-1',
  operation: 'triage',
  model: 'gemini-flash-latest',
  keySource: 'platform',
  inputTokens: 100,
  outputTokens: 50,
  latencyMs: 900,
  success: true,
  createdAt: '2026-12-01T10:00:00.000Z',
  ...overrides,
});

describe('summarizeUsage', () => {
  it('totals requests, tokens and own-key share, newest first', () => {
    const summary = summarizeUsage(
      [
        event({}),
        event({ keySource: 'own', createdAt: '2026-12-02T10:00:00.000Z' }),
        event({ success: false, inputTokens: 0, outputTokens: 0 }),
      ],
      2,
    );
    expect(summary.totals).toEqual({
      requests: 3,
      successful: 2,
      inputTokens: 200,
      outputTokens: 100,
      ownKeyRequests: 1,
    });
    expect(summary.recent).toHaveLength(2);
    expect(summary.recent[0]?.keySource).toBe('own');
  });
});

describe('InMemoryUsageRepository', () => {
  it("returns only the caller's own events", async () => {
    const repo = new InMemoryUsageRepository();
    await repo.record(event({ userId: 'u-1' }));
    await repo.record(event({ userId: 'u-2' }));
    expect((await repo.summary('u-1', 10)).totals.requests).toBe(1);
  });
});

describe('InMemoryApiKeyVault', () => {
  it('stores keys encrypted and only ever reports a 4-character hint', async () => {
    const vault = new InMemoryApiKeyVault(new KeyCipher('vault-test-secret-that-is-long-enough-123'));
    const status = await vault.save('u-1', 'fakeKyExampleKey000000000000000000wxyz');
    expect(status).toMatchObject({ configured: true, hint: 'wxyz' });
    expect(JSON.stringify(status)).not.toContain('fakeKy');
    expect(await vault.reveal('u-1')).toBe('fakeKyExampleKey000000000000000000wxyz');
    expect(await vault.reveal('u-2')).toBeNull();
    await vault.remove('u-1');
    expect((await vault.status('u-1')).configured).toBe(false);
  });
});

describe('meteredClient', () => {
  const params = { model: 'gemini-flash-latest', contents: 'hi' };

  it('records token usage and latency for successful calls', async () => {
    const inner = {
      models: {
        generateContent: vi.fn(() =>
          Promise.resolve({
            text: '{}',
            usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 30, thoughtsTokenCount: 5 },
          }),
        ),
      },
    } as unknown as GenerateContentClient;
    const onReading = vi.fn();
    await meteredClient(inner, onReading).models.generateContent(params);
    expect(onReading).toHaveBeenCalledWith(
      expect.objectContaining({ inputTokens: 12, outputTokens: 35, success: true }),
    );
  });

  it('records failures and rethrows the original error', async () => {
    const inner = {
      models: { generateContent: vi.fn(() => Promise.reject(new Error('quota'))) },
    } as unknown as GenerateContentClient;
    const onReading = vi.fn();
    await expect(meteredClient(inner, onReading).models.generateContent(params)).rejects.toThrow('quota');
    expect(onReading).toHaveBeenCalledWith(expect.objectContaining({ success: false, inputTokens: 0 }));
  });
});
