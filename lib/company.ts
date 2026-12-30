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

import { SITE_URL } from "./site-url";

export const company: Company = {
  name: "GENUM SOLUTIONS PVT. LTD.",
  shortName: "GENUM SOLUTIONS",
  url: SITE_URL,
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
// App info - /app reads the LIVE release manifests (release.json,
// release-shop.json, release-remote.json) on every request (lib/download-apps.ts),
// so every version upgrade or OTA update shows at once with no site edit.
// The three objects below are FALLBACKS only (network outage / dev), and
// scripts/sync-app-fallback.mjs auto-updates them from the same manifests
// (triggered on every push + 6-hourly cron). Do not pin a version here and do
// not hand-edit these numbers: bump the app, release it, and the sync workflow
// updates this file in the same cycle.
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
  /**
   * How the latest publish reached devices:
   *   "ota" - a same-version JS bundle over expo-updates (no reinstall),
   *   "apk" - a version bump with a new signed APK.
   * Derived from the manifest notes, which ota-only.yml prefixes with "OTA ·".
   */
  updateChannel?: "ota" | "apk";
  /** ISO timestamp when this pinned build was published to the bucket. */
  updatedAt?: string;
  /** Minimum Android release the APK installs on (sdkVersion 24 = Android 7.0). */
  minAndroid?: string;
  /** Android application id, shown so a download can be matched to the install. */
  packageId?: string;
};

/**
 * Fallback for the original app (network outage / dev only). Synced from
 * release.json by scripts/sync-app-fallback.mjs; the live page always uses
 * the manifest first (lib/download-apps.ts).
 */
export const androidApp: AppInfo = {
  version: "1.0.0.3",
  versionCode: 161,
  sizeLabel: "40.5 MB",
  arch: "Android · 64-bit",
  apkUrl:
    "https://github.com/genumsolutions/genumsolutions-website/releases/download/apk-release-2026-12-30/genum-solutions-1.0.0.3.apk",
  latestApkUrl:
    "https://github.com/genumsolutions/genumsolutions-website/releases/download/apk-release-2026-12-30/genum-solutions-1.0.0.3.apk",
  releaseUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/release.json",
  appsPagePath: "/app",
  minAndroid: "7.0+",
  packageId: "com.genumsolutions.app",
  notes:
    "OTA · fix: admin sub-tab elongation/highlight/scroll + Danger Zone preference reconciliation on connect (f04ad2e4158930e5bc7c33d8c86fe4cc5bfa5983)",
  updatedAt: "2026-12-30T05:54:58.134Z",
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
  if (typeof manifest.notes === "string" && manifest.notes) {
    info.notes = manifest.notes;
    // scripts/sync-ota-manifest.mjs prefixes an OTA publish with "OTA · " and
    // preserves every APK field; upload-release.mjs never writes that prefix.
    // So the prefix is a reliable marker of which channel last published.
    info.updateChannel = /^ota\b/i.test(manifest.notes.trim()) ? "ota" : "apk";
  }
  if (typeof manifest.updated_at === "string" && manifest.updated_at) {
    info.updatedAt = manifest.updated_at;
  }
  return info;
}

/**
 * Strip machine-only build identifiers from a manifest note before it reaches
 * a visitor. `sync-ota-manifest.mjs` writes "OTA · Short update (<commit>)" for
 * an OTA-only publish; the commit is needed by the repo/CI history, not by a
 * customer.
 *
 * The generic "Short update" carries no information for a visitor, and the
 * card already shows an OTA badge from `updateChannel`, so it is dropped here
 * rather than rendered as a second sentence saying the same thing.
 */
export function visibleReleaseNote(notes?: string): string | undefined {
  if (!notes) return undefined;
  const cleaned = notes.replace(/\s*\([0-9a-f]{7,40}\)\s*$/i, "").trim();
  if (/^OTA\s*·\s*Short update$/i.test(cleaned)) {
    return undefined;
  }
  return cleaned || undefined;
}

/**
 * Legacy helper kept for compatibility. /app uses getDownloadApps() (live
 * manifests first); this returns the synced fallback only.
 */
export async function getLiveAppInfo(): Promise<AppInfo> {
  return { ...androidApp };
}

/**
 * Shop app info — FALLBACK ONLY, shown when the live manifest cannot be fetched.
 * Synced from release-shop.json by scripts/sync-app-fallback.mjs.
 */
export const shopApp: AppInfo = {
  version: "1.0.0.0",
  versionCode: 120,
  sizeLabel: "37.8 MB",
  arch: "Android · 64-bit",
  apkUrl:
    "https://github.com/genumsolutions/genumsolutions-website/releases/download/apk-release-2026-12-30/genum-solutions-shop-1.0.0.0.apk",
  latestApkUrl:
    "https://github.com/genumsolutions/genumsolutions-website/releases/download/apk-release-2026-12-30/genum-solutions-shop-1.0.0.0.apk",
  releaseUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/release-shop.json",
  appsPagePath: "/app",
  minAndroid: "7.0+",
  packageId: "com.genumsolutions.shop",
  notes:
    "OTA · fix: admin sub-tab elongation/highlight/scroll + Danger Zone preference reconciliation on connect + consolidated schema catch-up (dfedc6a366c04a536aae42791b4b7b1df9f7ec02)",
  updatedAt: "2026-12-30T05:53:31.753Z",
};

/**
 * Remote app info — FALLBACK ONLY, shown when the live manifest cannot be fetched.
 *
 * The old why-no-download note is gone: the bucket file is now a verified
 * `com.genumsolutions.remote` build, so there is a real APK to offer. The
 * download is still gated on the live manifest's `package` field (see
 * lib/download-apps.ts, packageOptional: false) — that guard is what stopped
 * the original app ever being offered under the remote name, and it stays.
 */
export const remoteApp: AppInfo = {
  version: "1.0.0.3",
  versionCode: 161,
  sizeLabel: "38.8 MB",
  arch: "Android · 64-bit",
  apkUrl:
    "https://github.com/genumsolutions/genumsolutions-website/releases/download/apk-release-2026-12-30/genum-solutions-remote-1.0.0.3.apk",
  latestApkUrl:
    "https://github.com/genumsolutions/genumsolutions-website/releases/download/apk-release-2026-12-30/genum-solutions-remote-1.0.0.3.apk",
  releaseUrl:
    "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/release-remote.json",
  appsPagePath: "/app",
  minAndroid: "7.0+",
  packageId: "com.genumsolutions.remote",
  notes:
    "OTA · fix: admin sub-tab elongation/highlight/scroll + Danger Zone preference reconciliation on connect + consolidated schema catch-up (1d99a683f649bc224f24d67d394f5fe02decd032)",
  updatedAt: "2026-12-30T05:55:07.229Z",
};

/**
 * Legacy refresh helper (kept for compatibility). Returns the fallback build
 * and keeps the module-level `androidApp` in sync for existing callers.
 */
export async function refreshAndroidAppInfo(): Promise<AppInfo> {
  const live = await getLiveAppInfo();
  Object.assign(androidApp, live);
  return live;
}
