-- Consolidate duplicate preference tables.
-- Backup: organize/backup/preference-tables-backup-2026-12-30.sql
-- All four tables were empty at consolidation time (user_profile_entries kept).
--
-- Keep: user_preferences (per-user settings JSONB)
-- Drop: user_settings (duplicate of user_preferences)
-- Keep: robot_user_settings (per-robot settings with robot_name)
-- Drop: control_profiles (duplicate of robot_user_settings)

-- Drop redundant tables (empty, no data loss)
DROP TABLE IF EXISTS public.user_settings CASCADE;
DROP TABLE IF EXISTS public.control_profiles CASCADE;
