// =====================================================================
// download-apps.ts — live release data for the /app page.
//
// The download cards read the SAME manifests the apps update from
// (release.json / release-shop.json / release-remote.json) instead of a
// hand-maintained copy of version/size/URL. Values are merged over the pinned
// fallbacks in lib/company.ts, so a failed fetch still shows the last known
// good build and the page can say the live data is unavailable.
//
// Safety: an app is only offered when the manifest describes the package it
// claims to be. The remote card additionally requires the manifest's `package`
// field, because a renamed original APK was once published under the remote
// filename. Old manifests without `package` therefore stay non-downloadable.
// =====================================================================
import { androidApp, appInfoFromManifest, shopApp, remoteApp, type AppInfo } from "./company";

const BASE = "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases";

export type DownloadApp = AppInfo & {
  key: "android" | "shop" | "remote";
  name: string;
  description: string;
  iconSrc: string;
  available: boolean;
};

type Definition = {
  key: DownloadApp["key"];
  fallback: AppInfo;
  manifest: string;
  name: string;
  description: string;
  iconSrc: string;
  /** Manifest `package` must equal this before the download is offered. */
  requirePackage: string;
  /** Older manifests predate the `package` field; they may still be trusted. */
  packageOptional: boolean;
};

const DEFINITIONS: Definition[] = [
  {
    key: "android",
    fallback: androidApp,
    manifest: "release.json",
    name: "GENUM Solutions (original)",
    description: "Full featured: browse, orders, tools, remote control, device management",
    iconSrc: "/app-icons/genum-solutions.png",
    requirePackage: "com.genumsolutions.app",
    packageOptional: true,
  },
  {
    key: "shop",
    fallback: shopApp,
    manifest: "release-shop.json",
    name: "GENUM Solutions Shop",
    description:
      "Storefront: catalogue, cart, checkout, orders, printing, projects, services — remote control removed",
    iconSrc: "/app-icons/genum-solutions-shop.png",
    requirePackage: "com.genumsolutions.shop",
    packageOptional: true,
  },
  {
    key: "remote",
    fallback: remoteApp,
    manifest: "release-remote.json",
    name: "GENUM Solutions Remote",
    description: "Control: Home, Projects, Preferences and admin — storefront removed",
    iconSrc: "/app-icons/genum-solutions-remote.png",
    requirePackage: "com.genumsolutions.remote",
    // Remote trust requires the new manifest field: the previous remote file
    // was the original app under a remote filename.
    packageOptional: false,
  },
];

async function readManifest(file: string): Promise<Record<string, unknown> | null> {
  try {
    // No cache: a version upgrade or OTA publish shows on the next request.
    const response = await fetch(`${BASE}/${file}`, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function getDownloadApps(): Promise<{
  apps: DownloadApp[];
  liveDataUnavailable: boolean;
}> {
  let liveDataUnavailable = false;

  const apps = await Promise.all(
    DEFINITIONS.map(async (definition): Promise<DownloadApp> => {
      const manifest = await readManifest(definition.manifest);
      const info: AppInfo = manifest
        ? { ...definition.fallback, ...appInfoFromManifest(manifest) }
        : { ...definition.fallback };
      if (!manifest) liveDataUnavailable = true;

      const manifestPackage = typeof manifest?.package === "string" ? manifest.package : null;
      const identityOk = manifestPackage
        ? manifestPackage === definition.requirePackage
        : definition.packageOptional;

      return {
        ...info,
        key: definition.key,
        name: definition.name,
        description: definition.description,
        iconSrc: definition.iconSrc,
        available: Boolean(info.apkUrl) && identityOk,
      };
    })
  );

  return { apps, liveDataUnavailable };
}
