import { describe, expect, it } from "vitest";
import { androidApp, shopApp, remoteApp } from "../lib/company";

// These assertions cover the pinned FALLBACK values in lib/company.ts — the data
// the page shows when the live manifests cannot be reached. Live values are
// covered by tests/download-apps.test.ts.
describe("App Info Versions", () => {
  it("android app is 5.2.12/114", () => {
    expect(androidApp.version).toBe("5.2.12");
    expect(androidApp.versionCode).toBe(114);
  });

  it("shop app is 5.3.3/116 (shop, remote control removed)", () => {
    expect(shopApp.version).toBe("5.3.3");
    expect(shopApp.versionCode).toBe(116);
  });

  it("remote app is 5.3.12/125 with a downloadable build", () => {
    expect(remoteApp.version).toBe("5.3.12");
    expect(remoteApp.versionCode).toBe(125);
  });
});

// Verify all three apps have download URLs
describe("App Download URLs", () => {
  it("android APK URL points to 5.2.12", () => {
    expect(androidApp.apkUrl).toContain("genum-solutions-5.2.12.apk");
  });

  it("shop APK URL points to the published 5.3.2 build", () => {
    expect(shopApp.apkUrl).toContain("genum-solutions-shop-5.3.3.apk");
  });

  it("remote APK URL points to the published 5.3.12 build", () => {
    // The old empty-URL pin existed because the bucket file under the remote
    // name was the original app. That file is now a verified remote build, so
    // the fallback can offer it. The protection that matters is in
    // lib/download-apps.ts (packageOptional: false): the remote card is still
    // only downloadable when the live manifest declares the remote package.
    expect(remoteApp.apkUrl).toContain("genum-solutions-remote-5.3.12.apk");
    expect(remoteApp.latestApkUrl).toContain("genum-solutions-remote-latest.apk");
  });
});

// Verify download page metadata is correct
describe("Download Page Metadata", () => {
  it("all three apps have correct descriptions", () => {
    expect(androidApp.notes).toContain("native UI");
    expect(shopApp.notes).toContain("remote control removed");
    expect(remoteApp.notes).toContain("storefront removed");
  });

  it("split apps keep distinct versionCodes above the original's 105", () => {
    expect(androidApp.versionCode).toBe(114);
    expect(shopApp.versionCode).toBe(116);
    expect(remoteApp.versionCode).toBe(125);
  });
});
