import type { AccountRepository, FederatedIdentity, ProfileUpdate } from '@/application/ports/repositories';
import type { UserProfile, UserRole } from '@/domain/models/report';
import { notFound } from '@/shared/errors/app-error';

/** Process-local profile store for the automated tests. Starts empty: profiles come only from sign-ins. */
export class InMemoryAccountRepository implements AccountRepository {
  private readonly profiles = new Map<string, UserProfile>();

  upsertFromIdentity(identity: FederatedIdentity, role: UserRole): Promise<UserProfile> {
    const existing = this.profiles.get(identity.id);
    const profile: UserProfile = existing
      ? { ...existing, email: identity.email, role }
      : {
          id: identity.id,
          email: identity.email,
          name: identity.name,
          role,
          ward: '',
          stateRegion: '',
          bio: '',
          impactScore: 0,
        };
    this.profiles.set(profile.id, profile);
    return Promise.resolve(profile);
  }

  getProfile(userId: string): Promise<UserProfile | null> {
    return Promise.resolve(this.profiles.get(userId) ?? null);
  }

  updateProfile(userId: string, update: ProfileUpdate): Promise<UserProfile> {
    const existing = this.profiles.get(userId);
    if (!existing) {
      return Promise.reject(notFound('Profile'));
    }
    const profile = { ...existing, ...update };
    this.profiles.set(userId, profile);
    return Promise.resolve(profile);
  }

  listProfiles(): Promise<readonly UserProfile[]> {
    return Promise.resolve([...this.profiles.values()]);
  }
}
