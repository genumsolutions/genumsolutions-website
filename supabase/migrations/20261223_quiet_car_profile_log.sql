-- =====================================================================
-- 20261223_quiet_car_profile_log.sql
-- Quiets mirror_car_profile(): the trigger still keeps user_profile_entries
-- in step with car_profiles on every write, but it only writes a
-- 'car_profile_saved' row to user_activity_log when something meaningful
-- changed (new row, or car_name/settings/profile_key differ from before).
-- Auto-saves that change nothing no longer spam the log.
-- Idempotent: safe to re-run.
-- =====================================================================

create or replace function public.mirror_car_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  car_type_id constant uuid := '00000000-0000-0000-0000-000000000001';
  entry_body jsonb;
  changed boolean := false;
begin
  if tg_op = 'DELETE' then
    delete from public.user_profile_entries
     where user_id = old.user_id
       and body ->> 'profile_key' = old.profile_key
       and type_id = car_type_id;

    insert into public.user_activity_log (user_id, action, entity_type, entity_id, details)
    values (old.user_id, 'car_profile_deleted', 'car_profile', null,
            jsonb_build_object('profile_key', old.profile_key, 'car_name', old.car_name));
    return old;
  end if;

  entry_body := jsonb_build_object(
    'profile_key', new.profile_key,
    'car_name', new.car_name,
    'unique_id', new.unique_id,
    'settings', new.settings
  );

  update public.user_profile_entries
     set title = coalesce(nullif(new.car_name, ''), new.profile_key),
         body = entry_body,
         updated_at = now()
   where user_id = new.user_id
     and body ->> 'profile_key' = new.profile_key
     and type_id = car_type_id;

  if not found then
    insert into public.user_profile_entries (user_id, type_id, title, body, created_at, updated_at)
    values (new.user_id, car_type_id,
            coalesce(nullif(new.car_name, ''), new.profile_key),
            entry_body, new.created_at, now());
    changed := true;  -- new profile
  end if;

  -- Decide whether this write is worth a log row.
  if tg_op = 'INSERT' then
    changed := true;
  elsif old.car_name is distinct from new.car_name
     or old.profile_key is distinct from new.profile_key
     or old.unique_id is distinct from new.unique_id
     or old.settings is distinct from new.settings then
    changed := true;
  end if;

  if changed then
    insert into public.user_activity_log (user_id, action, entity_type, entity_id, details)
    values (new.user_id, 'car_profile_saved', 'car_profile', new.id,
            jsonb_build_object('profile_key', new.profile_key, 'car_name', new.car_name));
  end if;

  return new;
end
$$;

comment on function public.mirror_car_profile() is
  'Keeps user_profile_entries in step with car_profiles; logs only real changes.';
