import { describe, expect, it } from "vitest";
import { androidApp, PINNED_APP_VERSION } from "../lib/company";

// The owner wants the public /app download pinned to the 3.4.3 repo release,
// not the 4.0.2 build advertised by the live release.json manifest.
describe("public app download pin", () => {
  it("offers the 3.4.3 APK, not the 4.0.2 manifest build", () => {
    expect(PINNED_APP_VERSION).toBe("3.4.3");
    expect(androidApp.version).toBe("3.4.3");
    expect(androidApp.versionCode).toBe(67);
    expect(androidApp.sizeLabel).toBe("41.8 MB");
    expect(androidApp.minAndroid).toBe("7.0+");
    expect(androidApp.apkUrl).toContain("genum-solutions-3.4.3.apk");
    expect(androidApp.latestApkUrl).toContain("genum-solutions-3.4.3.apk");
  });
});
