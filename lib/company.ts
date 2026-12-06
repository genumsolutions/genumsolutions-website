// =====================================================================
// Company & app info - GENUM SOLUTIONS
//
// `company` is the bundled DEFAULT / fallback identity (and the seed
// source for the `company_info` table). The DB-first read lives in
// lib/company-store.ts (getCompany) - surfaces that show business contact
// details should read through it so edits made in the DB show everywhere.
// =====================================================================

export type Company = {
  name: string;
  shortName: string;
  url: string;
  address: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  pan: string;
  vatLabel: string;
  description: string;
  // C5 (2026-09-23): admin-editable socials + WhatsApp. Empty = surface not
  // used (the UI hides the entry). whatsappNumber is digits-only WITH country
  // code (no '+'), e.g. '9779861842552' — see lib/socials.ts.
  whatsappNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
};

export const company: Company = {
  name: "GENUM SOLUTIONS PVT. LTD.",
  shortName: "GENUM SOLUTIONS",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  address: "Shringhkhala Galli-32, Kathmandu, Nepal",
  city: "Kathmandu",
  country: "NP",
  email: "genumsolutions@gmail.com",
  phone: "+977 9861842552",
  pan: "623676190",
  vatLabel: "PAN registered",
  description:
    "Robotics, electronics, 3D printing, AI, IoT, digital products, and practical technology training from Kathmandu, Nepal.",
  // C5: PLACEHOLDERS until the owner fills real values in admin Settings.
  whatsappNumber: "9779861842552", // default = the business phone, digits-only
  facebookUrl: "",
  instagramUrl: "",
  tiktokUrl: "",
  linkedinUrl: "",
  youtubeUrl: "",
};

// ---------------------------------------------------------------------------
// App info - the public /app download is pinned to the exact build in
// `androidApp` (5.0.1, build 101). The live Supabase release.json manifest now
// advertises the same 5.0.1 build, and it is still NOT read at render time:
// an exact APK pinned here, and sync-app-fallback.mjs refuses to overwrite it.
// ---------------------------------------------------------------------------

export type AppInfo = {
  version: string;
  versionCode: number;
  sizeLabel: string;
  arch: string;
  apkUrl: string;
  latestApkUrl: string;
  releaseUrl: string;
  appsPagePath: string;
  /** What changed in the latest publish ("OTA · …" for short updates). */
  notes?: string;
  /** ISO timestamp when this pinned build was published to the bucket. */
  updatedAt?: string;
  /** Minimum Android release the APK installs on (sdkVersion 24 = Android 7.0). */
  minAndroid?: string;
  /** Android application id, shown so a download can be matched to the install. */
  packageId?: string;
};

/**
 * The public download is deliberately pinned to the last repo release the
 * owner wants offered (5.0.1, build 101). The live release.json manifest
 * is still not consulted here; do not let it overwrite this page. If the pin ever
 * moved, update PINNED_VERSION in scripts/sync-app-fallback.mjs too.
 */
export const PINNED_APP_VERSION = "5.0.1";

export const androidApp: AppInfo = {
  version: PINNED_APP_VERSION,
  versionCode: 101,
  sizeLabel: "41.9 MB",
  arch: "Android · 64-bit",
  apkUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/genum-solutions-5.0.1.apk",
  latestApkUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/genum-solutions-5.0.1.apk",
  releaseUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/release.json",
  appsPagePath: "/app",
  minAndroid: "7.0+",
  packageId: "com.genumsolutions.app",
  notes: "v5.0.1 — native UI, native auth, shared Supabase data, in-app updates.",
  updatedAt: "2026-11-30T14:37:36.511Z",
};

/**
 * Derive the human-readable size label from a manifest. Order of preference:
 * 1. size_bytes (exact, authoritative) -> formatted in DECIMAL MB ("37.8 MB")
 * 2. sizeLabel (uploader string, already decimal)
 * 3. size_mb (formatted to one decimal)
 * 4. size (legacy plain string)
 *
 * Decimal MB (39 MB = 39,000,000 bytes) matches what download managers, web
 * browsers, Google Play and Android file explorers report, so the label shown
 * on the site equals the size of the file after download. Zeros/empty strings
 * are treated as "not present" — the manifest is written by the uploader from
 * real bytes, so a real manifest always has a real size.
 */
export function sizeLabelFromManifest(manifest: Record<string, unknown>): string | undefined {
  if (
    typeof manifest.size_bytes === "number" &&
    Number.isFinite(manifest.size_bytes) &&
    manifest.size_bytes > 0
  ) {
    return `${(manifest.size_bytes / 1_000_000).toFixed(1)} MB`;
  }
  if (typeof manifest.sizeLabel === "string" && manifest.sizeLabel !== "0") {
    return manifest.sizeLabel;
  }
  if (typeof manifest.size_mb === "number" && manifest.size_mb > 0) {
    return `${Number(manifest.size_mb).toFixed(1)} MB`;
  }
  if (typeof manifest.size === "string" && manifest.size && manifest.size !== "0") {
    return manifest.size;
  }
  return undefined;
}

