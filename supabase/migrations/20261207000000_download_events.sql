create table if not exists public.download_events (
  id bigint generated always as identity primary key,
  app_key text not null,
  version text not null,
  user_id uuid,
  user_email text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  constraint download_events_app_key_version_user_id_key unique (app_key, version, user_id)
);

comment on table public.download_events is 'Tracks which app version a user downloads. Does NOT handle payments — only records download events for analytics.';

comment on column public.download_events.app_key is 'App identifier: android, shop, or remote';
comment on column public.download_events.version is 'App version string';
comment on column public.download_events.user_id is 'Supabase auth user ID';
comment on column public.download_events.user_email is 'User email address';
comment on column public.download_events.created_at is 'Timestamp when download event was recorded';
