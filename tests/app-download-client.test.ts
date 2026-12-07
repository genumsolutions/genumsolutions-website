import { describe, expect, it } from "vitest";
import { androidApp, shopApp, remoteApp } from "../lib/company";

// These assertions cover the pinned FALLBACK values in lib/company.ts — the data
// the page shows when the live manifests cannot be reached. Live values are
// covered by tests/download-apps.test.ts.
describe("App Info Versions", () => {
  it("android app is 5.1.0/101", () => {
    expect(androidApp.version).toBe("5.1.0");
    expect(androidApp.versionCode).toBe(101);
  });

  it("shop app is 5.1.0/102 (shop, remote control removed)", () => {
    expect(shopApp.version).toBe("5.1.0");
    expect(shopApp.versionCode).toBe(102);
  });

  it("remote app is 5.1.0/103, pending a corrected APK", () => {
    expect(remoteApp.version).toBe("5.1.0");
    expect(remoteApp.versionCode).toBe(103);
  });
});

// Verify all three apps have download URLs
describe("App Download URLs", () => {
  it("android APK URL points to 5.1.0", () => {
    expect(androidApp.apkUrl).toContain("genum-solutions-5.1.0.apk");
  });

  it("shop APK URL points to 5.1.0", () => {
    expect(shopApp.apkUrl).toContain("genum-solutions-shop-5.1.0.apk");
  });

  it("remote download is withheld until a real remote build is uploaded", () => {
    // The bucket file under this name was the original com.genumsolutions.app
    // APK; offering it would replace the original app (see lib/company.ts).
    expect(remoteApp.apkUrl).toBe("");
    expect(remoteApp.latestApkUrl).toBe("");
  });
});

// Verify download page metadata is correct
describe("Download Page Metadata", () => {
  it("all three apps have correct descriptions", () => {
    expect(androidApp.notes).toContain("native UI");
    expect(shopApp.notes).toContain("remote control removed");
    expect(remoteApp.notes).toContain("pending upload");
  });

  it("version codes are sequential: 101, 102, 103", () => {
    expect(androidApp.versionCode).toBe(101);
    expect(shopApp.versionCode).toBe(102);
    expect(remoteApp.versionCode).toBe(103);
  });
});
