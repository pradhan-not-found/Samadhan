import { describe, expect, it } from 'vitest';
import { SupabaseAccountRepository } from '@/infrastructure/supabase/supabase-account-repository';
import { AppError } from '@/shared/errors/app-error';
import { failed, fakeSupabase, ok } from '../support/fake-supabase';

const TABLE = 'user_profiles';
const IDENTITY = { id: 'u-1', email: 'asha@example.com', name: 'Asha' };

const row = (overrides: Record<string, unknown> = {}) => ({
  id: 'u-1',
  email: 'asha@example.com',
  name: 'Asha',
  role: 'citizen',
  ward: 'Ward 7',
  state_region: 'Delhi',
  bio: 'Cyclist',
  impact_score: 12,
  ...overrides,
});

function setup() {
  const fake = fakeSupabase();
  return { fake, repo: new SupabaseAccountRepository(fake.client) };
}

describe('Supabase account repository: reading profiles', () => {
  it('maps a snake_case row onto the domain profile', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, ok(row()));
    await expect(repo.getProfile('u-1')).resolves.toEqual({
      id: 'u-1',
      email: 'asha@example.com',
      name: 'Asha',
      role: 'citizen',
      ward: 'Ward 7',
      stateRegion: 'Delhi',
      bio: 'Cyclist',
      impactScore: 12,
    });
    expect(fake.callsTo(TABLE, 'eq')).toEqual([['id', 'u-1']]);
  });

  it('fills nullable columns with safe defaults and demotes an unknown role to citizen', async () => {
    const { fake, repo } = setup();
    fake.respond(
      TABLE,
      ok(row({ name: null, role: 'superuser', ward: null, state_region: null, bio: undefined, impact_score: null })),
    );
    await expect(repo.getProfile('u-1')).resolves.toMatchObject({
      name: 'asha',
      role: 'citizen',
      ward: '',
      stateRegion: '',
      bio: '',
      impactScore: 0,
    });
  });

  it('returns null when the profile is missing or the row is malformed', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, ok(null), ok({ id: 'u-1' }));
    await expect(repo.getProfile('u-1')).resolves.toBeNull();
    await expect(repo.getProfile('u-1')).resolves.toBeNull();
  });

  it('lists at most 200 profiles and skips rows that fail validation', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, ok([row(), { id: 'broken' }, row({ id: 'u-2', role: 'admin' })]));
    const profiles = await repo.listProfiles();
    expect(profiles.map((profile) => [profile.id, profile.role])).toEqual([
      ['u-1', 'citizen'],
      ['u-2', 'admin'],
    ]);
    expect(fake.callsTo(TABLE, 'limit')).toEqual([[200]]);
  });

  it('lists nothing when the query returns no data', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, failed('relation does not exist'));
    await expect(repo.listProfiles()).resolves.toEqual([]);
  });
});

describe('Supabase account repository: first sign-in', () => {
  it('creates a blank profile for a new identity with the server-decided role', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, ok(null), ok(null, 201));
    const profile = await repo.upsertFromIdentity(IDENTITY, 'admin');
    expect(profile).toEqual({
      id: 'u-1',
      email: 'asha@example.com',
      name: 'Asha',
      role: 'admin',
      ward: '',
      stateRegion: '',
      bio: '',
      impactScore: 0,
    });
    expect(fake.callsTo(TABLE, 'upsert')).toEqual([
      [
        {
          id: 'u-1',
          email: 'asha@example.com',
          name: 'Asha',
          role: 'admin',
          ward: '',
          state_region: '',
          bio: '',
          impact_score: 0,
        },
      ],
    ]);
  });

  it('surfaces a failed profile insert', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, ok(null), failed('duplicate key', 409));
    await expect(repo.upsertFromIdentity(IDENTITY, 'citizen')).rejects.toThrow('Profile insert failed: duplicate key');
  });

  it('returns an existing profile untouched when the role is unchanged', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, ok(row()));
    await expect(repo.upsertFromIdentity(IDENTITY, 'citizen')).resolves.toMatchObject({ ward: 'Ward 7' });
    expect(fake.queries).toHaveLength(1);
  });

  it('rewrites the stored role when the admin allowlist changed it', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, ok(row()));
    await expect(repo.upsertFromIdentity(IDENTITY, 'admin')).resolves.toMatchObject({ role: 'admin', bio: 'Cyclist' });
    expect(fake.callsTo(TABLE, 'update')).toEqual([[{ role: 'admin' }]]);
    expect(fake.callsTo(TABLE, 'eq')).toEqual([
      ['id', 'u-1'],
      ['id', 'u-1'],
    ]);
  });

  it('refuses to report a role change the database did not store', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, ok(row()), failed('permission denied'));
    await expect(repo.upsertFromIdentity(IDENTITY, 'admin')).rejects.toThrow(
      'Profile role update failed: permission denied',
    );
  });
});

describe('Supabase account repository: profile edits', () => {
  it('sends only the fields being changed, in column names, and returns the saved row', async () => {
    const { fake, repo } = setup();
    fake.respond(TABLE, ok(row({ ward: 'Ward 9', state_region: 'Kerala' })));
    const profile = await repo.updateProfile('u-1', { ward: 'Ward 9', stateRegion: 'Kerala' });
    expect(profile).toMatchObject({ ward: 'Ward 9', stateRegion: 'Kerala' });
    expect(fake.callsTo(TABLE, 'update')).toEqual([[{ ward: 'Ward 9', state_region: 'Kerala' }]]);
    expect(fake.callsTo(TABLE, 'select')).toEqual([['*']]);
  });

  it.each([
    ['the row is missing', ok(null)],
    ['the update failed', failed('permission denied', 403)],
    ['the returned row is malformed', ok({ id: 'u-1' })],
  ])('reports a not-found profile when %s', async (_case, result) => {
    const { fake, repo } = setup();
    fake.respond(TABLE, result);
    const error = await repo.updateProfile('u-1', { bio: 'x' }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ code: 'NOT_FOUND', httpStatus: 404 });
  });
});
