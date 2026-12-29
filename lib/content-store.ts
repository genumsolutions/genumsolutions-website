import { localProducts } from "./catalog-data";
// Import the sharp-free budget module, not ./image-budget: every route and page
// reads content-store, and a top-level `sharp` import there pulled the native
// encoder (and both platform binaries) into all 88 server outputs (~21 MB each).
import { clampGallery } from "./image-limits";
import type { Product } from "./catalog";
import { ROBOCAR_MODES as localRoBoModes, type RoboCarMode } from "./robo-car-catalog";
import { createServiceClient, supabaseConfigured } from "./supabase/server";
// U-48 ISR flip: this store's reads are CACHE-FRIENDLY — every admin write
// path that mutates site_content calls revalidateHomeContent() (lib/revalidate.ts),
// so public pages see edits immediately without per-request DB hits.
// (unstable_noStore() removed — it made every public render fetch fresh.)

export type { Product } from "./catalog";

export type SiteContent = {
  homeTitle: string;
  homeBody: string;
  products: Partial<Product>[];
};

const defaultContent: SiteContent = {
  homeTitle: "Technology you can touch, test, and trust.",
  homeBody:
    "Robotics kits, project solutions, fabrication, open tools, and training for curious builders, schools, and teams.",
  products: [],
};

type ProductRow = {
  id: string;
  name: string;
  category: string;
  project_category: string | null;
  price: number;
  price_label: string | null;
  sku: string | null;
  product_type: string | null;
  inventory_type: string | null;
  active: boolean | null;
  status: string | null;
  project_overview: string | null;
  objectives: unknown;
  materials_required: unknown;
  learning_outcomes: unknown;
  build_steps: unknown;
  control_methods: unknown;
  prerequisites: unknown;
  deliverables: unknown;
  estimated_duration: string | null;
  source_folder: string | null;
  documentation_url: string | null;
  video_url: string | null;
  maintenance_notes: string | null;
  note: string | null;
  description: string | null;
  specs: unknown;
  audience: string | null;
  difficulty: string | null;
  warranty: string | null;
  stock: number | null;
  delivery: string | null;
  color: string | null;
  badge: string | null;
  supplier: string | null;
  image_url: string | null;
  gallery: string[] | null;
  import_meta: Record<string, unknown> | null;
  print_category?: string | null;
  material?: string | null;
  dimensions?: string | null;
  weight_grams?: number | null;
  customization?: unknown;
  featured_print?: boolean | null;
};

function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    project_category: row.project_category || undefined,
    price: row.price ?? 0,
    priceLabel:
      row.price_label || (row.price ? `NPR ${row.price.toLocaleString("en-IN")}` : "Request quote"),
    sku: row.sku || "",
    productType: (row.product_type as Product["productType"]) || "Retail kit",
    inventoryType: (row.inventory_type as Product["inventoryType"]) || "Catalog",
    active: row.active !== false,
    status: (row.status as Product["status"]) || "active",
    projectOverview: row.project_overview || "",
    objectives: Array.isArray(row.objectives) ? (row.objectives as string[]) : [],
    materialsRequired: Array.isArray(row.materials_required)
      ? (row.materials_required as string[])
      : [],
    learningOutcomes: Array.isArray(row.learning_outcomes)
      ? (row.learning_outcomes as string[])
      : [],
    buildSteps: Array.isArray(row.build_steps) ? (row.build_steps as string[]) : [],
    controlMethods: Array.isArray(row.control_methods) ? (row.control_methods as string[]) : [],
    prerequisites: Array.isArray(row.prerequisites) ? (row.prerequisites as string[]) : [],
    deliverables: Array.isArray(row.deliverables) ? (row.deliverables as string[]) : [],
    estimatedDuration: row.estimated_duration || "",
    sourceFolder: row.source_folder || "",
    documentationUrl: row.documentation_url || "",
    videoUrl: row.video_url || "",
    maintenanceNotes: row.maintenance_notes || "",
    note: row.note || "",
    description: row.description || "",
    specs: Array.isArray(row.specs) ? (row.specs as string[]) : [],
    printCategory: row.print_category || "",
    material: row.material || "",
    dimensions: row.dimensions || "",
    weightGrams: row.weight_grams ?? 0,
    customization: Array.isArray(row.customization) ? (row.customization as string[]) : [],
    featuredPrint: row.featured_print === true,
    audience: row.audience || "",
    difficulty: (row.difficulty as Product["difficulty"]) || "Beginner",
    warranty: row.warranty || "",
    stock: row.stock ?? 0,
    delivery: row.delivery || "",
    color: row.color || "from-[#dce8ff] to-[#7e9ff2]",
    ...(row.badge ? { badge: row.badge } : {}),
    ...(row.supplier ? { supplier: row.supplier } : {}),
    ...(row.image_url ? { image: row.image_url } : {}),
    ...(Array.isArray(row.gallery) ? { gallery: row.gallery.filter(Boolean) } : {}),
    ...(row.import_meta && typeof row.import_meta === "object"
      ? { importMeta: row.import_meta as Product["importMeta"] }
      : {}),
  };
}

