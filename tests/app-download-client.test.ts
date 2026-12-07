import { describe, expect, it } from "vitest";
import { androidApp, shopApp, remoteApp } from "../lib/company";

// Verify all three app info objects exist and have correct versions
describe("App Info Versions", () => {
  it("android app is 5.0.1/101 (original)", () => {
    expect(androidApp.version).toBe("5.0.1");
    expect(androidApp.versionCode).toBe(101);
  });

  it("shop app is 5.1.0/102 (shop, remote control removed)", () => {
    expect(shopApp.version).toBe("5.1.0");
    expect(shopApp.versionCode).toBe(102);
  });

  it("remote app is 5.1.0/102 (remote, shop/catalog removed)", () => {
    expect(remoteApp.version).toBe("5.1.0");
    expect(remoteApp.versionCode).toBe(102);
  });
});

// Verify all three apps have download URLs
describe("App Download URLs", () => {
  it("android APK URL points to original 5.0.1", () => {
    expect(androidApp.apkUrl).toContain("genum-solutions-5.0.1.apk");
  });

  it("shop APK URL points to 5.1.0", () => {
    expect(shopApp.apkUrl).toContain("genum-solutions-shop-5.1.0.apk");
  });

  it("remote APK URL points to 5.1.0", () => {
    expect(remoteApp.apkUrl).toContain("genum-solutions-remote-5.1.0.apk");
  });
});

// Verify download page metadata is correct
describe("Download Page Metadata", () => {
  it("all three apps have correct descriptions", () => {
    expect(androidApp.notes).toContain("native UI");
    expect(shopApp.notes).toContain("remote control removed");
    expect(remoteApp.notes).toContain("shop/catalog removed");
  });

  it("version codes are sequential: 101, 102, 102", () => {
    expect(androidApp.versionCode).toBe(101);
    expect(shopApp.versionCode).toBe(102);
    expect(remoteApp.versionCode).toBe(102);
  });
});
