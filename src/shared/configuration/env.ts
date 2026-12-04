import { z } from 'zod';

const booleanFlag = z
  .enum(['true', 'false'])
  .optional()
  .transform((value) => value === 'true');

const EnvSchema = z.object({
  GEMINI_API_KEY: z.string().trim().optional(),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-flash-latest'),
  GEMINI_TIMEOUT_MS: z.coerce.number().int().min(1000).max(60000).default(20000),
  GEMINI_MAX_OUTPUT_TOKENS: z.coerce.number().int().min(256).max(8192).default(4096),
  OFFLINE_MODE: booleanFlag,
  LIVE_VERIFICATION_ENABLED: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
  EXTERNAL_VERIFIER_TIMEOUT_MS: z.coerce.number().int().min(500).max(15000).default(4000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(1).max(1000).default(20),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60000),
  ALLOWED_ORIGINS: z.string().default(''),
  SUPABASE_URL: z.url().optional(),
  SUPABASE_ANON_KEY: z.string().trim().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().trim().optional(),
  SESSION_SECRET: z.string().trim().optional(),
  KEY_ENCRYPTION_SECRET: z.string().trim().optional(),
  ADMIN_EMAILS: z.string().default(''),
  LOCAL_ACCOUNTS: booleanFlag,
  NODE_ENV: z.string().default('development'),
});

interface SupabaseConfig {
  readonly url: string;
  readonly anonKey: string;
  readonly serviceRoleKey: string;
}

export interface ServerConfig {
  readonly geminiApiKey: string | null;
  readonly geminiModel: string;
  readonly geminiTimeoutMs: number;
  readonly geminiMaxOutputTokens: number;
  readonly offlineMode: boolean;
  readonly liveVerification: boolean;
  readonly verifierTimeoutMs: number;
  readonly rateLimitMax: number;
  readonly rateLimitWindowMs: number;
  readonly allowedOrigins: readonly string[];
  readonly supabase: SupabaseConfig | null;
  readonly sessionSecret: string | null;
  /** Encrypts users' own Gemini keys at rest; BYOK is disabled when absent. */
  readonly keyEncryptionSecret: string | null;
  /** Lower-cased Google accounts that receive the department-admin role. */
  readonly adminEmails: ReadonlySet<string>;
  /** Opt-in, process-local sign-up and sign-in when Supabase is not configured (local runs and demos). */
  readonly localAccounts: boolean;
  readonly isProduction: boolean;
}

const MIN_SECRET_LENGTH = 32;

function nonEmpty(value: string | undefined): string | null {
  return value !== undefined && value.length > 0 ? value : null;
}

function supabaseConfig(env: z.infer<typeof EnvSchema>): SupabaseConfig | null {
  const url = nonEmpty(env.SUPABASE_URL);
  const anonKey = nonEmpty(env.SUPABASE_ANON_KEY);
  const serviceRoleKey = nonEmpty(env.SUPABASE_SERVICE_ROLE_KEY);
  return url && anonKey && serviceRoleKey ? { url, anonKey, serviceRoleKey } : null;
}

/** Parses server-only configuration. Secrets are read here and never sent to the browser. */
export function loadServerConfig(source: NodeJS.ProcessEnv = process.env): ServerConfig {
  const env = EnvSchema.parse(source);
  const apiKey = nonEmpty(env.GEMINI_API_KEY);
  const secret = nonEmpty(env.SESSION_SECRET);
  const vaultSecret = nonEmpty(env.KEY_ENCRYPTION_SECRET);
  return {
    geminiApiKey: apiKey,
    geminiModel: env.GEMINI_MODEL,
    geminiTimeoutMs: env.GEMINI_TIMEOUT_MS,
    geminiMaxOutputTokens: env.GEMINI_MAX_OUTPUT_TOKENS,
    offlineMode: env.OFFLINE_MODE || apiKey === null,
    liveVerification: env.LIVE_VERIFICATION_ENABLED,
    verifierTimeoutMs: env.EXTERNAL_VERIFIER_TIMEOUT_MS,
    rateLimitMax: env.RATE_LIMIT_MAX_REQUESTS,
    rateLimitWindowMs: env.RATE_LIMIT_WINDOW_MS,
    allowedOrigins: env.ALLOWED_ORIGINS.split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0),
    supabase: supabaseConfig(env),
    sessionSecret: secret !== null && secret.length >= MIN_SECRET_LENGTH ? secret : null,
    keyEncryptionSecret: vaultSecret !== null && vaultSecret.length >= MIN_SECRET_LENGTH ? vaultSecret : null,
    adminEmails: new Set(
      env.ADMIN_EMAILS.split(',')
        .map((email) => email.trim().toLowerCase())
        .filter((email) => email.length > 0),
    ),
    localAccounts: env.LOCAL_ACCOUNTS,
    isProduction: env.NODE_ENV === 'production',
  };
}
