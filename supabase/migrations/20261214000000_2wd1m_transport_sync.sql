-- Sync the 2WD1M row in robo_car_modes to the real car (2026-12-14).
--
-- FOUND BY AUDIT (2026-12-14): the live row still carries the old seed
-- values from supabase/schema.sql:
--
--   database          name "Bluetooth · 2WD + Servo (1M)" (middle dot),
--                     transport ["ble","classic-bt"], car "2-wheel-drive"
--   bundled catalogs  name "Bluetooth — 2WD + Servo (1M)" (em dash),
--                     transport ["classic-bt","wifi"], car "2-Wheel Drive"
--                     (website lib/robo-car-catalog.ts plus all three apps)
--
-- The car firmware (Genum_2WD1M_CAR_NEW FW 3.0.23) speaks Classic Bluetooth
-- SPP or Wi-Fi, one at a time. It has no BLE path. The database row is the
-- outlier, so the database moves — the same rule as migration
-- 20261001150000_self_balancing_label_fix.sql.
--
-- tests/robo-car-catalog.test.ts pins the bundled name and car label to the
-- database values, so this update keeps that test true against the live row.
--
-- Idempotent: the guard only updates the row when it does not already hold
-- the corrected values. Apply in the Supabase SQL Editor, or with
-- `npm run db:apply` from the website repo.

update public.robo_car_modes
   set name = 'Bluetooth — 2WD + Servo (1M)',
       transport = '["classic-bt","wifi"]',
       car = '2-Wheel Drive'
 where id = '2wd1m'
   and (name is distinct from 'Bluetooth — 2WD + Servo (1M)'
        or transport is distinct from '["classic-bt","wifi"]'
        or car is distinct from '2-Wheel Drive');
