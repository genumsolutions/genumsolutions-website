// =====================================================================
// project-registry tests — one canonical project list, no duplicates,
// and built entries match the shop package material list exactly.
// =====================================================================
import { describe, expect, it } from "vitest";
import {
  PROJECT_REGISTRY,
  builtProjects,
  comingSoonProjects,
  getProjectsByCategory,
  normalizeProjectCategory,
} from "../lib/project-registry";
import { PROJECT_CATEGORY_IDS } from "../lib/project-categories-store";
import { catalogPackages } from "../lib/catalog-extras-data";

describe("PROJECT_REGISTRY", () => {
  it("has unique ids and names", () => {
    expect(new Set(PROJECT_REGISTRY.map((p) => p.id)).size).toBe(PROJECT_REGISTRY.length);
    expect(new Set(PROJECT_REGISTRY.map((p) => p.name)).size).toBe(PROJECT_REGISTRY.length);
  });

  it("places every project in one of the 7 canonical categories", () => {
    for (const p of PROJECT_REGISTRY) {
      expect(PROJECT_CATEGORY_IDS as readonly string[], p.id).toContain(p.category);
    }
  });

  it("gives every canonical category at least one project entry", () => {
    for (const slug of PROJECT_CATEGORY_IDS) {
      expect(getProjectsByCategory(slug).length, slug).toBeGreaterThan(0);
    }
  });

  it("gives every project a non-empty material list", () => {
    for (const p of PROJECT_REGISTRY) {
      expect(p.materials.length, `${p.id} materials`).toBeGreaterThan(0);
      for (const line of p.materials) expect(line.trim().length).toBeGreaterThan(0);
    }
  });

  it("built entries with a productId match the shop package materials exactly", () => {
    const byId = new Map(catalogPackages.map((p) => [p.id, p]));
    for (const p of builtProjects()) {
      if (!p.productId) continue;
      const pkg = byId.get(p.productId);
      expect(pkg, `${p.id} package ${p.productId} exists`).toBeTruthy();
      expect(p.materials, `${p.id} materials match ${p.productId}`).toEqual(
        pkg!.materialsRequired ?? []
      );
    }
  });

  it("never gives a coming-soon stub a shop productId", () => {
    for (const p of comingSoonProjects()) {
      expect(p.productId, `${p.id} is a stub`).toBeUndefined();
    }
  });

  it("covers every planned robo-car mode as a coming-soon stub", () => {
    const planned = ["obstacle-us", "obstacle-ir", "path-follow", "rf-manual"];
    for (const mode of planned) {
      const hit = comingSoonProjects().some(
        (p) => p.category === "robocar" && p.modes.includes(mode)
      );
      expect(hit, `planned mode ${mode} has a stub`).toBe(true);
    }
  });

  it("does not list the retired website modes", () => {
    for (const p of PROJECT_REGISTRY) {
      expect(p.modes).not.toContain("website-client");
      expect(p.modes).not.toContain("website-server");
    }
  });
});

describe("normalizeProjectCategory", () => {
  it("maps slugs, names and legacy duplicates to the canonical slug", () => {
    expect(normalizeProjectCategory("Robo Car")).toBe("robocar");
    expect(normalizeProjectCategory("robocar")).toBe("robocar");
    expect(normalizeProjectCategory("Smart Dustbin")).toBe("smart-dustbin");
    expect(normalizeProjectCategory("Home Automation")).toBe("home-automation");
    expect(normalizeProjectCategory("smart-home")).toBe("home-automation");
    expect(normalizeProjectCategory("Aerial Drones")).toBe("drones");
    expect(normalizeProjectCategory("unknown")).toBeNull();
  });
});
