-- Cleanup migration: project categories (2026-12-27)
-- ---------------------------------------------------------------
-- Fixes the live data drift found in the 2026-12-27 database audit:
--   1. Removes duplicate / extra project_categories rows.
--      Canonical set = the 7 categories used by the website + apps.
--   2. Normalizes products.project_category to category ids (slugs).
--   3. Sets the correct deck_type for each category.
--   4. Drops the retired ESP_CLI / ESP_SER ids from robocar.car_mode_ids.
--   5. Makes sort_order 1..7 in catalog order.
--
-- Idempotent: safe to run more than once.
-- NOT APPLIED automatically. Apply from the website Supabase SQL editor
-- (or `npm run db:apply`) after owner approval.
-- ---------------------------------------------------------------

-- 1. Normalize product project_category values (display names -> ids).
update public.products set project_category = 'robocar'
  where project_category = 'Robo Car';
update public.products set project_category = 'remote-controller'
  where project_category = 'Remote Controller';
update public.products set project_category = 'smart-dustbin'
  where project_category = 'Smart Dustbin';
-- Extra old slugs that are not in the catalog: drop the link only.
update public.products set project_category = null
  where project_category in ('iot', 'robotic-arm');

-- 2. Remove duplicate / extra category rows.
delete from public.project_categories
  where id in ('aerial-drones', 'smart-home', 'drone', 'iot', 'robotic-arm');

-- 3. Upsert the 7 canonical categories (same block as schema.sql).
-- ===== PROJECT CATEGORIES: the 7 canonical rows (single seed, 2026-12-27) =====
-- One seed block only. It mirrors the website + app catalogs:
-- robocar, home-automation, smart-farm, smart-city, drones, smart-dustbin,
-- remote-controller. deck_type selects the control deck screen.
-- Legacy duplicate / extra slug rows are removed first (idempotent).
delete from public.project_categories
  where id in ('aerial-drones', 'smart-home', 'drone', 'iot', 'robotic-arm');

insert into public.project_categories
  (id, name, icon, car_type, deck_type, hardware, capabilities,
   capability_labels, capability_notes, car_mode_ids, sort_order) values
('robocar', 'Robo Car', 'cpu', '4wd4m', 'drive',
  '[{"name":"ESP32","role":"controller"},{"name":"L298N","role":"motor driver"},{"name":"BO motors","role":"drive"},{"name":"MPU6050","role":"IMU (self-balance)"}]',
  '["directional","servo","pid","start-stop","weblink","slider"]',
  '{"directional":"Directional drive","servo":"Servo steering","pid":"PID self-balance","start-stop":"Start/stop control","weblink":"Web link control","slider":"Speed slider"}',
  '{"directional":"Move forward/backward/left/right with speed control","servo":"Control steering servo angle (0-180)","pid":"Self-balancing with Kp/Ki/Kd tuning","start-stop":"Start and stop motors remotely","weblink":"Control via web browser over WiFi","slider":"Adjust speed with slider control"}',
  '["4wd4m","2wd1m","self-balancing","obstacle-us","obstacle-ir","path-follow","rf-manual"]',
  1),
('home-automation', 'Smart Home', 'home', null, 'relay',
  '[{"name":"ESP32 / ESP8266","role":"controller"},{"name":"Relay modules","role":"outputs"},{"name":"DHT / BME sensors","role":"environment"},{"name":"IR & motion","role":"detection"}]',
  '["relay","sensor","slider"]',
  '{"relay":"Channel switch","sensor":"Live readout","slider":"Level / threshold"}',
  '{"relay":"Toggle lights, fans, and appliance channels","sensor":"Read temperature, humidity, motion","slider":"Set dimmer or threshold levels"}',
  '[]',
  2),
('smart-farm', 'Smart Farm', 'activity', null, 'relay',
  '[{"name":"ESP32","role":"controller"},{"name":"Soil moisture","role":"sensor"},{"name":"Water pump / solenoid","role":"actuator"},{"name":"Relay","role":"power"}]',
  '["relay","sensor","slider"]',
  '{"relay":"Pump / valve switch","sensor":"Soil & weather readout","slider":"Watering threshold"}',
  '{"relay":"Drive pumps and solenoid valves","sensor":"Read soil moisture and weather","slider":"Set the auto-watering threshold"}',
  '[]',
  3),
('smart-city', 'Smart City', 'map-pin', null, 'relay',
  '[{"name":"ESP32","role":"controller"},{"name":"Sensors","role":"street telemetry"},{"name":"Relay","role":"streetlights"}]',
  '["relay","sensor","slider"]',
  '{"relay":"Streetlight / signal switch","sensor":"City telemetry","slider":"Light / timing level"}',
  '{"relay":"Toggle streetlights and signals","sensor":"Read city sensor telemetry","slider":"Set lighting or timing levels"}',
  '[]',
  4),
('drones', 'Aerial Drones', 'navigation', 'drone', 'flight',
  '[{"name":"ESP32 / STM32","role":"controller"},{"name":"Flight cameras","role":"payload"},{"name":"ESC + brushless motors","role":"propulsion"},{"name":"GPS & IMU","role":"navigation"}]',
  '["sensor","slider","gimbal","altitude"]',
  '{"sensor":"Altitude & battery","slider":"Throttle / gimbal","gimbal":"Camera gimbal","altitude":"Altitude hold"}',
  '{"sensor":"Read altitude and battery","slider":"Throttle curve or gimbal pan/tilt","gimbal":"Pan and tilt the camera","altitude":"Hold altitude automatically"}',
  '[]',
  5),
('smart-dustbin', 'Smart Dustbin', 'broom', null, 'relay',
  '[{"name":"ESP32","role":"controller"},{"name":"Ultrasonic sensor","role":"debris detection"},{"name":"Servo","role":"lid actuator"},{"name":"Relay","role":"compactor switch"}]',
  '["relay","sensor","slider"]',
  '{"relay":"Compactor motor","sensor":"Debris level","slider":"Emptying schedule"}',
  '{"relay":"Drive the compactor motor on/off","sensor":"Report bin fill level","slider":"Set the auto-empty interval"}',
  '[]',
  6),
('remote-controller', 'Remote Controller', 'radio', null, 'remote',
  '[{"name":"ESP32","role":"controller"},{"name":"NRF24L01","role":"radio"},{"name":"Joystick module","role":"input"}]',
  '["relay","sensor","slider"]',
  '{"relay":"Channel switch","sensor":"Battery & signal readout","slider":"Throttle / steer curve"}',
  '{"relay":"Toggle output channels","sensor":"Read battery voltage and RSSI","slider":"Adjust throttle curve or steering trim"}',
  '[]',
  7)
on conflict (id) do update set
  name = excluded.name, icon = excluded.icon, car_type = excluded.car_type,
  deck_type = excluded.deck_type, hardware = excluded.hardware,
  capabilities = excluded.capabilities,
  capability_labels = excluded.capability_labels,
  capability_notes = excluded.capability_notes,
  car_mode_ids = excluded.car_mode_ids,
  sort_order = excluded.sort_order, updated_at = now();
