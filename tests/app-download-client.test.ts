import { describe, expect, it } from "vitest";
import { androidApp, shopApp, remoteApp, type AppInfo } from "../lib/company";

// These assertions cover the FALLBACK values in lib/company.ts — the data the
// page shows when the live manifests cannot be reached. They check rules, not
// fixed version numbers, because scripts/sync-app-fallback.mjs updates the
// fallbacks automatically after every app release (no version pin).
// Live values are covered by tests/download-apps.test.ts.
const apps: [string, AppInfo, string, string][] = [
  ["android", androidApp, "genum-solutions", "com.genumsolutions.app"],
  ["shop", shopApp, "genum-solutions-shop", "com.genumsolutions.shop"],
  ["remote", remoteApp, "genum-solutions-remote", "com.genumsolutions.remote"],
];

describe("App Info Versions", () => {
  for (const [label, app, apkStem, packageId] of apps) {
    it(`${label} fallback has a valid version/build and its own package`, () => {
      expect(app.version).toMatch(/^\d+(?:\.\d+){2,3}$/);
      expect(Number.isInteger(app.versionCode)).toBe(true);
      expect(app.versionCode).toBeGreaterThan(105);
      expect(app.packageId).toBe(packageId);
      expect(app.apkUrl).toContain(`${apkStem}-${app.version}.apk`);
      // latestApkUrl is a stable "latest" URL by design (see sync-app-fallback.mjs).
      expect(app.latestApkUrl).toMatch(new RegExp(`${apkStem}-(latest|\\d+\\.\\d+\\.\\d+(?:\\.\\d+)?)\\.apk$`));
    });
  }
});

describe("Download Page Metadata", () => {
  it("all three fallbacks carry a visible release note and date", () => {
    for (const [, app] of apps) {
      expect(app.notes?.trim().length).toBeGreaterThan(5);
      expect(app.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    }
  });

  it("split apps keep distinct package identities above the original's 105", () => {
    // The original app and the remote app are versioned in lockstep (same
    // versionCode), so identity is checked by packageId and APK URL, not by a
    // unique versionCode.
    expect(new Set(apps.map(([, app]) => app.packageId)).size).toBe(apps.length);
    expect(new Set(apps.map(([, app]) => app.apkUrl)).size).toBe(apps.length);
    expect(shopApp.versionCode).toBeGreaterThan(105);
    expect(remoteApp.versionCode).toBeGreaterThan(105);
  });
});