export function productToRow(product: Product) {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    project_category: product.project_category ?? null,
    price: Math.max(0, Math.round(Number(product.price) || 0)),
    price_label: product.priceLabel,
    sku: product.sku,
    product_type: product.productType,
    inventory_type: product.inventoryType || "Catalog",
    active: product.active !== false,
    status: product.status || "active",
    project_overview: product.projectOverview || "",
    objectives: product.objectives || [],
    materials_required: product.materialsRequired || [],
    learning_outcomes: product.learningOutcomes || [],
    build_steps: product.buildSteps || [],
    control_methods: product.controlMethods || [],
    prerequisites: product.prerequisites || [],
    deliverables: product.deliverables || [],
    estimated_duration: product.estimatedDuration || "",
    source_folder: product.sourceFolder || "",
    documentation_url: product.documentationUrl || "",
    video_url: product.videoUrl || "",
    maintenance_notes: product.maintenanceNotes || "",
    note: product.note,
    description: product.description,
    specs: product.specs,
    print_category: product.printCategory || "",
    material: product.material || "",
    dimensions: product.dimensions || "",
    weight_grams: Math.max(0, Math.round(Number(product.weightGrams) || 0)),
    customization: Array.isArray(product.customization) ? product.customization : [],
    featured_print: product.featuredPrint === true,
    audience: product.audience,
    difficulty: product.difficulty,
    warranty: product.warranty,
    stock: Math.max(0, Math.round(Number(product.stock) || 0)),
    delivery: product.delivery,
    color: product.color,
    badge: product.badge || null,
    supplier: product.supplier || null,
    image_url: product.image || null,
    // Budget guard at the single write choke point: a product never stores
    // more than IMAGE_BUDGET.maxImagesPerItem pictures, whatever the editor
    // posted (see lib/image-budget.ts / docs/STORAGE_BUDGET.md).
    gallery: clampGallery(product.gallery || []),
    import_meta: product.importMeta || {},
    updated_at: new Date().toISOString(),
  };
}

// Reads the authoritative catalog. Falls back to the bundled catalog when Supabase
// is not configured or unreachable so the site never renders empty.
export async function getManagedProducts(): Promise<Product[]> {
  if (!supabaseConfigured()) return localProducts;
  try {
    const db = createServiceClient();
    const { data, error } = await db
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw error;
    if (!data || data.length === 0) return localProducts;
    const localImageMap = new Map(localProducts.map((p) => [p.id, p.image]));
    return data.map((row) => {
      const product = rowToProduct(row);
      if (!product.image) {
        const localImg = localImageMap.get(row.id);
        if (localImg) product.image = localImg;
      }
      return product;
    });
  } catch (error) {
    console.error("Supabase product read failed; using local catalog.", error);
    return localProducts;
  }
}

export async function saveProduct(product: Product) {
  await createServiceClient().from("products").upsert(productToRow(product));
}

export async function deleteProduct(id: string) {
  await createServiceClient().from("products").delete().eq("id", id);
}

export async function getSiteContent(): Promise<SiteContent> {
  if (!supabaseConfigured()) return defaultContent;
  try {
    const { data, error } = await createServiceClient()
      .from("site_content")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return defaultContent;
    return { homeTitle: data.home_title, homeBody: data.home_body, products: [] };
  } catch {
    return defaultContent;
  }
}

