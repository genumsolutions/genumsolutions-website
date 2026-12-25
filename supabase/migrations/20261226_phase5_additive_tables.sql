-- Phase 5: additive tables (control_profiles, device_logs, admin_overrides, user_preferences)
-- Mirrors Ecosystem/04_SUPABASE_MIGRATION.sql (idempotent).

create table if not exists public.control_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  profile_key text not null default '',
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, profile_key)
);
create index if not exists control_profiles_user_idx on public.control_profiles (user_id);
alter table public.control_profiles enable row level security;
drop policy if exists "control_profiles_select_own" on public.control_profiles;
create policy "control_profiles_select_own" on public.control_profiles
  for select using (auth.uid() = user_id or public.is_staff());
drop policy if exists "control_profiles_insert_own" on public.control_profiles;
create policy "control_profiles_insert_own" on public.control_profiles
  for insert with check (auth.uid() = user_id);
drop policy if exists "control_profiles_update_own" on public.control_profiles;
create policy "control_profiles_update_own" on public.control_profiles
  for update using (auth.uid() = user_id or public.is_staff());
drop policy if exists "control_profiles_delete_own" on public.control_profiles;
create policy "control_profiles_delete_own" on public.control_profiles
  for delete using (auth.uid() = user_id or public.is_admin());

create table if not exists public.device_logs (
  id uuid primary key default gen_random_uuid(),
  device_id uuid references public.devices(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  level text not null default 'info' check (level in ('info','warn','error')),
  message text not null default '',
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists device_logs_device_idx on public.device_logs (device_id, created_at desc);
create index if not exists device_logs_user_idx on public.device_logs (user_id, created_at desc);
alter table public.device_logs enable row level security;
drop policy if exists "device_logs_insert" on public.device_logs;
create policy "device_logs_insert" on public.device_logs
  for insert with check (true);
drop policy if exists "device_logs_read" on public.device_logs;
create policy "device_logs_read" on public.device_logs
  for select using (auth.uid() = user_id or public.is_staff());

create table if not exists public.admin_overrides (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references auth.users(id) on delete set null,
  target_table text not null default '',
  target_id text not null default '',
  override_json jsonb not null default '{}'::jsonb,
  reason text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists admin_overrides_target_idx on public.admin_overrides (target_table, target_id);
alter table public.admin_overrides enable row level security;
drop policy if exists "admin_overrides_read" on public.admin_overrides;
create policy "admin_overrides_read" on public.admin_overrides
  for select using (public.is_staff());
drop policy if exists "admin_overrides_write" on public.admin_overrides;
create policy "admin_overrides_write" on public.admin_overrides
  for all using (public.is_admin());

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.user_preferences enable row level security;
drop policy if exists "user_preferences_own" on public.user_preferences;
create policy "user_preferences_own" on public.user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
EOF
echo done