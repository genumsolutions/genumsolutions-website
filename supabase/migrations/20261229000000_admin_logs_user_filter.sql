-- Additive: per-user filtering for Admin logs.
-- device_crash_reports gains user_id (backfilled via car_profiles on device_id).
-- car_profiles gains last_telemetry_at + friendly_name_set_by_user columns for
-- SQL-level filtering (the app currently stores both inside settings JSONB, so
-- these are optional mirrors; the app keeps working without them).

alter table if exists public.device_crash_reports
  add column if not exists user_id uuid references auth.users(id) on delete set null;

-- Backfill user_id from car_profiles where device_id matches.
update public.device_crash_reports dcr
set user_id = cp.user_id
from public.car_profiles cp
where dcr.user_id is null
  and cp.id = dcr.device_id;

create index if not exists device_crash_reports_user_id_idx
  on public.device_crash_reports (user_id);

alter table if exists public.car_profiles
  add column if not exists last_telemetry_at timestamptz;

alter table if exists public.car_profiles
  add column if not exists friendly_name_set_by_user boolean not null default false;

-- Backfill friendly_name_set_by_user from settings JSONB when present.
update public.car_profiles
set friendly_name_set_by_user = coalesce((settings->>'friendly_name_set_by_user')::boolean, false)
where friendly_name_set_by_user = false
  and settings ? 'friendly_name_set_by_user';