export async function saveSiteContent(values: Pick<SiteContent, "homeTitle" | "homeBody">) {
  await createServiceClient()
    .from("site_content")
    .update({
      home_title: values.homeTitle,
      home_body: values.homeBody,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
}

export type { RoboCarMode };

export const roboModes: RoboCarMode[] = localRoBoModes;

// Admin/DB shape: the same fields as RoboCarMode, but `id` is a free string
// (the retired website-client / website-server rows are still in the table as
// history) and `isPlanned` comes from robo_car_modes_flags.
export type ManagedRoboCarMode = {
  id: string;
  name: string;
  token: string;
  deviceIndex: number;
  car: string;
  wheel: string;
  steering: string;
  sensors: string[];
  transport: string[];
  remoteWith: string;
  controls: string[];
  requiresConnection: boolean;
  blurb: string;
  sortOrder: number;
  isPlanned: boolean;
};

/** sensors / transport / controls are TEXT columns holding JSON arrays. */
function parseModeList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mapManagedMode(row: Record<string, unknown>): ManagedRoboCarMode {
  const id = String(row.id ?? "");
  const rawFlag = row.robo_car_modes_flags;
  const flag = (Array.isArray(rawFlag) ? rawFlag[0] : rawFlag) as
    Record<string, unknown> | null | undefined;
  const fallbackPlanned = localRoBoModes.find((m) => m.id === id)?.isPlanned === true;
  return {
    id,
    name: String(row.name ?? ""),
    token: String(row.token ?? ""),
    deviceIndex: Number(row.device_index ?? 0),
    car: String(row.car ?? ""),
    wheel: String(row.wheel ?? ""),
    steering: String(row.steering ?? ""),
    sensors: parseModeList(row.sensors),
    transport: parseModeList(row.transport),
    remoteWith: String(row.remote_with ?? ""),
    controls: parseModeList(row.controls),
    requiresConnection: row.requires_connection !== false,
    blurb: String(row.blurb ?? ""),
    sortOrder: Number(row.sort_order ?? 1000),
    // No flag row: fall back to the bundled catalogue's planned state so the
    // admin list agrees with the app (which does the same overlay).
    isPlanned: flag ? flag.is_planned === true : fallbackPlanned,
  };
}

export async function getManagedRoBoModes(): Promise<ManagedRoboCarMode[]> {
  const fallback = localRoBoModes.map((m) => ({
    ...m,
    id: m.id as string,
    transport: m.transport as string[],
    controls: m.controls as string[],
    sortOrder: m.sortOrder ?? 1000,
    isPlanned: m.isPlanned === true,
  }));
  if (!supabaseConfigured()) return fallback;
  try {
    const db = createServiceClient();
    // LEFT JOIN the planned flags so a mode that exists in the catalogue but
    // has no firmware still travels WITH its isPlanned flag.
    const { data, error } = await db
      .from("robo_car_modes")
      .select("*, robo_car_modes_flags(is_planned, firmware_repo, note)")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw error;
    if (!data || data.length === 0) return fallback;
    return (data as Record<string, unknown>[]).map(mapManagedMode);
  } catch (error) {
    console.error("Supabase robo mode read failed; using local catalog.", error);
    return fallback;
  }
}

export async function saveRoBoMode(mode: ManagedRoboCarMode) {
  const db = createServiceClient();
  const { error } = await db.from("robo_car_modes").upsert({
    id: mode.id,
    name: mode.name,
    token: mode.token,
    device_index: mode.deviceIndex,
    car: mode.car,
    wheel: mode.wheel,
    steering: mode.steering,
    sensors: JSON.stringify(mode.sensors ?? []),
    transport: JSON.stringify(mode.transport ?? []),
    remote_with: mode.remoteWith,
    controls: JSON.stringify(mode.controls ?? []),
    requires_connection: mode.requiresConnection,
    blurb: mode.blurb,
    sort_order: mode.sortOrder ?? 1000,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
  const { error: flagError } = await db.from("robo_car_modes_flags").upsert({
    mode_id: mode.id,
    is_planned: mode.isPlanned === true,
    updated_at: new Date().toISOString(),
  });
  if (flagError) throw flagError;
}

export async function deleteRoBoMode(id: string) {
  const { error } = await createServiceClient().from("robo_car_modes").delete().eq("id", id);
  if (error) throw error;
}
