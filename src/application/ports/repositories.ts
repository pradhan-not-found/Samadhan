import type { CivicReport, ImageAnalysis, UserProfile, UserRole } from '@/domain/models/report';

/** Persistence for civic tickets (Supabase in production, in-memory in automated tests). */
export interface ReportRepository {
  list(): Promise<readonly CivicReport[]>;
  get(ticketId: string): Promise<CivicReport | null>;
  save(report: CivicReport): Promise<void>;
}

/** A person authenticated by Supabase Auth. */
export interface FederatedIdentity {
  readonly id: string;
  readonly email: string;
  readonly name: string;
}

export type ProfileUpdate = Partial<Pick<UserProfile, 'name' | 'ward' | 'stateRegion' | 'bio'>>;

/** Profile storage. Credentials live in Supabase Auth; Samadhan's tables hold no passwords. */
export interface AccountRepository {
  /** Creates the profile on first sign-in, otherwise returns it with the server-decided role. */
  upsertFromIdentity(identity: FederatedIdentity, role: UserRole): Promise<UserProfile>;
  getProfile(userId: string): Promise<UserProfile | null>;
  updateProfile(userId: string, update: ProfileUpdate): Promise<UserProfile>;
  listProfiles(): Promise<readonly UserProfile[]>;
}

export interface ImageInput {
  readonly mimeType: string;
  readonly base64Data: string;
}

export interface Credentials {
  readonly email: string;
  readonly password: string;
}

/**
 * Email + password identity, delegated to Supabase Auth: passwords are hashed and verified
 * there and never stored by Samadhan.
 */
export interface IdentityProviderPort {
  register(credentials: Credentials, name: string): Promise<FederatedIdentity>;
  /** `null` for wrong credentials (deliberately indistinguishable from an unknown email). */
  authenticate(credentials: Credentials): Promise<FederatedIdentity | null>;
}

/** Multimodal reading of photo evidence. */
export interface ImageAnalyzerPort {
  analyze(image: ImageInput, signal?: AbortSignal): Promise<Omit<ImageAnalysis, 'verdict'>>;
}
