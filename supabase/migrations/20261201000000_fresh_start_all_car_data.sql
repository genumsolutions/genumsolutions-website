-- Fresh start (owner ruling 2026-12-01): clear EVERY user's car data, keep the accounts.
--
-- Owner's words: "clear all the users data and profile for the fresh start but dont delete the
-- user accounts, only clear the cars and the apps user data to test from the start."
--
-- So this deletes car-instance rows and the per-car settings the app stores in the DB, for all
-- users, and touches NOTHING else:
--
--   DELETED (children first, so the FK order holds):
--     • car_telemetry            every recorded telemetry row
--     • car_connection_sessions  every app<->car link record (incl. app_preferences)
--     • car_profiles             every per-car profile/settings blob
--     • device_crash_reports     every crash upload
--     • app_logs                 every app log line
--     • user_devices             every account<->car link
--     • device_relay_tokens      every relay token
--     • devices                  every registered car
--     • robot_user_settings      per-user robot/car settings
--
--   KEPT (deliberately):
--     • auth.users               accounts stay — this is the whole point
--     • profiles                 account profiles (name/avatar/role) are not car data
--     • device_models            shared canonical model registry
--     • robo_car_modes, robo_car_modes_flags   shared mode registry
--     • every commerce/marketing table (products, orders, print_*, journal_*, ...)
--
-- This SUPERSEDES 20261013120000_phase7c_fresh_start_cleanup.sql, which wiped only board
-- '1FB608' + one owner id. That file is retained for history; this one is the fleet-wide reset.
--
-- HOW TO APPLY: run this file in the Supabase SQL Editor (or `psql -f`), or apply it through the
-- normal migration path. It is idempotent: re-running deletes nothing extra and stays safe.
--
-- AFTER APPLYING: the cars still hold their own NVS (routers, toggles, mode). To make the reset
-- total, also send `FACTORY;RESET` to each car, or flash with the reset path. The app's local
-- cache is cleared by the app's own "Reset car data" action (resetCarData()).

begin;

do $$
declare
    n_telemetry  bigint;
    n_sessions   bigint;
    n_profiles   bigint;
    n_crashes    bigint;
    n_logs       bigint;
    n_links      bigint;
    n_tokens     bigint;
    n_devices    bigint;
    n_settings   bigint;
begin
    select count(*) into n_telemetry from public.car_telemetry;
    select count(*) into n_sessions  from public.car_connection_sessions;
    select count(*) into n_profiles  from public.car_profiles;
    select count(*) into n_crashes   from public.device_crash_reports;
    select count(*) into n_logs      from public.app_logs;
    select count(*) into n_links     from public.user_devices;
    select count(*) into n_tokens    from public.device_relay_tokens;
    select count(*) into n_devices   from public.devices;
    select count(*) into n_settings  from public.robot_user_settings;

    raise notice 'before: telemetry=% sessions=% profiles=% crashes=% logs=% links=% tokens=% devices=% settings=%',
        n_telemetry, n_sessions, n_profiles, n_crashes, n_logs, n_links, n_tokens, n_devices, n_settings;

    -- 1. telemetry and link history
    delete from public.car_telemetry;
    delete from public.car_connection_sessions;

    -- 2. per-car settings blobs
    delete from public.car_profiles;

    -- 3. crash reports and app logs (both carry a nullable device_id)
    delete from public.device_crash_reports;
    delete from public.app_logs;

    -- 4. account<->car links, then the cars themselves
    delete from public.user_devices;
    delete from public.device_relay_tokens;
    delete from public.devices;

    -- 5. per-user robot/car settings
    delete from public.robot_user_settings;

    raise notice 'fresh start complete: accounts (auth.users) and profiles untouched';
end $$;

commit;
