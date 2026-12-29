import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(__dirname, "../components/admin/AdminUsers.tsx"), "utf8");

describe("AdminUsers layered per-user hierarchy (Phase 6D)", () => {
  it("Layer 2: opens one user at a time in a dedicated details view", () => {
    expect(source).toContain("setOpenUser(user)");
    expect(source).toContain("Open user →");
    expect(source).toContain('aria-label="User details"');
    expect(source).toContain("← Back to users");
    expect(source).toContain("openUser.id");
    expect(source).toContain("openUser.email");
  });

  it("renders UserProjectProfiles inside the open user layer", () => {
    expect(source).toContain("<UserProjectProfiles");
    expect(source).toContain("userId={openUser.id}");
    expect(source).toContain("email={openUser.email}");
  });

  it("shows loading and empty states for a user with no projects", () => {
    expect(source).toContain("Loading projects…");
    expect(source).toContain("No projects or robot profiles for this user yet.");
  });

  it("renders project names and robot profile names instead of raw IDs", () => {
    expect(source).toContain('profile.car_name || "Untitled project"');
    expect(source).toContain('robot.robot_name || "Untitled robot profile"');
  });

  it("summarizes saved settings and last-updated date", () => {
    expect(source).toContain("saved settings · updated");
    expect(source).toContain("Object.keys(profile.settings || {}).length");
    expect(source).toContain("Object.keys(robot.settings || {}).length");
  });

  it("Layer 3: opens one project into a structured settings sub-page", () => {
    expect(source).toContain('setSelected({ kind: "car", row: profile })');
    expect(source).toContain('setSelected({ kind: "robot", row: robot })');
    expect(source).toContain("← Back to projects");
    expect(source).toContain('Delete this {isCar ? "project" : "robot profile"}');
    expect(source).toContain("entries.map(([key, value])");
  });

  it("uses no nested dropdowns or raw JSON editors", () => {
    expect(source).not.toContain("<details");
    expect(source).not.toContain("Technical details");
    expect(source).not.toContain("<textarea");
    expect(source).not.toContain("Connection ID: {profile.profile_key}");
  });

  it("deduplicates car and robot profiles before rendering", () => {
    expect(source).toContain("uniqueById");
    expect(source).toContain("loadCarProfiles");
    expect(source).toContain("loadRobotProfiles");
  });
});
