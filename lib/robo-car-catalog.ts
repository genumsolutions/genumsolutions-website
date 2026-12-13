// =====================================================================
// robo-car-catalog.ts - the GENUM robot-car control catalogue.
//
// Single source of truth for the robot-car modes the app and website
// control. The 9 modes come from the ESP32 remote firmware
// (Remote_..._2WD1M_3_0_0/state.cpp -> MODE_CMDS[]). The command protocol
// mirrors that firmware (comms.cpp + README):
//
//   Outgoing (app/site -> car), newline terminated:
//     Direction  F | B | L | R | S            (non-2WD1M modes)
//     Speed      SPD<n>   ±255 (2WD1M signed)
//     Servo      SERVO<n> 0..180, center 90
//     Mode select 4WD4M | 2WD1M | AUTO | PATH | OBS_US | OBS_IR | MAN | ESP_CLI | ESP_SER
//     Calibrate  CFG;Kp:..;Ki:..;Kd:..;OUT:..;OFF:..
//     Request    REQ_STATE
//   Incoming (car -> app/site):
//     STATE;MODE=2WD1M;SPD=120;TRIM=0;STATUS=Forward
//     TEL;Kp:..;Ki:..;Kd:..;OUT:..;OFF:..;ANGLE:..   (AUTO live PID)
//     SPD<n>
//
// Each entry describes one mode: friendly name, the command token the car
// recognises, the physical car type it belongs to, its sensors/controllers,
// and which touch controls the app/site should render for it.
// =====================================================================

export type CarType =
  | "4wd4m" // 4-wheel-drive, 4 motors
  | "2wd1m" // 2-wheel-differential with servo steering
  | "self-balancing" // 1-mode autonomous (PID self-balance)
  | "obstacle-us" // obstacle avoidance via ultrasonic
  | "obstacle-ir" // obstacle avoidance via IR
  | "website-client" // ESP32 as website client (controls browser)
  | "website-server" // ESP32 as website server (hosts page)
  | "path-follow" // IR line/path following
  | "rf-manual"; // manual RF (not BT/WiFi)

export type ControlKind =
  | "drive-tank" // 4WD: drive+direction
  | "drive-2wd1m" // 2WD1M: motor speed + servo steer
  | "pid-auto" // self-balancing: PID sliders + live angle
  | "start-stop" // autonomous: run/stop + read-only telemetry
  | "tuning" // config-driven (path/obstacle thresholds)
  | "weblink"; // website client/server: point at ESP IP

export interface RoboCarMode {
  id: CarType;
  name: string;
  /** Command token sent to the car to select this mode. */
  token: string;
  /**
   * Position in the device's MODE_CMDS[] array (0..8) as cycled by the
   * physical mode button:
   *   4WD4M, ESP_SER, PATH, OBS_US, OBS_IR, MAN, AUTO, ESP_CLI, 2WD1M
   */
  deviceIndex: number;
  car: string;
  wheel: string;
  steering: string;
  sensors: string[];
  /** What comms the car exposes locally. */
  transport: ("ble" | "wifi" | "classic-bt" | "rf")[];
  /** Default remote the car pairs with. */
  remoteWith: string;
  controls: ControlKind[];
  /** Whether the car needs a device connected before controls unlock. */
  requiresConnection: boolean;
  blurb: string;
  /** Display order when listing modes (optional; defaults to 1000). */
  sortOrder?: number;
  /**
   * No firmware implements this mode yet (owner decision 2026-10-01).
   *
   * Six of the nine modes are PLANNED: obstacle-us, obstacle-ir,
   * website-client, website-server, path-follow and rf-manual. `rf-manual`
   * is planned from the CAR's point of view because the physical ESP32
   * remote performs it, not the car.
   *
   * A UI that offers a planned mode as drivable is worse than one that omits
   * it: the user picks it, nothing happens, and the car looks broken. So the
   * flag travels with the mode and every deck must render it as unavailable.
   * Runtime truth lives in `robo_car_modes_flags`; this bundled copy is the
   * offline fallback and must be edited together with that table.
   */
  isPlanned?: boolean;
}

