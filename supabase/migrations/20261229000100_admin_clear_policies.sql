-- Additive: admin delete policies so the Admin "Danger Zone" can really
-- clear every user-side row fleet-wide (fresh start / clear all logs /
-- clear user preferences). Without these, the app's delete calls matched
-- 0 rows silently for device_logs, car_telemetry, car_connection_sessions,
-- user_preferences and user_settings.
--
-- How to apply: Supabase Dashboard -> SQL Editor -> paste this file -> Run
-- (or any migration path with direct DB access). Idempotent.

drop policy if exists "admin delete device logs" on public.device_logs;
create policy "admin delete device logs" on public.device_logs
  for delete to authenticated using (public.is_admin());

drop policy if exists "admin delete car telemetry" on public.car_telemetry;
create policy "admin delete car telemetry"
  on public.car_telemetry for delete to authenticated using (public.is_admin());

drop policy if exists "admin delete car connection sessions" on public.car_connection_sessions;
create policy "admin delete car connection sessions"
  on public.car_connection_sessions for delete to authenticated using (public.is_admin());

drop policy if exists "admin delete user preferences" on public.user_preferences;
create policy "admin delete user preferences" on public.user_preferences
  for delete to authenticated using (public.is_admin());

drop policy if exists "admin delete user settings" on public.user_settings;
create policy "admin delete user settings" on public.user_settings
  for delete to authenticated using (public.is_admin());
