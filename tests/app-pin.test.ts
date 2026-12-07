import { describe, expect, it } from "vitest";

import { androidApp, PINNED_APP_VERSION } from "../lib/company";

// The owner wants the public /app download pinned to the 5.1.0 repo release.
describe("public app download pin", () => {
  it("offers the 5.1.0 APK, versionCode 101", () => {
    expect(PINNED_APP_VERSION).toBe("5.1.0");
    expect(androidApp.version).toBe("5.1.0");
    expect(androidApp.versionCode).toBe(101);
    expect(androidApp.sizeLabel).toBe("40.2 MB");
    expect(androidApp.minAndroid).toBe("7.0+");
    expect(androidApp.apkUrl).toContain("genum-solutions-5.1.0.apk");
    expect(androidApp.latestApkUrl).toContain("genum-solutions-latest.apk");
  });
});
