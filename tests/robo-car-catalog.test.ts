// =====================================================================
// robo-car-catalog tests — the protocol contract, and the guard against
// the website and the app disagreeing about a mode's NAME.
//
// 2026-12-27 (R1.1): the website catalogue now matches the 7 active modes
// (owner ruling 2026-12-25: ESP_CLI / ESP_SER retired; kept as DB history
// only). Four of the seven modes are planned (no firmware yet).
// =====================================================================
import { describe, expect, it } from "vitest";
import {
  ROBOCAR_MODES,
  CAR_TYPE_MAP,
  resolveCarType,
  DEVICE_MODE_ORDER,
  nextDeviceMode,
} from "../lib/robo-car-catalog";

/** Mirrors public.robo_car_modes_flags for the 7 active modes. */
const DB_PLANNED = new Set(["gstr-cntrl", "obstacle-ir", "path-follow", "rf-manual"]);
/** The four modes with real firmware behind them. */
const DB_LIVE = new Set(["4wd4m", "2wd1m", "self-balancing", "obstacle-us"]);

describe("mode names are app-compatible", () => {
  it("uses the em dash the database and the app use, never a middle dot", () => {
    // U+2014, not U+00B7. This is the exact string the app renders.
    for (const m of ROBOCAR_MODES) {
      expect(m.name, `${m.id} must not use a middle dot`).not.toContain("\u00b7");
    }
  });

  it("matches the database names exactly", () => {
    // Verbatim from the live robo_car_modes table (7 active modes).
    const dbNames: Record<string, string> = {
      "4wd4m": "4WD4M",
      "2wd1m": "Bluetooth \u2014 2WD + Servo (1M)",
      "self-balancing": "Self-Balancing",
      "obstacle-us": "Obstacle Avoidance \u2014 Ultrasonic",
      "obstacle-ir": "Obstacle Avoidance \u2014 IR",
      "path-follow": "Path Following \u2014 IR",
      "gstr-cntrl": "Gesture Control \u2014 GSTR_CNTRL",
      "rf-manual": "Manual \u2014 RF",
    };
    for (const m of ROBOCAR_MODES) {
      expect(m.name, `${m.id} name must equal the database`).toBe(dbNames[m.id]);
    }
  });

  it("matches the database car labels exactly", () => {
    const dbCars: Record<string, string> = {
      "4wd4m": "4-Wheel Drive",
      "2wd1m": "2-Wheel Drive",
      "self-balancing": "Self-Balancing",
      "obstacle-us": "Obstacle Avoider",
      "obstacle-ir": "Obstacle Avoider",
      "path-follow": "Line Follower",
      "gstr-cntrl": "Gesture Car",
      "rf-manual": "RF Car",
    };
    for (const m of ROBOCAR_MODES) {
      expect(m.car, `${m.id} car label must equal the database`).toBe(dbCars[m.id]);
    }
  });
});

describe("planned modes match the database flag table", () => {
  it("marks exactly the four active modes the database marks planned", () => {
    const bundled = new Set(ROBOCAR_MODES.filter((m) => m.isPlanned).map((m) => m.id));
    expect([...bundled].sort()).toEqual([...DB_PLANNED].sort());
  });

  it("leaves the three firmware-backed modes drivable", () => {
    for (const m of ROBOCAR_MODES) {
      if (DB_LIVE.has(m.id)) expect(m.isPlanned, `${m.id} is live`).toBeFalsy();
    }
  });

  it("covers all eight modes between planned and live", () => {
    expect(ROBOCAR_MODES).toHaveLength(8);
    expect(DB_PLANNED.size + DB_LIVE.size).toBe(8);
  });

  it("does not list the retired website modes", () => {
    for (const m of ROBOCAR_MODES) {
      expect(m.token, `${m.id} is retired`).not.toBe("ESP_CLI");
      expect(m.token, `${m.id} is retired`).not.toBe("ESP_SER");
    }
  });

  it("still gives a planned mode a real blurb and controls", () => {
    // "Planned" means no firmware yet, not "no design". Dropping the copy
    // would leave the mode unexplained in the catalogue.
    for (const m of ROBOCAR_MODES) {
      expect(m.blurb.length, `${m.id} blurb`).toBeGreaterThan(10);
      expect(m.controls.length, `${m.id} controls`).toBeGreaterThan(0);
    }
  });
});