export const ROBOCAR_MODES: RoboCarMode[] = [
  {
    id: "4wd4m",
    // X-6/X-8: the mode is named by its OPERATION (4WD4M), not its transport.
    // token matches the fleet wire token; legacy "BT" is normalized in
    // robo-car-transport.ts (receivers accept both forever).
    name: "4WD4M",
    token: "4WD4M",
    deviceIndex: 0,
    car: "4-Wheel Drive",
    wheel: "4 × BO/brushed motors",
    steering: "Skid-steer (differential)",
    sensors: [],
    // v2 architecture: the 4WD4M car runs its own WiFi AP for the whole
    // uptime and accepts drive over it directly in 4WD4M. Listing WiFi here
    // is a factual correction — the previous ["ble","classic-bt"] described
    // pre-v2 donor behaviour and is what made WiFi look unsupported in the
    // mode chooser, which contradicted the app's bundled catalog.
    transport: ["classic-bt", "wifi"],
    remoteWith: "ESP REMOTE or app",
    controls: ["drive-tank"],
    requiresConnection: true,
    blurb: "A 4-motor drive car driven by direction (F/B/L/R) and speed.",
  },
  {
    id: "2wd1m",
    // Name matches the database exactly (robo_car_modes). The app reads
    // this table DB-first, so bundled name and DB name must not drift.
    name: "Bluetooth \u2014 2WD + Servo (1M)",
    token: "2WD1M",
    deviceIndex: 8,
    car: "2-Wheel Drive",
    wheel: "1 × BO motor (rear)",
    steering: "1 × servo (0..180, center 90)",
    sensors: [],
    // Same one-active-link architecture as the 4WD4M: Classic Bluetooth
    // SPP or Wi-Fi, one method at a time. No BLE on this car.
    transport: ["classic-bt", "wifi"],
    remoteWith: "ESP REMOTE two-joystick",
    controls: ["drive-2wd1m"],
    requiresConnection: true,
    blurb: "One drive motor plus a steering servo. Speed is signed SPD (fwd +ve).",
  },
  {
    id: "self-balancing",
    name: "Self-Balancing",
    token: "AUTO",
    deviceIndex: 6,
    car: "Self-Balancing",
    wheel: "2 × BO motors",
    steering: "Self-balance (PID)",
    sensors: ["MPU6050 IMU"],
    transport: ["ble", "wifi", "classic-bt"],
    remoteWith: "ESP REMOTE (PID tuning)",
    controls: ["pid-auto"],
    requiresConnection: true,
    blurb: "Balances itself in AUTO mode. The app/remote tune Kp/Ki/Kd OUT/OFF live.",
  },
  {
    id: "obstacle-us",
    name: "Obstacle Avoidance — Ultrasonic",
    token: "OBS_US",
    deviceIndex: 3,
    car: "Obstacle Avoider",
    wheel: "2/4 × BO motors",
    steering: "Skid-steer",
    sensors: ["HC-SR04 / ultrasonic"],
    transport: ["ble", "wifi", "classic-bt"],
    remoteWith: "ESP REMOTE",
    controls: ["start-stop"],
    requiresConnection: true,
    blurb: "Runs autonomous obstacle avoidance using an ultrasonic sensor.",
    isPlanned: true,
  },
  {
    id: "obstacle-ir",
    name: "Obstacle Avoidance — IR",
    token: "OBS_IR",
    deviceIndex: 4,
    car: "Obstacle Avoider",
    wheel: "2/4 × BO motors",
    steering: "Skid-steer",
    sensors: ["IR / photodiode pair"],
    transport: ["ble", "wifi", "classic-bt"],
    remoteWith: "ESP REMOTE",
    controls: ["start-stop"],
    requiresConnection: true,
    blurb: "Autonomous obstacle avoidance driven by IR sensors.",
    isPlanned: true,
  },
  {
    id: "website-client",
    name: "Website Controlled — Client",
    token: "ESP_CLI",
    deviceIndex: 7,
    car: "Website Car",
    wheel: "2/4 × BO motors",
    steering: "Skid-steer",
    sensors: [],
    transport: ["wifi"],
    remoteWith: "Browser / app",
    controls: ["weblink"],
    requiresConnection: false,
    blurb: "The ESP32 is a WiFi client; the browser/app acts as the control server.",
    isPlanned: true,
  },
  {
    id: "website-server",
    name: "Website Controlled — Server",
    token: "ESP_SER",
    deviceIndex: 1,
    car: "Website Car",
    wheel: "2/4 × BO motors",
    steering: "Skid-steer",
    sensors: [],
    transport: ["wifi"],
    remoteWith: "Browser / app",
    controls: ["weblink"],
    requiresConnection: false,
    blurb: "The ESP32 hosts its own web page; open its IP to drive it.",
    isPlanned: true,
  },
  {
    id: "path-follow",
    name: "Path Following — IR",
    token: "PATH",
    deviceIndex: 2,
    car: "Line Follower",
    wheel: "2/4 × BO motors",
    steering: "Skid-steer",
    sensors: ["IR line sensors"],
    transport: ["ble", "wifi", "classic-bt"],
    remoteWith: "ESP REMOTE",
    controls: ["start-stop"],
    requiresConnection: true,
    blurb: "Follows an IR-detected line or path autonomously.",
    isPlanned: true,
  },
  {
    id: "rf-manual",
    name: "Manual — RF",
    token: "MAN",
    deviceIndex: 5,
    car: "RF Car",
    wheel: "2/4 × BO motors",
    steering: "Skid-steer",
    sensors: [],
    transport: ["rf"],
    remoteWith: "RF hand-held remote",
    controls: ["drive-tank"],
    requiresConnection: false,
    blurb: "Manual control over RF modules (not BT or WiFi) - drive with the RF handset.",
    // Planned FROM THE CAR'S SIDE: the RF handset does perform this, but the
    // car firmware has no RF receiver path, so the car cannot be put into
    // rf-manual over any app or website link.
    isPlanned: true,
  },
];

