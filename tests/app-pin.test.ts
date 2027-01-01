import { describe, expect, it } from "vitest";

import { androidApp, remoteApp, shopApp, type AppInfo } from "../lib/company";

// The public /app page is dynamic (live release manifests first, see
// lib/download-apps.ts). These bundled fallbacks are synced automatically by
// scripts/sync-app-fallback.mjs after every release (no version pin).
describe("bundled app fallbacks stay well-formed and match their own version", () => {
  const apps: [string, AppInfo][] = [
    ["original", androidApp],
    ["shop", shopApp],
    ["remote", remoteApp],
  ];

  for (const [label, app] of apps) {
    it(`${label}: version, build, size and APK URL agree with each other`, () => {
      expect(app.version).toMatch(/^\d+(?:\.\d+){2,3}$/);
      expect(Number.isInteger(app.versionCode)).toBe(true);
      expect(app.versionCode).toBeGreaterThan(0);
      expect(app.sizeLabel).toMatch(/^[\d.]+ MB$/);
      expect(app.minAndroid).toBe("7.0+");
      expect(app.apkUrl).toContain(`-${app.version}.apk`);
      // latestApkUrl is a stable "latest" URL by design (see sync-app-fallback.mjs);
      // it may be versioned or "-latest.apk".
      expect(app.latestApkUrl).toMatch(/-(latest|\d+\.\d+\.\d+(?:\.\d+)?)\.apk$/);
      expect(app.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
  }
});
