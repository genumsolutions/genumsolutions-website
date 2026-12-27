// =====================================================================
// project-types.ts — every build family the workshop has, built or planned.
//
// R1.3 (2026-12-27): aligned to the current workspace. Built families come
// from lib/project-registry.ts (the single project list); planned families
// are coming-soon stubs. Source folders that are not in the workspace
// (Genum_SELF_BALANCE_CAR -> Genum_BALANCE_BOT, Genum_WIRELESS_CAR retired,
// Genum_SMART_DUSTBIN not present) are not listed as current sources.
// =====================================================================

import { PROJECT_REGISTRY } from "./project-registry";

export type ProjectType = {
  id: string;
  /** What the build is called on the projects page. */
  name: string;
  /** Folder in the repo root the firmware/project came from ("" when planned). */
  sourceFolder: string;
  /** Catalog row that sells this build (null when there is no package). */
  productId: string | null;
  summary: string;
  /** `robo_car_modes` ids this family covers. */
  modes: string[];
  category: string;
  status: "built" | "coming-soon";
};

export const PROJECT_TYPES: ProjectType[] = PROJECT_REGISTRY.map((p) => ({
  id: p.id,
  name: p.name,
  sourceFolder: p.sourceFolder,
  productId: p.productId ?? null,
  summary: p.summary,
  modes: p.modes,
  category: p.category,
  status: p.status,
}));

/** Product ids a project type sells, for counting against the catalog. */
export function projectTypeProductIds(type: ProjectType): string[] {
  return type.productId ? [type.productId] : [];
}
