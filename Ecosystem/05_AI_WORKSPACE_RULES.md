# GENUM SOLUTIONS PVT. LTD. — AI WORKSPACE RULES (PERMANENT)

Version: 1.0 — 2026-12-25 (Phase 1 audit)
Owner: genumsolutions@gmail.com
Scope: all 8 repositories + the unified Supabase database + the `Ecosystem/` master files.

## 0. Read before you code

1. Before any change, read `Ecosystem/01_MASTER_INVENTORY_AND_BOM.csv`,
   `Ecosystem/02_TELEMETRY_AND_PROTOCOL.csv`, `Ecosystem/03_UNIFIED_SUPABASE_SCHEMA.csv`,
   and `Ecosystem/04_SUPABASE_MIGRATION.sql`.
2. After any change that adds a feature, a DB field, a command, or a hardware part,
   update the matching CSV in `Ecosystem/` in the same change. The CSVs are the
   single source of truth for the ecosystem. Code and CSVs must never disagree.
3. Never edit `Ecosystem/04_SUPABASE_MIGRATION.sql` by hand alone. Change
   `genumsolutions-website/supabase/schema.sql` (or a new migration), then copy it
   to `Ecosystem/04_SUPABASE_MIGRATION.sql`. Every statement must stay idempotent.

## 1. Zero duplicate code

- `genumsolutions-pro` is the **superset** mobile app. It owns the shared types,
  Supabase queries, remote protocol, shop logic, and learning logic.
- `genumsolutions-remote` and `genumsolutions-shop` must **share** those modules
  with `genumsolutions-pro`. Do not rewrite them separately.
- `genumsolutions-website` and the mobile apps must use the same Supabase tables,
  the same column names, and the same RLS rules. No private copies of data.
- `ConnectivityTab.tsx` must stay **byte-identical** in Remote and Pro.
- When you fix a bug in one app, check the other apps for the same code and fix
  it there too. Report every place you changed.

## 2. Hardware protocol alignment

- All ESP32 devices obey the unified `REQ_STATE` handshake and the capability
  matrix in `Ecosystem/02_TELEMETRY_AND_PROTOCOL.csv`.
- `steering`, `max_steering`, and `TRIM` are **2WD1M ONLY**. The app must hide or
  disable them on 4WD4M, Balance Bot, and Obstacle Avoidance.
- `speed`, `max_speed`, `remember_last`, `webpage`, `Theme`, `Ramp`, and
  `DEFAULT_MODE` apply to all four robots.
- `ESP_SER` and `ESP_CLI` are **retired** (owner ruling 2026-12-25). The ESP
  remote has 7 modes: `4WD4M`, `PATH`, `OBS_US`, `OBS_IR`, `MAN`, `AUTO`, `2WD1M`.
  Do not add retired modes back to firmware or UI. The database rows stay for
  history only.
- Firmware pin map (do not change without updating `02_TELEMETRY_AND_PROTOCOL.csv`):
  L298N ENA 25, IN1 16, IN2 17, IN3 18, IN4 19, ENB 26; servo 27; OLED/MPU6050
  I2C SDA 21, SCL 22; switch 33. Remote: JOY1 X34 Y35 SW25, JOY2 X32 Y33 SW14,
  BTN_BACK 26, BTN_SELECT 27.
- Build rules: Balance Bot and 2WD1M/4WD4M use `PartitionScheme=huge_app`.
  ESP remote uses `PartitionScheme=min_spiffs` and **requires esp32 core 3.3.x**
  (4.0.0 breaks `BluetoothSerial::connect`). Flash app image only at `0x10000`.
- Do not push firmware repos until the owner says the build is stable.

## 3. Bidirectional sync

- `Bot/Car <-> App <-> Supabase <-> Admin Panel` is one loop. A change on one
  side must be visible on the other sides.
- The car is the single source of truth for its own state. The app mirrors it
  from `STATE` frames. Never let the app keep a second, conflicting state.
- Passwords are never stored in Supabase. Only SSID names go in
  `car_profiles.wifi_history`.

## 4. Roles and security

- Roles: `customer` < `staff` < `admin` < `owner`. The owner account is
  `genumsolutions@gmail.com` and cannot be deleted.
- Only admins/owner change `role` and `tier` (protected by triggers).
- RLS is on for every table. Users read/write only their own rows. Staff read
  all. Admin deletes. Service role bypasses RLS for server routes.
- Never expose the service-role key to a client.

## 5. Naming and data rules

- Blueprint names vs code names: the blueprint says `shop_products`,
  `order_items`, `learning_tracks`, `student_progress`, `service_bookings`,
  `device_logs`, `control_profiles`, `admin_overrides`. The code currently uses
  `products`, `orders.items` (JSONB), `training_programs`, `user_habits`,
  `print_quote_requests`, `device_crash_reports`, `car_profiles`, `activity_log`.
  Do not rename existing tables without a migration and an owner decision.
- Mark unknown values as `NEEDS_MANUAL_INPUT`. Never guess.
- CSV cells use semicolons (`;`) as the separator inside cells so WPS Office
  opens them cleanly.

## 6. Reporting

- Report only what you saw. Say what you checked, what failed, and what you
  could not check.
- UI changes are unverified until seen on a phone or in a browser.
- End every Phase report with the readiness line the owner asks for.
