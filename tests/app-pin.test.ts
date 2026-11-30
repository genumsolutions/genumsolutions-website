import { describe, expect, it } from "vitest";
import { androidApp, PINNED_APP_VERSION } from "../lib/company";

// The owner wants the public /app download pinned to the 5.0.0 repo release.
describe("public app download pin", () => {
  it("offers the 5.0.0 APK, versionCode 100", () => {
    expect(PINNED_APP_VERSION).toBe("5.0.0");
    expect(androidApp.version).toBe("5.0.0");
    expect(androidApp.versionCode).toBe(100);
    expect(androidApp.sizeLabel).toBe("41.8 MB");
    expect(androidApp.minAndroid).toBe("7.0+");
    expect(androidApp.apkUrl).toContain("genum-solutions-5.0.0.apk");
    expect(androidApp.latestApkUrl).toContain("genum-solutions-5.0.0.apk");
  });
});
