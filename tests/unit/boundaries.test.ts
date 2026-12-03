import { describe, expect, it, vi } from 'vitest';
import {
  resolveTicket,
  reviewReport,
  routeTicket,
  submitReport,
  type ReportDependencies,
} from '@/application/use-cases/report-commands';
import { impactScore, platformStats, trackReport } from '@/application/use-cases/report-queries';
import type { UserProfile } from '@/domain/models/report';
import { buildLeaderboard, computePlatformStats } from '@/domain/services/report-analytics';
import { InMemoryReportRepository } from '@/infrastructure/memory/in-memory-report-repository';
import { OfflineRulesExtractor } from '@/infrastructure/offline/offline-rules-extractor';
import { TokenBucketRateLimiter } from '@/infrastructure/security/rate-limiter';
import { OpenMeteoWeatherVerifier } from '@/infrastructure/verifiers/open-meteo-weather-verifier';
import { AppError } from '@/shared/errors/app-error';
import { isImageMime, parseDataUrl } from '@/shared/validation/data-url';
import { verifyAttachmentSignature } from '@/shared/validation/file-signature';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]).toString('base64');
const PDF = Buffer.from('%PDF-1.7 test').toString('base64');

const person = (id: string, role: UserProfile['role'], name: string): UserProfile => ({
  id,
  email: `${id}@example.com`,
  name,
  role,
  ward: 'Ward 1',
  stateRegion: 'Delhi',
  bio: '',
  impactScore: 0,
});
const asha = person('asha', 'citizen', 'Asha');
const ravi = person('ravi', 'citizen', 'Ravi');
const officer = person('officer', 'admin', 'Officer');

function deps(): ReportDependencies {
  let n = 0;
  return {
    reports: new InMemoryReportRepository(),
    triage: {
      extractor: new OfflineRulesExtractor(),
      fallbackExtractor: new OfflineRulesExtractor(),
      verifier: { verify: () => Promise.resolve([]) },
      createTicketId: () => `SMD-B${String(++n).padStart(6, '0')}`,
      now: () => new Date('2026-12-01T09:00:00Z'),
    },
    imageAnalyzer: { analyze: () => Promise.reject(new Error('unused')) },
  };
}

const submit = (d: ReportDependencies, who: UserProfile, text: string) =>
  submitReport({ text, voiceTranscript: '', location: 'Ward 1', coordinates: null, imageDataUrl: null }, who, d);

describe('attachment validation', () => {
  it('accepts files whose bytes match the declared type', () => {
    expect(verifyAttachmentSignature(PNG, 'image/png')).toMatchObject({ valid: true });
    expect(verifyAttachmentSignature(PDF, 'application/pdf')).toMatchObject({ valid: true });
  });

  it('rejects disguised files, broken base64 and oversized uploads', () => {
    expect(verifyAttachmentSignature(PDF, 'image/png')).toMatchObject({ valid: false });
    expect(verifyAttachmentSignature('not base64!', 'image/png')).toMatchObject({ valid: false });
    const huge = Buffer.alloc(4 * 1024 * 1024 + 3, 0xff).toString('base64');
    expect(verifyAttachmentSignature(huge, 'image/jpeg')).toEqual({
      valid: false,
      reason: 'Attachment exceeds the 4 MB limit.',
    });
  });

  it.each([
    ['image/jpeg', [0xff, 0xd8, 0xff, 0xe0]],
    ['image/webp', [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]],
    ['audio/wav', [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41, 0x56, 0x45]],
    ['audio/mpeg', [0x49, 0x44, 0x33, 0x04]],
    ['audio/mpeg', [0xff, 0xfb, 0x90, 0x00]],
    ['audio/ogg', [0x4f, 0x67, 0x67, 0x53]],
    ['audio/webm', [0x1a, 0x45, 0xdf, 0xa3]],
  ] as const)('recognises a genuine %s file', (mimeType, bytes) => {
    const padded = Buffer.from([...bytes, 0, 0, 0, 0].slice(0, Math.ceil(bytes.length / 3) * 3));
    expect(verifyAttachmentSignature(padded.toString('base64'), mimeType)).toMatchObject({ valid: true });
  });

  it('parses only supported data URLs', () => {
    expect(parseDataUrl(`data:image/png;base64,${PNG}`)).toEqual({ mimeType: 'image/png', base64Data: PNG });
    expect(parseDataUrl(`data:text/html;base64,${PNG}`)).toBeNull();
    expect(parseDataUrl('https://example.com/a.png')).toBeNull();
    expect(isImageMime('image/webp')).toBe(true);
    expect(isImageMime('application/pdf')).toBe(false);
  });
});

describe('in-memory accounts', () => {
  it('refuses to update a profile that does not exist', async () => {
    const { InMemoryAccountRepository } = await import('@/infrastructure/memory/in-memory-account-repository');
    await expect(new InMemoryAccountRepository().updateProfile('missing', { name: 'X' })).rejects.toBeInstanceOf(
      AppError,
    );
  });
});

