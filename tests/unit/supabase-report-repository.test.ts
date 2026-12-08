import { describe, expect, it, vi } from 'vitest';
import { submitReport } from '@/application/use-cases/report-commands';
import type { CivicReport } from '@/domain/models/report';
import { InMemoryReportRepository } from '@/infrastructure/memory/in-memory-report-repository';
import { OfflineRulesExtractor } from '@/infrastructure/offline/offline-rules-extractor';
import { SupabaseReportRepository, toRow } from '@/infrastructure/supabase/supabase-report-repository';
import { failed, fakeSupabase, ok } from '../support/fake-supabase';

const TABLE = 'reports';

async function sampleReport(ticketId = 'SMD-ROW00001'): Promise<CivicReport> {
  return submitReport(
    {
      text: 'Pothole near the school gate',
      voiceTranscript: '',
      location: 'MG Road',
      coordinates: null,
      imageDataUrl: null,
    },
    {
      id: 'u-1',
      email: 'a@example.com',
      name: 'Asha',
      role: 'citizen',
      ward: 'Ward 1',
      stateRegion: 'Delhi',
      bio: '',
      impactScore: 0,
    },
    {
      reports: new InMemoryReportRepository(),
      triage: {
        extractor: new OfflineRulesExtractor(),
        fallbackExtractor: new OfflineRulesExtractor(),
        verifier: { verify: () => Promise.resolve([]) },
        createTicketId: () => ticketId,
        now: () => new Date('2026-12-03T10:00:00Z'),
      },
      imageAnalyzer: { analyze: () => Promise.reject(new Error('unused')) },
    },
  );
}

function setup() {
  const fake = fakeSupabase();
  return { fake, repo: new SupabaseReportRepository(fake.client) };
}

describe('Supabase report repository: listing', () => {
  it('returns the newest 500 reports mapped back to the domain', async () => {
    const { fake, repo } = setup();
    const first = await sampleReport('SMD-ROW00001');
    const second = await sampleReport('SMD-ROW00002');
    fake.respond(TABLE, ok([toRow(first), toRow(second)]));
    await expect(repo.list()).resolves.toEqual([first, second]);
    expect(fake.callsTo(TABLE, 'order')).toEqual([['created_at', { ascending: false }]]);
    expect(fake.callsTo(TABLE, 'limit')).toEqual([[500]]);
  });

  it('skips rows that fail validation and logs how many were dropped', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { fake, repo } = setup();
    const report = await sampleReport();
    fake.respond(TABLE, ok([toRow(report), { ticket_id: 'SMD-BROKEN' }, { ...toRow(report), status: 'LOST' }]));
    await expect(repo.list()).resolves.toEqual([report]);
    expect(warn).toHaveBeenCalledOnce();
    expect(String(warn.mock.calls[0]?.[0])).toContain('"skipped":2');
  });

  it('stays quiet when every row is valid', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { fake, repo } = setup();
    fake.respond(TABLE, ok([]));
    await expect(repo.list()).resolves.toEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });

  it('surfaces a failed query', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, failed('connection refused', 503));
    await expect(repo.list()).rejects.toThrow('Supabase list failed: connection refused');
  });
});

describe('Supabase report repository: single reports', () => {
  it('fetches one report by ticket ID', async () => {
    const { fake, repo } = setup();
    const report = await sampleReport();
    fake.respond(TABLE, ok(toRow(report)));
    await expect(repo.get('SMD-ROW00001')).resolves.toEqual(report);
    expect(fake.callsTo(TABLE, 'eq')).toEqual([['ticket_id', 'SMD-ROW00001']]);
  });

  it('returns null for an unknown ticket or a corrupt row', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, ok(null), ok({ ticket_id: 'SMD-ROW00001' }));
    await expect(repo.get('SMD-NOPE')).resolves.toBeNull();
    await expect(repo.get('SMD-ROW00001')).resolves.toBeNull();
  });

  it('surfaces a failed lookup', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, failed('timeout'));
    await expect(repo.get('SMD-ROW00001')).rejects.toThrow('Supabase get failed: timeout');
  });

  it('upserts the full row keyed on the ticket ID', async () => {
    const { fake, repo } = setup();
    const report = await sampleReport();
    await repo.save(report);
    expect(fake.callsTo(TABLE, 'upsert')).toEqual([[toRow(report), { onConflict: 'ticket_id' }]]);
  });

  it('surfaces a failed save', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, failed('violates check constraint'));
    await expect(repo.save(await sampleReport())).rejects.toThrow('Supabase save failed: violates check constraint');
  });
});
