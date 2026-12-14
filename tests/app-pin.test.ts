import { describe, expect, it } from "vitest";

import { androidApp, PINNED_APP_VERSION } from "../lib/company";

// The owner wants the public /app download pinned to the 5.2.0 repo release.
describe("public app download pin", () => {
  it("offers the 5.2.11 APK, versionCode 113", () => {
    expect(PINNED_APP_VERSION).toBe("5.2.11");
    expect(androidApp.version).toBe("5.2.11");
    expect(androidApp.versionCode).toBe(113);
    expect(androidApp.sizeLabel).toBe("40.3 MB");
    expect(androidApp.minAndroid).toBe("7.0+");
    expect(androidApp.apkUrl).toContain("genum-solutions-5.2.11.apk");
    expect(androidApp.latestApkUrl).toContain("genum-solutions-latest.apk");
  });
});
