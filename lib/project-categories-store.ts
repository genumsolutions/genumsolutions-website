// =====================================================================
// project-categories-store.ts — project_categories from Supabase,
// bundled fallback when the DB is unreachable.
//
// U-36 (2026-09-25): the app already reads this table DB-first with a
// bundled fallback (mobile/src/services/projectCategoryService.ts).
// The website now mirrors that pattern so both repos agree on the
// canonical category list: Robo Car · Remote Controller · Smart Dustbin
// · Smart Home · Smart Farm · Smart City · Aerial Drones.
//
// 2026-12-27 (R1.2): deck_type is read and mapped; duplicate / legacy DB
// rows (smart-home, drone, iot, robotic-arm) are filtered out so the
// catalogue always shows the 7 canonical categories once.
// =====================================================================
import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
  getProjectCategory,
  categoryBullets,
  CAPABILITY_NOTES,
} from "./project-catalog";
import { createServiceClient, supabaseConfigured } from "./supabase/server";

export type { ProjectCategory } from "./project-catalog";
export { getProjectCategory, categoryBullets, CAPABILITY_NOTES };

/** The 7 canonical project categories the owner decided on. */
export const PROJECT_CATEGORY_IDS = [
  "robocar",
  "remote-controller",
  "smart-dustbin",
  "home-automation",
  "smart-farm",
  "smart-city",
  "drones",
] as const;

export type ProjectCategoryRow = {
  id: string;
  name: string;
  icon: string;
  car_type: string | null;
  hardware: unknown;
  capabilities: string[];
  capability_labels: Record<string, string>;
  capability_notes: Record<string, string>;
  car_mode_ids: string[];
  deck_type: string;
  sort_order: number;
};

/** Map a stored row id (slug, display name or legacy duplicate) to a canonical slug. */
export function canonicalCategoryId(raw: string | null | undefined): string | null {
  const key = String(raw ?? "")
    .trim()
    .toLowerCase();
  if ((PROJECT_CATEGORY_IDS as readonly string[]).includes(key)) return key;
  const aliases: Record<string, string> = {
    "robo car": "robocar",
    "robot cars": "robocar",
    "home automation": "home-automation",
    "smart home": "home-automation",
    "smart-home": "home-automation",
    "smart farm": "smart-farm",
    "smart city": "smart-city",
    "aerial drones": "drones",
    "drones & aerial": "drones",
    drone: "drones",
    "smart dustbin": "smart-dustbin",
    "remote controller": "remote-controller",
  };
  return aliases[key] ?? null;
}

/** Returns every project category, DB-first with a bundled fallback. */
export async function getProjectCategories(): Promise<ProjectCategoryRow[]> {
  const fallback = toRows(PROJECT_CATEGORIES);
  if (!supabaseConfigured()) return fallback;
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("project_categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw error;
    if (data && data.length > 0) {
      const fallbackById = new Map(fallback.map((r) => [r.id, r]));
      const seen = new Set<string>();
      const rows: ProjectCategoryRow[] = [];
      for (const row of data as Partial<ProjectCategoryRow>[]) {
        const id = canonicalCategoryId(row.id ?? null);
        if (!id || seen.has(id)) continue;
        seen.add(id);
        const base = fallbackById.get(id);
        const deck = String(row.deck_type ?? "").trim();
        rows.push({
          id,
          name: row.name?.trim() || base?.name || id,
          icon: row.icon ?? base?.icon ?? "",
          car_type: row.car_type ?? base?.car_type ?? null,
          hardware: row.hardware ?? base?.hardware ?? [],
          capabilities: Array.isArray(row.capabilities)
            ? row.capabilities
            : (base?.capabilities ?? []),
          capability_labels: row.capability_labels ?? base?.capability_labels ?? {},
          capability_notes: row.capability_notes ?? base?.capability_notes ?? {},
          car_mode_ids: Array.isArray(row.car_mode_ids)
            ? row.car_mode_ids
            : (base?.car_mode_ids ?? []),
          deck_type: deck || base?.deck_type || "drive",
          sort_order: base?.sort_order ?? row.sort_order ?? 0,
        });
      }
      if (rows.length > 0) {
        return rows.sort((a, b) => a.sort_order - b.sort_order);
      }
    }
  } catch {
    // Fall through to bundled fallback.
  }
  return fallback;
}

/** Return a single category by slug, DB-first with fallback. */
export async function getProjectCategoryBySlug(
  slug: string
): Promise<ProjectCategoryRow | undefined> {
  const id = canonicalCategoryId(slug);
  if (!id) return undefined;
  const all = await getProjectCategories();
  return all.find((c) => c.id === id);
}

/**
 * The DB-first category list shaped as ProjectCategory for the Control Panel
 * and overview cards. DB row values win; static copy fills the text fields.
 */
export async function getProjectCatalog(): Promise<ProjectCategory[]> {
  const rows = await getProjectCategories();
  const byId = new Map(rows.map((r) => [r.id, r]));
  return PROJECT_CATEGORIES.map((c) => {
    const row = byId.get(c.slug);
    if (!row) return c;
    return {
      ...c,
      name: row.name || c.name,
      capabilities: (row.capabilities && row.capabilities.length > 0
        ? row.capabilities
        : c.capabilities) as ProjectCategory["capabilities"],
      carType: row.car_type ?? c.carType,
      deckType: (row.deck_type as ProjectCategory["deckType"]) ?? c.deckType,
    };
  });
}

/** Which of the canonical category ids are currently empty of products. */
export type CategoryDemand = { id: string; name: string; comingSoon: boolean };

function toRows(cats: ProjectCategory[]): ProjectCategoryRow[] {
  return cats.map((c, index) => ({
    id: c.slug,
    name: c.name,
    icon: "",
    car_type: c.carType ?? null,
    hardware: c.hardware,
    capabilities: c.capabilities,
    capability_labels: {},
    capability_notes: {},
    car_mode_ids: [],
    deck_type: c.deckType ?? "drive",
    sort_order: index,
  }));
}
