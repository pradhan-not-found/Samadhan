-- Bring-your-own Gemini key + per-user AI usage ledger.
-- Run after 20261203000000_samadhan_schema.sql. Idempotent.

-- ---------------------------------------------------------------------------
-- user_api_keys: one Gemini key per user, stored ONLY as AES-256-GCM ciphertext.
-- The decryption secret (KEY_ENCRYPTION_SECRET) lives in server env, never in the DB,
-- so a database leak alone does not expose any key. key_hint = last 4 characters.
-- ---------------------------------------------------------------------------
create table if not exists public.user_api_keys (
  user_id        uuid primary key references public.user_profiles (id) on delete cascade,
  encrypted_key  text not null check (encrypted_key like 'v1.%'),
  key_hint       text not null check (char_length(key_hint) = 4),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- ai_usage_events: one row per Gemini call (tokens, latency, outcome, whose key).
-- user_id is null for the anonymous public triage endpoint.
-- ---------------------------------------------------------------------------
create table if not exists public.ai_usage_events (
  id             bigint generated always as identity primary key,
  user_id        uuid references public.user_profiles (id) on delete cascade,
  operation      text not null check (operation in ('triage', 'image')),
  model          text not null,
  key_source     text not null check (key_source in ('own', 'platform')),
  input_tokens   integer not null default 0 check (input_tokens >= 0),
  output_tokens  integer not null default 0 check (output_tokens >= 0),
  latency_ms     integer not null default 0 check (latency_ms >= 0),
  success        boolean not null,
  created_at     timestamptz not null default now()
);

create index if not exists ai_usage_user_created_idx on public.ai_usage_events (user_id, created_at desc);

-- Server (service role) only: no direct browser access to keys or usage.
alter table public.user_api_keys enable row level security;
alter table public.ai_usage_events enable row level security;

revoke all on public.user_api_keys from anon, authenticated;
revoke all on public.ai_usage_events from anon, authenticated;