/**
 * Map a release.json manifest onto AppInfo fields. Only fields actually present
 * in the manifest are set, so nothing is wiped to empty/zero.
 */
export function appInfoFromManifest(manifest: Record<string, unknown>): Partial<AppInfo> {
  const info: Partial<AppInfo> = {};
  if (typeof manifest.version === "string" && manifest.version) info.version = manifest.version;
  if (typeof manifest.version_code === "number" && Number.isFinite(manifest.version_code)) {
    info.versionCode = manifest.version_code;
  }
  const sizeLabel = sizeLabelFromManifest(manifest);
  if (sizeLabel) info.sizeLabel = sizeLabel;
  if (typeof manifest.apkUrl === "string" && manifest.apkUrl) info.apkUrl = manifest.apkUrl;
  if (typeof manifest.latestApkUrl === "string" && manifest.latestApkUrl) {
    info.latestApkUrl = manifest.latestApkUrl;
  }
  if (typeof manifest.releaseUrl === "string" && manifest.releaseUrl) {
    info.releaseUrl = manifest.releaseUrl;
  }
  if (typeof manifest.appsPagePath === "string" && manifest.appsPagePath) {
    info.appsPagePath = manifest.appsPagePath;
  }
  // Human-facing metadata (optional). Present on every real manifest; absent
  // on the bundled fallback so nothing is wiped to empty in dev/offline.
  if (typeof manifest.notes === "string" && manifest.notes) info.notes = manifest.notes;
  if (typeof manifest.updated_at === "string" && manifest.updated_at) {
    info.updatedAt = manifest.updated_at;
  }
  return info;
}

/**
 * Strip machine-only build identifiers from a manifest note before it reaches
 * a visitor. `upload-release.mjs` writes "OTA · Short update (<commit>)" for
 * an OTA-only publish; the commit is needed by ota-guard, not by a customer.
 * The note itself stays useful (it still says the build arrived over the air).
 */
export function visibleReleaseNote(notes?: string): string | undefined {
  if (!notes) return undefined;
  const cleaned = notes.replace(/\s*\([0-9a-f]{7,40}\)\s*$/i, "").trim();
  if (/^OTA\s*·\s*Short update$/i.test(cleaned)) {
    return "Delivered as an over-the-air update.";
  }
  return cleaned || undefined;
}

/**
 * The app info /app shows: the pinned `androidApp` build. This intentionally
 * ignores release.json so the public download stays on the pinned 5.0.1.
 * Non-mutating; safe to call from server components.
 */
export async function getLiveAppInfo(): Promise<AppInfo> {
  return { ...androidApp };
}

/**
 * Shop app info pinned to the shop repo release (5.1.0, build 102).
 */
export const shopApp: AppInfo = {
  version: "5.1.0",
  versionCode: 102,
  sizeLabel: "~50 MB",
  arch: "Android · 64-bit",
  apkUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/genum-solutions-shop-5.1.0.apk",
  latestApkUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/genum-solutions-shop-5.1.0.apk",
  releaseUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/genum-shop-release.json",
  appsPagePath: "/shop",
  minAndroid: "7.0+",
  packageId: "com.genumsolutions.shop",
  notes: "v5.1.0 — storefront catalogue, cart, checkout, orders, printing, projects, services — remote control removed.",
  updatedAt: "2026-12-06T00:00:00.000Z",
};

/**
 * Remote app info pinned to the remote repo release (latest from origin/main).
 */
export const remoteApp: AppInfo = {
  version: "5.1.0",
  versionCode: 102,
  sizeLabel: "~55 MB",
  arch: "Android · 64-bit",
  apkUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/genum-solutions-remote-5.1.0.apk",
  latestApkUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/genum-solutions-remote-5.1.0.apk",
  releaseUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/genum-remote-release.json",
  appsPagePath: "/remote",
  minAndroid: "7.0+",
  packageId: "com.genumsolutions.remote",
  notes: "v5.1.0 — remote control, device connection, control panel, robot profiles, fleet admin — shop/catalog removed.",
  updatedAt: "2026-12-06T00:00:00.000Z",
};

/**
 * Legacy refresh helper (kept for compatibility). Returns the same pinned
 * build and keeps the module-level `androidApp` in sync for existing callers.
 */
export async function refreshAndroidAppInfo(): Promise<AppInfo> {
  const live = await getLiveAppInfo();
  Object.assign(androidApp, live);
  return live;
}

/**
 * Legacy refresh helper (kept for compatibility). Returns the same pinned
 * build and keeps the module-level `androidApp` in sync for existing callers.
 */
export async function refreshAndroidAppInfo(): Promise<AppInfo> {
  const live = await getLiveAppInfo();
  Object.assign(androidApp, live);
  return live;
}
