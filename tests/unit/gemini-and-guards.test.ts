import { afterEach, describe, expect, it, vi } from 'vitest';
import { priorityLabel, statusLabel } from '@/domain/models/report';
import { detectRedFlags } from '@/domain/policies/emergency-prescreen';
import { buildEvidenceLedger } from '@/domain/policies/evidence-verification';
import { normalizeTriageInput } from '@/domain/services/normalize-input';
import { GeminiImageAnalyzer, OfflineImageAnalyzer } from '@/infrastructure/gemini/gemini-image-analyzer';
import { GeminiKeyVerifier } from '@/infrastructure/gemini/gemini-key-verifier';
import { GeminiTriageExtractor, type GenerateContentClient } from '@/infrastructure/gemini/gemini-triage-extractor';
import { offlineExtract } from '@/infrastructure/offline/offline-rules-extractor';
import { assertOriginAllowed, clientIdentifier } from '@/infrastructure/security/request-guard';
import { AppError } from '@/shared/errors/app-error';

const CONFIG = { apiKey: 'test-key', model: 'gemini-test', timeoutMs: 5_000, maxOutputTokens: 2_048 };
const IMAGE = { mimeType: 'image/png', base64Data: 'iVBORw0KGgo=' };

/** A fake Gemini client that returns `text` and records the request it received. */
function fakeClient(text: string | undefined) {
  const generateContent = vi.fn(() => Promise.resolve({ text }));
  return { client: { models: { generateContent } } as unknown as GenerateContentClient, generateContent };
}

const input = (text: string, attachments: { name: string; mimeType: string; base64Data: string }[] = []) =>
  normalizeTriageInput({ text, voiceTranscript: '', locationHint: '', coordinates: null, attachments });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Gemini triage extractor', () => {
  it('sends fenced text with a JSON schema and returns a validated extraction', async () => {
    const extraction = offlineExtract(input('Sewage overflowing near the temple'));
    const { client, generateContent } = fakeClient(JSON.stringify(extraction));
    const result = await new GeminiTriageExtractor(CONFIG, client).extract(input('Sewage overflowing near the temple'));
    expect(result).toMatchObject({ engine: 'gemini', model: 'gemini-test' });
    expect(result.extraction.category).toBe(extraction.category);
    expect(generateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gemini-test',
        config: expect.objectContaining({ responseMimeType: 'application/json', temperature: 0.1 }) as unknown,
      }),
    );
  });
});

describe('Gemini image analyzer', () => {
  it('returns scored, schema-checked analysis', async () => {
    const { client } = fakeClient(
      JSON.stringify({ description: 'Large pothole', pothole: 92, waterlogging: 10, fadedMarkings: 5, hazards: [] }),
    );
    const analysis = await new GeminiImageAnalyzer(CONFIG, client).analyze(IMAGE);
    expect(analysis).toMatchObject({ pothole: 92, engine: 'gemini-test' });
  });

  it.each(['not json', JSON.stringify({ pothole: 500 }), undefined])('rejects unusable output (%s)', async (text) => {
    const { client } = fakeClient(text);
    await expect(new GeminiImageAnalyzer(CONFIG, client).analyze(IMAGE)).rejects.toBeInstanceOf(AppError);
  });

  it('says honestly when vision is offline', async () => {
    const analysis = await new OfflineImageAnalyzer().analyze();
    expect(analysis.engine).toBe('offline');
    expect(analysis.pothole).toBe(0);
  });
});

describe('Gemini key verifier', () => {
  const respond = (status: number) => {
    const fetchMock = vi.fn(() => Promise.resolve(new Response('{}', { status })));
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  };

  it('accepts a key Google accepts, sending it only in a header', async () => {
    const fetchMock = respond(200);
    expect(await new GeminiKeyVerifier().verify('AIza-test')).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).not.toContain('AIza-test');
    expect(new Headers(init.headers).get('x-goog-api-key')).toBe('AIza-test');
  });

  it.each([400, 401, 403])('rejects a key Google refuses (%i)', async (status) => {
    respond(status);
    expect(await new GeminiKeyVerifier().verify('bad')).toBe(false);
  });

  it('reports an outage instead of rejecting the key', async () => {
    respond(503);
    await expect(new GeminiKeyVerifier().verify('AIza-test')).rejects.toBeInstanceOf(AppError);
  });
});

describe('request guard', () => {
  const req = (headers: Record<string, string>) => new Request('https://samadhan.test/api', { headers });

  it('identifies the client by forwarded IP, real IP or anonymously', () => {
    expect(clientIdentifier(req({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }))).toBe('203.0.113.7');
    expect(clientIdentifier(req({ 'x-real-ip': '198.51.100.2' }))).toBe('198.51.100.2');
    expect(clientIdentifier(req({}))).toBe('anonymous');
  });

  it('allows same-origin, proxied and allow-listed origins only', () => {
    expect(() => {
      assertOriginAllowed(req({}), []);
    }).not.toThrow();
    expect(() => {
      assertOriginAllowed(req({ origin: 'https://app.example', 'x-forwarded-host': 'app.example' }), []);
    }).not.toThrow();
    expect(() => {
      assertOriginAllowed(req({ origin: 'https://partner.example', host: 'app.example' }), ['https://partner.example']);
    }).not.toThrow();
    expect(() => {
      assertOriginAllowed(req({ origin: 'https://evil.example', host: 'app.example' }), []);
    }).toThrow(AppError);
  });
});

describe('input normalisation and evidence', () => {
  it('records every modality the citizen used', () => {
    const normalized = normalizeTriageInput({
      text: 'Water leak',
      voiceTranscript: 'paani beh raha hai',
      locationHint: 'Sector 5',
      coordinates: null,
      attachments: [
        { name: 'a.png', mimeType: 'image/png', base64Data: 'AA==' },
        { name: 'b.ogg', mimeType: 'audio/ogg', base64Data: 'AA==' },
        { name: 'c.pdf', mimeType: 'application/pdf', base64Data: 'AA==' },
      ],
    });
    expect(normalized.modalities).toEqual(['TEXT', 'VOICE', 'LOCATION', 'IMAGE', 'AUDIO', 'DOCUMENT']);
  });

  it('separates verified rules, conflicts, media claims and inferences', () => {
    const ledger = buildEvidenceLedger({
      facts: [
        { statement: 'Smoke seen in the photo', source: 'OBSERVED_IN_MEDIA' },
        { statement: 'Probably an electrical fault', source: 'AI_INFERENCE' },
        { statement: 'Shop shutter is closed', source: 'USER_REPORTED' },
      ],
      flags: detectRedFlags('fire in the shop').flags,
      narrative: 'fire in the shop',
      hasMedia: false,
      severityConflict: true,
      external: [],
    });
    expect(ledger.map((record) => record.status)).toEqual([
      'VERIFIED',
      'CONFLICT',
      'CONFLICT',
      'UNVERIFIED',
      'UNVERIFIED',
    ]);
  });

  it('labels priorities and statuses for people', () => {
    expect(priorityLabel('MODERATE')).toBe('Medium');
    expect(statusLabel('TRIAGE_APPROVED')).toBe('Triage Approved');
  });
});
