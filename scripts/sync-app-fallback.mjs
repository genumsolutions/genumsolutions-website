// =====================================================================
// sync-app-fallback.mjs - sync the website's bundled androidApp fallback
// to the LAST RELEASED build, straight from the live release.json manifest.
//
// The manifest is only written by upload-release.mjs (app repo) AFTER an
// actual APK upload, so running this script right after a release makes the
// fallback truthful. It must never be run BEFORE an upload (the bundled
// fallback must not be bumped in advance — that's what used to make the
// website advertise versions whose APK isn't ready yet).
//
// Usage (from this website repo, AFTER an upload):
//   node scripts/sync-app-fallback.mjs
// Then commit + push the website change (version/size/APK url).
// =====================================================================
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const companyPath = resolve(rootDir, "lib/company.ts");
const RELEASE_URL =
  "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/release.json";

async function main() {
  let manifest;
  try {
    const res = await fetch(`${RELEASE_URL}?_t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    manifest = await res.json();
  } catch (err) {
    console.error(`Error: could not fetch ${RELEASE_URL} (${err.message}).`);
    console.error("No manifest = no upload yet. Run this AFTER a release upload.");
    process.exit(1);
  }

  // Owner pin: the public page offers exactly the version pinned in
  // lib/company.ts, whatever else the manifest says.
  // Exit cleanly so the workflow finds no diff (and cannot revert the pin).
  // Keep this in step with PINNED_APP_VERSION in lib/company.ts.
  const PINNED_VERSION = "5.2.10";
  const manifestVersion = typeof manifest.version === "string" ? manifest.version : null;
  if (manifestVersion !== PINNED_VERSION) {
    console.log(
      `Pinned to ${PINNED_VERSION}; live manifest is ${manifestVersion ?? "missing"} - leaving the fallback untouched.`
    );
    process.exit(0);
  }

  const version = manifestVersion;
  const versionCode =
    typeof manifest.version_code === "number" && Number.isFinite(manifest.version_code)
      ? manifest.version_code
      : null;
  if (!version || !versionCode) {
    console.error("Error: manifest is missing version / version_code fields:");
    console.error(JSON.stringify(manifest, null, 2));
    process.exit(1);
  }

  // Read the current company.ts file
  let src = readFileSync(companyPath, "utf8");

  // Update the version, versionCode, and sizeLabel fields.
  // These patterns match the FULL statement INCLUDING the trailing comma(s) that
  // follow the value. Historical bug #1: the old patterns stopped short of the
  // closing quote/comma, so every run added one more `,` / `',` and the file
  // got progressively corrupted (TS1136/TS1002). The `(?:,'?)*` tail matcher
  // touches up any already-mangled extra `,'` runs, making the rewrite
  // self-healing and idempotent (run twice = no diff).
  // Historical bug #2 (2026-09-23): the patterns assumed SINGLE quotes, but
  // the pre-commit prettier hook renders company.ts with DOUBLE quotes —
  // which made every post-C5 sync run exit 1. The patterns are now
  // quote-agnostic (['\"]) and the replacement preserves whichever quote
  // style the file currently uses, so prettier never sees a diff to revert.
  const q = /["']/.exec(src.match(/version:\s*["']\d/)?.[0] ?? "'")?.[0] ?? "'";
  const versionPattern = new RegExp(`version: ['"]\\d+\\.\\d+\\.\\d+['"](?:,'?)*`);
  const versionCodePattern = /versionCode: \d+(?:,'?)*/;
  const sizeLabelPattern = new RegExp(`sizeLabel: ['"][^'"]*['"](?:,'?)*`);

  // Check if patterns exist before replacing. The file may use either a
  // literal version string (version: "5.0.0") or a constant reference
  // (version: PINNED_APP_VERSION). Both are valid; handle either.
  const hasLiteralVersion = versionPattern.test(src);
  const hasRefVersion =
    /version:\s*PINNED_APP_VERSION\b/.test(src);
  if (!hasLiteralVersion && !hasRefVersion) {
    console.error(`Pattern 'version: X.X.X' or 'version: PINNED_APP_VERSION' not found in ${companyPath}`);
    process.exit(1);
  }
  if (!versionCodePattern.test(src)) {
    console.error(`Pattern 'versionCode: N,' not found in ${companyPath}`);
    process.exit(1);
  }
  // sizeLabel pattern may or may not be present; handle gracefully
  const sizeLabelExists = sizeLabelPattern.test(src);

  // Replace version: either a literal string or a PINNED_APP_VERSION reference.
  if (hasLiteralVersion) {
    src = src.replace(versionPattern, `version: ${q}${version}${q},`);
  } else {
    // Constant reference — leave it; the constant already holds the pinned version.
    // The file already says version: PINNED_APP_VERSION, which resolves to 5.0.1.
    console.log("Version is a PINNED_APP_VERSION reference — leaving as-is (constant holds the pinned value).");
  }

  // Replace versionCode
  src = src.replace(versionCodePattern, `versionCode: ${versionCode},`);

  // Replace sizeLabel if it exists, preserving the original quote style.
  if (sizeLabelExists) {
    // Extract the new sizeLabel (use 34.5 MB as default if manifest doesn't have size info)
    const defaultSizeLabel = "34.5 MB";
    const newSizeLabel =
      typeof manifest.sizeLabel === "string" && manifest.sizeLabel !== ""
        ? manifest.sizeLabel
        : defaultSizeLabel;
    // Detect the quote char used in the existing sizeLabel line
    const sizeLabelMatch = src.match(sizeLabelPattern);
    const existingQuote =
      (sizeLabelMatch && /['"]/.exec(sizeLabelMatch[0])?.[0]) ?? q;
    src = src.replace(
      sizeLabelPattern,
      `sizeLabel: ${existingQuote}${newSizeLabel}${existingQuote},`
    );
  }

  // Check if anything actually changed
  const srcChanged = src !== readFileSync(companyPath, "utf8");

  if (!srcChanged) {
    console.log("No changes needed - fallback already matches the live manifest.");
    console.log(`  ${version} (${versionCode})`);
    return;
  }

  writeFileSync(companyPath, src, "utf8");
  console.log(`lib/company.ts fallback synced to live release: ${version} (${versionCode})`);
  console.log("Commit + push this website change so future fallback use is accurate:");
  console.log("  git add lib/company.ts");
  console.log('  git commit -m "chore: sync app fallback to released v' + version + '"');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