export const CAR_TYPE_MAP = ROBOCAR_MODES.reduce<Record<string, RoboCarMode>>((map, mode) => {
  map[mode.id] = mode;
  return map;
}, {});

/** Resolve a car-type id or mode token to its catalogue entry. */
export function resolveCarType(idOrToken: string): RoboCarMode | undefined {
  return (
    CAR_TYPE_MAP[idOrToken.toLowerCase()] ??
    ROBOCAR_MODES.find((m) => m.token.toLowerCase() === idOrToken.toLowerCase())
  );
}

/**
 * Canonical device mode order - mirrors the firmware's MODE_CMDS[] array, the
 * order the physical mode button cycles through on the device:
 *   4WD4M, ESP_SER, PATH, OBS_US, OBS_IR, MAN, AUTO, ESP_CLI, 2WD1M
 * The app's "Next mode" control steps through exactly this order, behaving
 * like the device's own mode button.
 */
export const DEVICE_MODE_ORDER: RoboCarMode[] = [...ROBOCAR_MODES].sort(
  (a, b) => a.deviceIndex - b.deviceIndex
);

/** Return the mode after `from` in the device's cycle order (wrapping). */
export function nextDeviceMode(from: RoboCarMode): RoboCarMode {
  const idx = DEVICE_MODE_ORDER.findIndex((m) => m.id === from.id);
  if (idx === -1) return DEVICE_MODE_ORDER[0]!;
  return DEVICE_MODE_ORDER[(idx + 1) % DEVICE_MODE_ORDER.length]!;
}
