-- Obstacle Avoidance Car (Arduino Uno) launch data — 2026-12-30
-- Hardware reference: UNO_Base_project_V2.0.1_MOD.
-- Firmware repo: Genum_OBSTACLE_AVOIDANCE_CAR, FW 0.0.0.1.
-- Classic Bluetooth only (HC-06, device name OBS_US_CAR); no Wi-Fi.
-- Modes: OBS_US is LIVE (4WD4M manual is shared with the fleet); GSTR_CNTRL is CS.
-- Idempotent: safe to run more than once. Apply in Supabase SQL Editor or
-- via `npm run db:apply` after adding SUPABASE_DB_URL to .env.local.

begin;

-- 1. Mode catalogue: make OBS_US live + add planned GSTR_CNTRL
update public.robo_car_modes
   set name = 'Obstacle Avoidance — Ultrasonic',
       car = 'Obstacle Avoider',
       wheel = '2/4 × BO motors',
       steering = 'Skid-steer',
       sensors = '["3 × HC-SR04 ultrasonic (left, center, right)"]',
       transport = '["classic-bt"]',
       remote_with = 'ESP REMOTE',
       controls = '["start-stop"]',
       requires_connection = true,
       blurb = 'Arduino Uno car with three HC-SR04 sensors, HC-06 Classic Bluetooth (OBS_US_CAR) and no Wi-Fi. Autonomous obstacle avoidance; OLED optional and not yet tested.'
 where id = 'obstacle-us';

insert into public.robo_car_modes
  (id, name, token, device_index, car, wheel, steering, sensors, transport, remote_with, controls, requires_connection, blurb, sort_order)
values
  ('gstr-cntrl', 'Gesture Control — GSTR_CNTRL', 'GSTR_CNTRL', 9, 'Gesture Car',
   '2/4 × BO motors', 'Skid-steer', '[]', '["classic-bt"]', 'ESP REMOTE',
   '["start-stop"]', true,
   'Planned gesture-controlled mode for the Arduino Uno obstacle-avoidance car over Classic Bluetooth; gesture sensor and deck are TBD.', 10)
on conflict (id) do update set
  name = excluded.name,
  token = excluded.token,
  device_index = excluded.device_index,
  car = excluded.car,
  wheel = excluded.wheel,
  steering = excluded.steering,
  sensors = excluded.sensors,
  transport = excluded.transport,
  remote_with = excluded.remote_with,
  controls = excluded.controls,
  requires_connection = excluded.requires_connection,
  blurb = excluded.blurb,
  sort_order = excluded.sort_order;

-- 2. Mode flags: OBS_US is built, GSTR_CNTRL is planned
insert into public.robo_car_modes_flags (mode_id, is_planned, firmware_repo, note)
values
  ('4wd4m',          false, 'Genum_4WD4M_CAR',           'Mode is LIVE on the fleet car.'),
  ('2wd1m',          false, 'Genum_2WD1M_CAR',           'Mode is LIVE on the car.'),
  ('self-balancing', false, 'Genum_SELF_BALANCE_CAR',    'Mode is LIVE on the car.'),
  ('obstacle-us',    false, 'Genum_OBSTACLE_AVOIDANCE_CAR', 'Arduino Uno obstacle-avoidance firmware v0.0.0.1 (OBS_US_CAR, Classic Bluetooth only).'),
  ('obstacle-ir',    true,  null,                        'Firmware not built yet - no repository exists.'),
  ('path-follow',    true,  null,                        'Firmware not built yet - no repository exists.'),
  ('rf-manual',      true,  'Genum_REMOTE_ESP32',        'Handled by the remote, not the car.'),
  ('gstr-cntrl',     true,  'Genum_OBSTACLE_AVOIDANCE_CAR', 'Planned next mode for the Arduino Uno car; gesture sensor/deck TBD.')
on conflict (mode_id) do update set
  is_planned = excluded.is_planned,
  firmware_repo = excluded.firmware_repo,
  note = excluded.note,
  updated_at = now();

-- 3. Project category: link GSTR_CNTRL to robocar
update public.project_categories
   set car_mode_ids = (
         select jsonb_agg(distinct value)
         from jsonb_array_elements_text(
           coalesce(car_mode_ids, '[]'::jsonb) || '["gstr-cntrl"]'::jsonb
         ) as t(value)
       ),
       updated_at = now()
 where id = 'robocar'
   and not (coalesce(car_mode_ids, '[]'::jsonb) ? 'gstr-cntrl');

