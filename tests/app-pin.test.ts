import { describe, expect, it } from "vitest";

import { androidApp, PINNED_APP_VERSION } from "../lib/company";

// The owner wants the public /app download pinned to the 5.2.0 repo release.
describe("public app download pin", () => {
  it("offers the 5.2.12 APK, versionCode 114", () => {
    expect(PINNED_APP_VERSION).toBe("5.2.12");
    expect(androidApp.version).toBe("5.2.12");
    expect(androidApp.versionCode).toBe(114);
    expect(androidApp.sizeLabel).toBe("40.3 MB");
    expect(androidApp.minAndroid).toBe("7.0+");
    expect(androidApp.apkUrl).toContain("genum-solutions-5.2.12.apk");
    expect(androidApp.latestApkUrl).toContain("genum-solutions-latest.apk");
  });
});
