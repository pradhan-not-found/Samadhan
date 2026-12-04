import { randomBytes, randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import type { ApiKeyVault, ApiKeyVerifier, UsageRepository } from '@/application/ports/ai-usage';
import type { ContextVerifierPort } from '@/application/ports/context-verifier';
import type {
  AccountRepository,
  IdentityProviderPort,
  ImageAnalyzerPort,
  ReportRepository,
} from '@/application/ports/repositories';
import type { TriageDependencies } from '@/application/use-cases/process-triage-request';
import type { ReportDependencies } from '@/application/use-cases/report-commands';
import { loadServerConfig, type ServerConfig } from '@/shared/configuration/env';
import { logEvent } from '@/shared/logging/logger';
import { GeminiImageAnalyzer, OfflineImageAnalyzer } from '../gemini/gemini-image-analyzer';
import { GeminiKeyVerifier } from '../gemini/gemini-key-verifier';
import { GeminiTriageExtractor } from '../gemini/gemini-triage-extractor';
import { InMemoryAccountRepository } from '../memory/in-memory-account-repository';
import { InMemoryApiKeyVault, InMemoryUsageRepository } from '../memory/in-memory-ai-usage';
import { InMemoryIdentityProvider } from '../memory/in-memory-identity-provider';
import { InMemoryReportRepository } from '../memory/in-memory-report-repository';
import { OfflineRulesExtractor } from '../offline/offline-rules-extractor';
import { KeyCipher } from '../security/key-cipher';
import { TokenBucketRateLimiter } from '../security/rate-limiter';
import { SupabaseAccountRepository } from '../supabase/supabase-account-repository';
import { SupabaseApiKeyVault, SupabaseUsageRepository } from '../supabase/supabase-ai-usage';
import { SupabasePasswordIdentityProvider } from '../supabase/supabase-password-identity';
import { SupabaseReportRepository } from '../supabase/supabase-report-repository';
import { OpenMeteoWeatherVerifier } from '../verifiers/open-meteo-weather-verifier';

type StorageMode = 'supabase' | 'memory';

/** Result of a cheap read against the profiles table; never contains data or secrets. */
interface DatabaseStatus {
  readonly ok: boolean;
  readonly httpStatus?: number;
  readonly code?: string;
  readonly message?: string;
}

export interface RuntimeServices {
  readonly config: ServerConfig;
  readonly rateLimiter: TokenBucketRateLimiter;
  readonly triage: TriageDependencies;
  readonly reports: ReportRepository;
  readonly accounts: AccountRepository;
  /** Email + password accounts: Supabase Auth, or process-local when LOCAL_ACCOUNTS=true without Supabase; otherwise `null` (sign-in disabled). */
  readonly identity: IdentityProviderPort | null;
  readonly imageAnalyzer: ImageAnalyzerPort;
  readonly reportDeps: ReportDependencies;
  readonly sessionSecret: string;
  readonly storage: StorageMode;
  /** Users' own Gemini keys, encrypted at rest; `null` when KEY_ENCRYPTION_SECRET is not set. */
  readonly keyVault: ApiKeyVault | null;
  readonly keyVerifier: ApiKeyVerifier;
  readonly usage: UsageRepository;
  /** Checks that the server can read its tables (used by /api/health). */
  readonly probeDatabase: () => Promise<DatabaseStatus>;
  readonly now: () => Date;
}

const NO_OP_VERIFIER: ContextVerifierPort = { verify: () => Promise.resolve([]) };

function createTicketId(): string {
  return `SMD-${randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

export function geminiConfig(config: ServerConfig) {
  if (config.offlineMode || config.geminiApiKey === null) {
    return null;
  }
  return {
    apiKey: config.geminiApiKey,
    model: config.geminiModel,
    timeoutMs: config.geminiTimeoutMs,
    maxOutputTokens: config.geminiMaxOutputTokens,
  };
}

type StorageServices = Pick<
  RuntimeServices,
  'reports' | 'accounts' | 'identity' | 'storage' | 'keyVault' | 'usage' | 'probeDatabase'
>;

function buildStorage(config: ServerConfig): StorageServices {
  const cipher = config.keyEncryptionSecret === null ? null : new KeyCipher(config.keyEncryptionSecret);
  if (config.supabase === null) {
    return {
      keyVault: cipher && new InMemoryApiKeyVault(cipher),
      usage: new InMemoryUsageRepository(),
      reports: new InMemoryReportRepository(),
      accounts: new InMemoryAccountRepository(),
      identity: config.localAccounts ? new InMemoryIdentityProvider() : null,
      storage: 'memory',
      probeDatabase: () => Promise.resolve({ ok: true }),
    };
  }
  const { url, anonKey, serviceRoleKey } = config.supabase;
  const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return {
    keyVault: cipher && new SupabaseApiKeyVault(admin, cipher),
    usage: new SupabaseUsageRepository(admin),
    reports: new SupabaseReportRepository(admin),
    accounts: new SupabaseAccountRepository(admin),
    identity: new SupabasePasswordIdentityProvider(admin, url, anonKey),
    storage: 'supabase',
    probeDatabase: async () => {
      const { error, status } = await admin.from('user_profiles').select('id').limit(1);
      return error
        ? { ok: false, httpStatus: status, code: error.code, message: error.message.slice(0, 160) }
        : { ok: true };
    },
  };
}

function resolveSessionSecret(config: ServerConfig): string {
  if (config.sessionSecret !== null) {
    return config.sessionSecret;
  }
  logEvent('warn', 'SESSION_SECRET is not set; using an ephemeral per-process secret (sessions reset on restart).');
  return randomBytes(48).toString('base64url');
}

/** Composition root: the only place that knows which adapters implement which ports. */
export function buildRuntimeServices(config: ServerConfig = loadServerConfig()): RuntimeServices {
  const offline = new OfflineRulesExtractor();
  const gemini = geminiConfig(config);
  const now = () => new Date();
  const triage: TriageDependencies = {
    extractor: gemini ? new GeminiTriageExtractor(gemini) : offline,
    fallbackExtractor: offline,
    verifier: config.liveVerification ? new OpenMeteoWeatherVerifier(config.verifierTimeoutMs) : NO_OP_VERIFIER,
    createTicketId,
    now,
  };
  const imageAnalyzer: ImageAnalyzerPort = gemini ? new GeminiImageAnalyzer(gemini) : new OfflineImageAnalyzer();
  const storage = buildStorage(config);
  return {
    config,
    rateLimiter: new TokenBucketRateLimiter(config.rateLimitMax, config.rateLimitWindowMs),
    triage,
    imageAnalyzer,
    ...storage,
    reportDeps: { reports: storage.reports, triage, imageAnalyzer },
    sessionSecret: resolveSessionSecret(config),
    keyVerifier: new GeminiKeyVerifier(),
    now,
  };
}

// Next.js compiles pages and route handlers into separate bundles, each with its own module
// scope. Keeping the singleton on `globalThis` gives every bundle in the process the same
// session secret, rate limiter and storage adapters.
const holder = globalThis as typeof globalThis & { __samadhanServices?: RuntimeServices | undefined };

/** Lazily-built, process-wide singleton so state persists across requests in one instance. */
export function getRuntimeServices(): RuntimeServices {
  holder.__samadhanServices ??= buildRuntimeServices();
  return holder.__samadhanServices;
}

export function resetRuntimeServicesForTests(): void {
  holder.__samadhanServices = undefined;
}
