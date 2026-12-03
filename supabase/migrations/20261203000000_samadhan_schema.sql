-- Samadhan schema for a fresh Supabase project.
--
-- Identity: Google is the only sign-in method (Supabase Auth -> Sign In / Providers -> Google).
-- Supabase creates the auth.users row; the Next.js server then upserts the matching
-- user_profiles row and decides the role from its ADMIN_EMAILS allowlist.
--
-- Access: every read and write goes through the Next.js server using the service-role key.
-- Row-level security is enabled with NO policies for the anon/authenticated roles, so the
-- public (publishable) key cannot read or write any table directly from a browser.

-- ---------------------------------------------------------------------------
-- Profiles: one row per Google account.
-- ---------------------------------------------------------------------------
create table if not exists public.user_profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text not null unique,
  name          text not null default '',
  role          text not null default 'citizen' check (role in ('citizen', 'admin')),
  ward          text not null default '',
  state_region  text not null default '',
  bio           text not null default '' check (char_length(bio) <= 400),
  impact_score  integer not null default 0 check (impact_score >= 0),
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Reports: one row per civic / emergency ticket, with the Gemini triage plan.
-- ---------------------------------------------------------------------------
create table if not exists public.reports (
  ticket_id       text primary key check (ticket_id ~ '^[A-Z0-9-]{4,40}$'),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  reporter_id     uuid not null references public.user_profiles (id) on delete cascade,
  reporter_name   text not null,
  text            text not null default '',
  location        text not null default '',
  ward            text not null default '',
  state_region    text not null default '',
  image_url       text,
  triage          jsonb not null,
  category        text not null check (category in (
                    'MEDICAL_EMERGENCY', 'FIRE_HAZARD', 'ROAD_ACCIDENT', 'FLOOD_WEATHER',
                    'ELECTRICAL_HAZARD', 'GAS_LEAK', 'PUBLIC_SAFETY', 'WOMEN_CHILD_SAFETY',
                    'MENTAL_HEALTH', 'PUBLIC_HEALTH', 'ROAD_INFRASTRUCTURE', 'WATER_SUPPLY',
                    'SANITATION_WASTE', 'STREETLIGHT_POWER', 'OTHER')),
  severity        text not null check (severity in ('LOW', 'MODERATE', 'HIGH', 'CRITICAL')),
  status          text not null default 'PENDING_TRIAGE'
                    check (status in ('PENDING_TRIAGE', 'TRIAGE_APPROVED', 'ROUTED', 'RESOLVED')),
  ai_overridden   boolean not null default false,
  reviewed_by     text,
  routed_to       text,
  routed_at       timestamptz,
  resolved_at     timestamptz,
  image_analysis  jsonb
);

-- Citizen "My Reports" (by reporter, newest first) and the admin queue (by status).
create index if not exists reports_reporter_created_idx on public.reports (reporter_id, created_at desc);
create index if not exists reports_status_idx on public.reports (status);
create index if not exists reports_created_idx on public.reports (created_at desc);

-- ---------------------------------------------------------------------------
-- Lock down direct access: server (service role) only.
-- ---------------------------------------------------------------------------
alter table public.user_profiles enable row level security;
alter table public.reports enable row level security;

revoke all on public.user_profiles from anon, authenticated;
revoke all on public.reports from anon, authenticated;
