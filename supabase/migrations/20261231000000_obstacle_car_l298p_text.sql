-- Obstacle Avoidance Car (Arduino Uno): the motor driver is the L298P motor
-- drive shield (stacked over the Uno), not L298N. Update the public product
-- copy that the website and apps bundle/read. Applied live 2026-12-31.
update public.products
set
  description = replace(
    replace(description, 'L298N 4-motor drive', 'L298P shield 4-motor drive'),
    '4-motor L298N drive', '4-motor L298P shield drive'
  ),
  project_overview = replace(
    project_overview,
    '4-motor L298N drive',
    '4-motor L298P shield drive'
  ),
  materials_required = replace(
    materials_required::text,
    '"L298N motor driver"',
    '"L298P motor driver shield"'
  )::jsonb,
  build_steps = replace(
    replace(
      build_steps::text,
      'Arduino Uno, L298N, HC-06',
      'Arduino Uno, L298P shield, HC-06'
    ),
    'L298N',
    'L298P'
  )::jsonb,
  updated_at = now()
where id = 'obstacle-avoidance-us';