-- 4. Project package product
insert into public.products (
  id, name, category, project_category, product_type, inventory_type,
  price, price_label, sku, stock, active, badge,
  description, note, source_folder, estimated_duration,
  project_overview, objectives, materials_required, learning_outcomes,
  build_steps, control_methods, prerequisites, deliverables,
  documentation_url, video_url, maintenance_notes, car_mode_id, sort_order
) values (
  'obstacle-avoidance-us',
  'Obstacle-Avoidance Car — Ultrasonic',
  'Robot Cars',
  'robocar',
  'Project package',
  'Catalog',
  0,
  'Request quote',
  'GEN-OBSUSCAR',
  0,
  true,
  'obstacle-us',
  'Arduino Uno obstacle-avoidance car built from the GENUM UNO reference project. Three HC-SR04 ultrasonic sensors (left, center, right) with an L298P shield 4-motor drive, HC-06 Classic Bluetooth only, passive buzzer and mode switch button. Drive manually in 4WD4M mode or run autonomous OBS_US obstacle avoidance. No Wi-Fi. GSTR_CNTRL is the next planned mode. OLED is not part of the tested hardware yet.',
  'Arduino Uno car with 3 ultrasonic sensors and Classic Bluetooth only (OBS_US_CAR). OBS_US firmware available; OLED optional and not yet tested.',
  'Genum_OBSTACLE_AVOIDANCE_CAR',
  '1–2 hours',
  'An Arduino Uno robot car with three HC-SR04 ultrasonic sensors, HC-06 Classic Bluetooth (device name OBS_US_CAR) and a 4-motor L298P shield drive. The reference obstacle-avoidance logic is ported to the GENUM fleet protocol (4WD4M manual, OBS_US autonomous, CAPS/STATE telemetry). Classic Bluetooth only, no Wi-Fi.',
  '["Classic Bluetooth manual drive (4WD4M, HC-06 on pins 2/3)","Autonomous 3-sensor obstacle avoidance (OBS_US)","Buzzer and mode-switch hardware feedback","Fleet CAPS/STATE protocol compatibility","Planned gesture-control mode GSTR_CNTRL"]',
  '["Arduino Uno","HC-06 Bluetooth module","L298P motor driver shield","4 × BO/brushed motors","3 × HC-SR04 ultrasonic sensors","Passive buzzer","Mode switch push button","Battery pack"]',
  '["Ultrasonic ranging with three HC-SR04 sensors","Non-blocking motor ramping and pivot timing","HC-06 Classic Bluetooth serial control","Fleet command protocol (4WD4M / OBS_US / CAPS / STATE)","Failsafe auto-stop and EEPROM speed persistence"]',
  '["Wire the Arduino Uno, L298P shield, HC-06 and 3 ultrasonic sensors per Readme.md pin map","Set the HC-06 module name to OBS_US_CAR (AT+NAMEOBS_US_CAR, PIN 1234)","Compile with arduino-cli for arduino:avr:uno and flash the Uno","Pair the app/remote to OBS_US_CAR over Classic Bluetooth","Drive in 4WD4M or switch to OBS_US for autonomous obstacle avoidance"]',
  '["Classic Bluetooth app / ESP remote (4WD4M, OBS_US)","Mode switch push button (4WD4M <-> OBS_US)"]',
  '["Arduino AVR core 1.8.x or later","HC-06 module configured as OBS_US_CAR"]',
  '["Genum_OBSTACLE_AVOIDANCE_CAR source tree (Arduino Uno)","Wiring reference and pin map","HC-06 setup and command reference"]',
  '',
  '',
  'OLED optional (0.9 inch or 1.3 inch I2C) not tested yet; Uno I2C A4/A5 conflicts with the left ultrasonic pins. Planned next mode: GSTR_CNTRL (gesture sensor TBD).',
  'obstacle-us',
  6
)
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  project_category = excluded.project_category,
  product_type = excluded.product_type,
  inventory_type = excluded.inventory_type,
  price = excluded.price,
  price_label = excluded.price_label,
  sku = excluded.sku,
  stock = excluded.stock,
  active = excluded.active,
  badge = excluded.badge,
  description = excluded.description,
  note = excluded.note,
  source_folder = excluded.source_folder,
  estimated_duration = excluded.estimated_duration,
  project_overview = excluded.project_overview,
  objectives = excluded.objectives,
  materials_required = excluded.materials_required,
  learning_outcomes = excluded.learning_outcomes,
  build_steps = excluded.build_steps,
  control_methods = excluded.control_methods,
  prerequisites = excluded.prerequisites,
  deliverables = excluded.deliverables,
  documentation_url = excluded.documentation_url,
  video_url = excluded.video_url,
  maintenance_notes = excluded.maintenance_notes,
  car_mode_id = excluded.car_mode_id,
  sort_order = excluded.sort_order,
  updated_at = now();

-- 5. Device model catalogue
insert into public.device_models
  (id, display_name, repo, fw_name, fw_version, bt_name, ap_ssid, ap_ip, ap_subnet, transports, sort_order)
values
  ('obstacle-avoidance-car', 'Obstacle Avoidance Car', 'Genum_OBSTACLE_AVOIDANCE_CAR',
   'Obstacle Avoidance Car', '0.0.0.1', 'OBS_US_CAR', null, null, null,
   '["classic-bt"]'::jsonb, 7)
on conflict (id) do update set
  display_name = excluded.display_name,
  repo = excluded.repo,
  fw_name = excluded.fw_name,
  fw_version = excluded.fw_version,
  bt_name = excluded.bt_name,
  ap_ssid = excluded.ap_ssid,
  ap_ip = excluded.ap_ip,
  ap_subnet = excluded.ap_subnet,
  transports = excluded.transports,
  sort_order = excluded.sort_order,
  updated_at = now();

commit;