describe("protocol tokens are unchanged", () => {
  it("keeps the wire token for every mode", () => {
    // These are what the firmware matches on. Renaming a display name must
    // never touch these. The eight tokens are MODE_CMDS[] minus the retired
    // ESP_SER / ESP_CLI plus GSTR_CNTRL: 4WD4M, PATH, OBS_US, OBS_IR, MAN, AUTO,
    // 2WD1M, GSTR_CNTRL.
    const tokens: Record<string, string> = {
      "4wd4m": "4WD4M",
      "path-follow": "PATH",
      "obstacle-us": "OBS_US",
      "obstacle-ir": "OBS_IR",
      "gstr-cntrl": "GSTR_CNTRL",
      "rf-manual": "MAN",
      "self-balancing": "AUTO",
      "2wd1m": "2WD1M",
    };
    for (const m of ROBOCAR_MODES) {
      expect(m.token, `${m.id} token`).toBe(tokens[m.id]);
    }
  });

  it("has a unique token per mode", () => {
    const t = ROBOCAR_MODES.map((m) => m.token);
    expect(new Set(t).size).toBe(8);
  });

  it("has unique device indices across the eight modes", () => {
    const idx = ROBOCAR_MODES.map((m) => m.deviceIndex);
    expect(new Set(idx).size).toBe(8);
  });

  it("steps the cycle in the 8-mode catalogue order (GSTR_CNTRL appended)", () => {
    // The physical mode button cycles this order, so "Next mode" must match
    // it or the app and the car disagree about which mode comes next.
    expect(DEVICE_MODE_ORDER.map((m) => m.token)).toEqual([
      "4WD4M",
      "PATH",
      "OBS_US",
      "OBS_IR",
      "MAN",
      "AUTO",
      "2WD1M",
      "GSTR_CNTRL",
    ]);
  });

  it("wraps from the last mode back to the first", () => {
    const last = DEVICE_MODE_ORDER[DEVICE_MODE_ORDER.length - 1]!;
    expect(nextDeviceMode(last).id).toBe(DEVICE_MODE_ORDER[0]!.id);
  });
});

describe("resolveCarType", () => {
  it("resolves by id and by token, case-insensitively", () => {
    expect(resolveCarType("4wd4m")?.id).toBe("4wd4m");
    expect(resolveCarType("4WD4M")?.id).toBe("4wd4m");
    expect(resolveCarType("obs_us")?.id).toBe("obstacle-us");
  });

  it("returns undefined for an unknown mode rather than guessing", () => {
    expect(resolveCarType("self-driving")).toBeUndefined();
  });

  it("indexes every mode by id in CAR_TYPE_MAP", () => {
    for (const m of ROBOCAR_MODES) {
      expect(CAR_TYPE_MAP[m.id]?.token, m.id).toBe(m.token);
    }
  });

  it("resolves MAN to the RF mode, not to the self-balancing car", () => {
    // MAN and AUTO are different modes: MAN is rf-manual, AUTO is
    // self-balancing. Pinned because the two car types both present a
    // "manual" idea and a re-sort would reroute one to the other.
    expect(resolveCarType("MAN")?.id).toBe("rf-manual");
    expect(resolveCarType("AUTO")?.id).toBe("self-balancing");
  });
});

describe("database transports for the live cars", () => {
  // Pins the bundled transport to the live robo_car_modes row after the
  // 2026-12-14 sync (migration 20261214000000_2wd1m_transport_sync.sql).
  // Both live cars speak Classic Bluetooth SPP or Wi-Fi, one at a time.
  // Neither car has a BLE path, so "ble" must never return here.
  it("lists classic-bt + wifi for 4wd4m and 2wd1m, never ble", () => {
    expect(CAR_TYPE_MAP["4wd4m"]?.transport).toEqual(["classic-bt", "wifi"]);
    expect(CAR_TYPE_MAP["2wd1m"]?.transport).toEqual(["classic-bt", "wifi"]);
    expect(CAR_TYPE_MAP["2wd1m"]?.transport).not.toContain("ble");
  });
});
