import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { AccountRepository, FederatedIdentity, ProfileUpdate } from '@/application/ports/repositories';
import { USER_ROLES, type UserProfile, type UserRole } from '@/domain/models/report';
import { notFound } from '@/shared/errors/app-error';

const TABLE = 'user_profiles';

const ProfileRowSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().nullable(),
  role: z.enum(USER_ROLES).catch('citizen'),
  ward: z.string().nullable(),
  state_region: z.string().nullable(),
  bio: z.string().nullable().optional(),
  impact_score: z.number().nullable(),
});

function toProfile(raw: unknown): UserProfile | null {
  const parsed = ProfileRowSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }
  const row = parsed.data;
  return {
    id: row.id,
    email: row.email,
    name: row.name ?? row.email.split('@')[0] ?? 'Citizen',
    role: row.role,
    ward: row.ward ?? '',
    stateRegion: row.state_region ?? '',
    bio: row.bio ?? '',
    impactScore: row.impact_score ?? 0,
  };
}

/**
 * `user_profiles` behind Supabase Auth (Google provider). The service-role client is
 * server-only; the role column is written by the server from the admin allowlist and is
 * never accepted from the browser.
 */
export class SupabaseAccountRepository implements AccountRepository {
  constructor(private readonly admin: SupabaseClient) {}

  async upsertFromIdentity(identity: FederatedIdentity, role: UserRole): Promise<UserProfile> {
    const existing = await this.getProfile(identity.id);
    if (existing) {
      if (existing.role === role) {
        return existing;
      }
      // Never report a role the database did not store (a failed demotion must not look applied).
      const { error } = await this.admin.from(TABLE).update({ role }).eq('id', identity.id);
      if (error) {
        throw new Error(`Profile role update failed: ${error.message}`);
      }
      return { ...existing, role };
    }
    const row = {
      id: identity.id,
      email: identity.email,
      name: identity.name,
      role,
      ward: '',
      state_region: '',
      bio: '',
      impact_score: 0,
    };
    const { error } = await this.admin.from(TABLE).upsert(row);
    if (error) {
      throw new Error(`Profile insert failed: ${error.message}`);
    }
    return { id: row.id, email: row.email, name: row.name, role, ward: '', stateRegion: '', bio: '', impactScore: 0 };
  }

  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data }: { data: unknown } = await this.admin.from(TABLE).select('*').eq('id', userId).maybeSingle();
    return data === null ? null : toProfile(data);
  }

  async updateProfile(userId: string, update: ProfileUpdate): Promise<UserProfile> {
    const patch = { name: update.name, ward: update.ward, state_region: update.stateRegion, bio: update.bio };
    const clean = Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined));
    const { data, error }: { data: unknown; error: unknown } = await this.admin
      .from(TABLE)
      .update(clean)
      .eq('id', userId)
      .select('*')
      .maybeSingle();
    const profile = error || data === null ? null : toProfile(data);
    if (!profile) {
      throw notFound('Profile');
    }
    return profile;
  }

  async listProfiles(): Promise<readonly UserProfile[]> {
    const { data } = await this.admin.from(TABLE).select('*').limit(200);
    const rows: unknown[] = data ?? [];
    return rows.map(toProfile).filter((profile): profile is UserProfile => profile !== null);
  }
}