describe('rate limiting', () => {
  it('allows a burst up to capacity, then asks the client to wait', () => {
    const limiter = new TokenBucketRateLimiter(3, 60_000);
    const results = [0, 1, 2, 3].map(() => limiter.check('ip-1', 0));
    expect(results.map((result) => result.allowed)).toEqual([true, true, true, false]);
    expect(results[3]?.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('refills over time and keeps clients independent', () => {
    const limiter = new TokenBucketRateLimiter(1, 1_000);
    expect(limiter.check('a', 0).allowed).toBe(true);
    expect(limiter.check('a', 100).allowed).toBe(false);
    expect(limiter.check('b', 100).allowed).toBe(true);
    expect(limiter.check('a', 1_200).allowed).toBe(true);
  });

  it('bounds memory by evicting the least recently seen client', () => {
    const limiter = new TokenBucketRateLimiter(1, 1_000, 2);
    for (const id of ['a', 'b', 'c']) {
      limiter.check(id, 0);
    }
    expect(limiter.trackedClients).toBe(2);
  });
});

describe('weather corroboration', () => {
  const json = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
  const place = (city: string) => ({ description: '', city, landmark: '' });

  it('geocodes the city and checks live rainfall for flood reports', async () => {
    const fetchImpl = vi.fn((url: string) =>
      url.includes('geocoding')
        ? json({ results: [{ latitude: 19.07, longitude: 72.87, name: 'Mumbai' }] })
        : json({ current: { weather_code: 65, precipitation: 4 }, daily: { precipitation_sum: [38, 12] } }),
    );
    const evidence = await new OpenMeteoWeatherVerifier(1_000, fetchImpl).verify({
      category: 'FLOOD_WEATHER',
      location: place('Mumbai'),
      coordinates: null,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(evidence[0]?.status).toBe('VERIFIED');
  });

  it('skips unrelated categories and unknown places without calling out', async () => {
    const fetchImpl = vi.fn(() => json({}));
    const verifier = new OpenMeteoWeatherVerifier(1_000, fetchImpl);
    expect(
      await verifier.verify({ category: 'ROAD_INFRASTRUCTURE', location: place('Mumbai'), coordinates: null }),
    ).toEqual([]);
    expect(await verifier.verify({ category: 'FLOOD_WEATHER', location: place(''), coordinates: null })).toEqual([]);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('surfaces an upstream failure to the caller', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(new Response('busy', { status: 503 })));
    await expect(
      new OpenMeteoWeatherVerifier(1_000, fetchImpl).verify({
        category: 'FLOOD_WEATHER',
        location: place('Pune'),
        coordinates: { latitude: 18.52, longitude: 73.85 },
      }),
    ).rejects.toThrow('503');
  });
});

describe('tracking, analytics and leaderboard', () => {
  it('shows full detail to the owner and officers, and a redacted view to everyone else', async () => {
    const d = deps();
    const ticket = await submit(d, asha, 'Broken streetlight near the park');
    expect((await trackReport(ticket.ticketId, asha, d.reports)).reporterName).toBe('Asha');
    expect((await trackReport(ticket.ticketId, officer, d.reports)).reporterName).toBe('Asha');
    expect((await trackReport(ticket.ticketId, ravi, d.reports)).reporterName).toBe('Citizen');
    expect((await trackReport(ticket.ticketId, null, d.reports)).reporterId).toBe('redacted');
    await expect(trackReport('SMD-MISSING1', asha, d.reports)).rejects.toBeInstanceOf(AppError);
  });

  it('computes platform statistics for officers only', async () => {
    const d = deps();
    const first = await submit(d, asha, 'Garbage not collected for a week');
    await submit(d, ravi, 'Water pipe leaking on the main road');
    const at = () => new Date('2026-12-03T09:00:00Z');
    await reviewReport(first.ticketId, {}, officer, d, at);
    await routeTicket(first.ticketId, officer, d, at);
    await resolveTicket(first.ticketId, officer, d, at);

    const stats = await platformStats(officer, d.reports, new Date('2026-12-03T12:00:00Z'));
    expect(stats.totalIssues).toBe(2);
    expect(stats.reviewedCount).toBe(1);
    expect(stats.aiAccuracyPct).toBe(100);
    expect(stats.avgResolutionDays).toBe(2);
    expect(stats.analyticsData.length).toBeGreaterThan(0);
    await expect(platformStats(asha, d.reports, new Date())).rejects.toBeInstanceOf(AppError);
    expect(computePlatformStats([], new Date()).avgResolutionDays).toBeNull();
  });

  it('ranks citizens by points earned and adds them to their impact score', async () => {
    const d = deps();
    await submit(d, asha, 'Overflowing drain');
    await submit(d, asha, 'Pothole near the bus stop');
    await submit(d, ravi, 'Stray cattle on the road');
    const board = buildLeaderboard([asha, ravi, officer], await d.reports.list());
    expect(board.map((entry) => [entry.rank, entry.name, entry.score])).toEqual([
      [1, 'Asha', 30],
      [2, 'Ravi', 15],
    ]);
    expect(await impactScore(asha, d.reports)).toBe(30);
  });
});
