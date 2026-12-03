import { describe, expect, it } from 'vitest';
import type { UserProfile } from '@/domain/models/report';
import { aiFor } from '@/infrastructure/composition/ai-for-actor';
import { buildRuntimeServices } from '@/infrastructure/composition/service-factory';
import { loadServerConfig } from '@/shared/configuration/env';

const citizen = (id: string): UserProfile => ({
  id,
  email: `${id}@example.com`,
  name: id,
  role: 'citizen',
  ward: 'Sector 4',
  stateRegion: 'Delhi',
  bio: '',
  impactScore: 0,
});

function services(env: Record<string, string>) {
  return buildRuntimeServices(loadServerConfig({ NODE_ENV: 'test', SESSION_SECRET: 'x'.repeat(40), ...env }));
}

describe('aiFor (bring-your-own Gemini key)', () => {
  it("uses the caller's own key when they saved one, and never another user's", async () => {
    const runtime = services({ KEY_ENCRYPTION_SECRET: 'k'.repeat(40) });
    await runtime.keyVault?.save('asha', 'fakeKyOwnKey000000000000000000000000abcd');
    expect((await aiFor(citizen('asha'), runtime)).keySource).toBe('own');
    expect((await aiFor(citizen('ravi'), runtime)).keySource).toBe('offline');
  });

  it('falls back to the platform key for users without their own', async () => {
    const runtime = services({
      KEY_ENCRYPTION_SECRET: 'k'.repeat(40),
      GEMINI_API_KEY: 'fakeKyPlatformKey00000000000000000000zz',
    });
    expect((await aiFor(citizen('ravi'), runtime)).keySource).toBe('platform');
  });

  it('disables personal keys entirely when no encryption secret is configured', () => {
    expect(services({}).keyVault).toBeNull();
  });
});
