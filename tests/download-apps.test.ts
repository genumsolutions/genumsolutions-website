import { afterEach, describe, expect, it, vi } from "vitest";

import { androidApp, remoteApp, shopApp } from "../lib/company";
import { getDownloadApps } from "../lib/download-apps";

const BASE = "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases";

type Manifest = Record<string, unknown>;

function manifest(overrides: Manifest): Manifest {
  return {
    version: "5.2.0",
    version_code: 104,
    size_bytes: 39_000_000,
    apkUrl: `${BASE}/genum-solutions-5.2.0.apk`,
    latestApkUrl: `${BASE}/genum-solutions-latest.apk`,
    releaseUrl: `${BASE}/release.json`,
    appsPagePath: "/app",
    updated_at: "2026-12-07T12:00:00.000Z",
    ...overrides,
  };
}

const valid: Record<string, Manifest> = {
  "release.json": manifest({
    package: "com.genumsolutions.app",
    apkUrl: `${BASE}/genum-solutions-5.2.0.apk`,
  }),
  "release-shop.json": manifest({
    package: "com.genumsolutions.shop",
    apkUrl: `${BASE}/genum-solutions-shop-5.2.0.apk`,
    latestApkUrl: `${BASE}/genum-solutions-shop-latest.apk`,
  }),
  "release-remote.json": manifest({
    package: "com.genumsolutions.remote",
    apkUrl: `${BASE}/genum-solutions-remote-5.2.0.apk`,
    latestApkUrl: `${BASE}/genum-solutions-remote-latest.apk`,
  }),
};

function stubFetch(overrides: Record<string, Manifest | null> = {}) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const file = url.split("/").pop() ?? "";
    const body = file in overrides ? overrides[file] : valid[file];
    if (!body) return { ok: false, json: async () => ({}) } as Response;
    return { ok: true, json: async () => body } as Response;
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getDownloadApps", () => {
  it("reads all three manifests and offers every app", async () => {
    stubFetch();
    const { apps, liveDataUnavailable } = await getDownloadApps();

    expect(liveDataUnavailable).toBe(false);
    expect(apps.map((app) => app.key)).toEqual(["android", "shop", "remote"]);
    expect(apps.every((app) => app.available)).toBe(true);
    expect(apps.map((app) => app.version)).toEqual(["5.2.0", "5.2.0", "5.2.0"]);
    expect(apps.map((app) => app.versionCode)).toEqual([104, 104, 104]);
    expect(apps.map((app) => app.iconSrc)).toEqual([
      "/app-icons/genum-solutions.png",
      "/app-icons/genum-solutions-shop.png",
      "/app-icons/genum-solutions-remote.png",
    ]);
  });

  it("withholds the remote download when the manifest declares another package", async () => {
    // Regression: the bucket once held the original APK under the remote name.
    stubFetch({
      "release-remote.json": manifest({
        package: "com.genumsolutions.app",
        apkUrl: `${BASE}/genum-solutions-remote-5.1.0.apk`,
      }),
    });
    const { apps } = await getDownloadApps();
    const remote = apps.find((app) => app.key === "remote");

    expect(remote?.available).toBe(false);
  });

  it("withholds the remote download when the manifest has no package field", async () => {
    stubFetch({
      "release-remote.json": manifest({
        apkUrl: `${BASE}/genum-solutions-remote-5.1.0.apk`,
      }),
    });
    const { apps } = await getDownloadApps();

    expect(apps.find((app) => app.key === "remote")?.available).toBe(false);
  });

  it("keeps known fallbacks and flags stale data when every fetch fails", async () => {
    stubFetch({ "release.json": null, "release-shop.json": null, "release-remote.json": null });
    const { apps, liveDataUnavailable } = await getDownloadApps();

    expect(liveDataUnavailable).toBe(true);
    // The fallbacks auto-sync after each release, so compare against the
    // current fallback data instead of fixed version numbers.
    expect(apps.find((app) => app.key === "android")?.apkUrl).toBe(androidApp.apkUrl);
    expect(apps.find((app) => app.key === "shop")?.apkUrl).toBe(shopApp.apkUrl);
    // Remote stays uninstallable without a manifest, but not because the
    // fallback lacks a URL any more: it now has one. `packageOptional: false`
    // means no manifest = no proof of package identity = no download.
    expect(apps.find((app) => app.key === "remote")?.apkUrl).toBe(remoteApp.apkUrl);
    expect(apps.find((app) => app.key === "remote")?.available).toBe(false);
  });
});
