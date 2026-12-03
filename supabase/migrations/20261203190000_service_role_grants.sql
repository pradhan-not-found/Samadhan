-- Explicit privileges for the server-only service role.
-- Some Supabase projects do not grant Data API access on new tables automatically; without
-- these grants the server cannot write profiles, and sign-up fails after the auth user is
-- created. anon and authenticated stay revoked: the browser can still do nothing.
-- Run after the two earlier migrations. Idempotent.

grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.user_profiles,
  public.reports,
  public.user_api_keys,
  public.ai_usage_events
to service_role;

grant usage, select on all sequences in schema public to service_role;

revoke all on table
  public.user_profiles,
  public.reports,
  public.user_api_keys,
  public.ai_usage_events
from anon, authenticated;
