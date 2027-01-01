// =====================================================================
// sync-app-fallback.mjs - sync the website's bundled app fallbacks to the
// LATEST RELEASED builds of all three apps, straight from the live
// release*.json manifests (written by the app repos only AFTER an APK upload
// or OTA publish).
//
// The /app page reads the live manifests on every request (lib/download-apps.ts),
// so version, build number, size, download URL, note and date always match the
// newest release with no website edit. This script only keeps the OFFLINE
// fallbacks (androidApp / shopApp / remoteApp in lib/company.ts) truthful.
//
// There is NO version pin: whatever the manifests say is the current release.
// Run automatically by .github/workflows/sync-app-fallback.yml on every push
// and a 6-hourly cron, and locally after a release.
// =====================================================================
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const companyPath = resolve(rootDir, "lib/company.ts");
const BASE =
  "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases";

const APPS = [
  { key: "androidApp", manifest: "release.json" },
  { key: "shopApp", manifest: "release-shop.json" },
  { key: "remoteApp", manifest: "release-remote.json" },
];

async function fetchManifest(file) {
  try {
    const res = await fetch(`${BASE}/${file}?_t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Replace a literal field (`version: "..."`, `versionCode: 123`, ...) inside one block. */
function replaceLiteral(block, field, newLiteral) {
  const re = new RegExp(`(\\b${escapeRegExp(field)}:\\s*)("[^"]*"|\\d+)`);
  if (!re.test(block)) {
    console.error(`Field '${field}' not found in block; skipping.`);
    return block;
  }
  return block.replace(re, (_m, prefix) => `${prefix}${newLiteral}`);
}

async function main() {
  let src = readFileSync(companyPath, "utf8");
  const changed = [];

  for (const app of APPS) {
    const manifest = await fetchManifest(app.manifest);
    if (!manifest) {
      console.log(`${app.key}: manifest ${app.manifest} unavailable - leaving fallback untouched.`);
      continue;
    }
    const version = typeof manifest.version === "string" && manifest.version ? manifest.version : null;
    const versionCode =
      typeof manifest.version_code === "number" && Number.isFinite(manifest.version_code)
        ? manifest.version_code
        : null;
    if (!version || !versionCode) {
      console.error(`${app.key}: manifest ${app.manifest} has no version / version_code - skipping.`);
      continue;
    }

    const startMarker = `export const ${app.key}: AppInfo = {`;
    const start = src.indexOf(startMarker);
    if (start < 0) {
      console.error(`${app.key}: block not found in ${companyPath} - skipping.`);
      continue;
    }
    const end = src.indexOf("\n};", start);
    if (end < 0) {
      console.error(`${app.key}: block end not found in ${companyPath} - skipping.`);
      continue;
    }
    const before = src.slice(start, end + 3);
    let block = before;

    block = replaceLiteral(block, "version", JSON.stringify(version));
    block = replaceLiteral(block, "versionCode", String(versionCode));
    const sizeLabel =
      typeof manifest.sizeLabel === "string" && manifest.sizeLabel
        ? manifest.sizeLabel
        : typeof manifest.size_bytes === "number" && manifest.size_bytes > 0
          ? `${(manifest.size_bytes / 1_000_000).toFixed(1)} MB`
          : typeof manifest.size_mb === "number" && manifest.size_mb > 0
            ? `${manifest.size_mb.toFixed(1)} MB`
            : null;
    if (sizeLabel) block = replaceLiteral(block, "sizeLabel", JSON.stringify(sizeLabel));
    const apkStem =
      app.key === "androidApp"
        ? "genum-solutions"
        : app.key === "shopApp"
          ? "genum-solutions-shop"
          : "genum-solutions-remote";
    const apkUrl =
      typeof manifest.apkUrl === "string" && manifest.apkUrl
        ? manifest.apkUrl
        : `${BASE}/${apkStem}-${version}.apk`;
    block = replaceLiteral(block, "apkUrl", JSON.stringify(apkUrl));
    const latestApkUrl =
      typeof manifest.latestApkUrl === "string" && manifest.latestApkUrl
        ? manifest.latestApkUrl
        : apkUrl;
    block = replaceLiteral(block, "latestApkUrl", JSON.stringify(latestApkUrl));
    if (typeof manifest.notes === "string" && manifest.notes) {
      block = replaceLiteral(block, "notes", JSON.stringify(manifest.notes));
    }
    if (typeof manifest.updated_at === "string" && manifest.updated_at) {
      block = replaceLiteral(block, "updatedAt", JSON.stringify(manifest.updated_at));
    }

    if (block !== before) {
      src = src.slice(0, start) + block + src.slice(end + 3);
      changed.push(`${app.key} -> ${version} (${versionCode})`);
    }
  }

  if (changed.length === 0) {
    console.log("No changes needed - all app fallbacks already match the live manifests.");
    return;
  }
  writeFileSync(companyPath, src, "utf8");
  console.log(`lib/company.ts fallbacks synced to the live releases:\n  ${changed.join("\n  ")}`);
  console.log("Commit + push this website change so the fallback stays truthful:");
  console.log("  git add lib/company.ts && git commit -m \"chore: sync app fallbacks to released versions\"");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
