// =====================================================================
// site-url.ts — the ONE canonical origin for this deployment.
//
// Everything that needs an absolute URL (metadata/canonical tags, sitemap,
// robots, payment return URLs, the Google OAuth callback) reads this, so a
// wrong or missing environment variable can no longer make them disagree.
//
// Precedence:
//   1. SITE_URL              — canonical name (Vercel → Settings → Env Vars)
//   2. NEXT_PUBLIC_SITE_URL  — legacy name kept so older deployments and the
//                              previous README instructions keep working
//   3. production default    — the live Vercel production domain
//   4. local dev             — http://localhost:3000
//
// The production default exists because an unset variable used to fall back
// to localhost, which shipped localhost canonical/OG/sitemap URLs to Google
// and sent payment gateways back to an unreachable host.
// =====================================================================

export const PRODUCTION_SITE_URL = "https://genumsolutions-website.vercel.app";

function pickConfiguredUrl(): string | undefined {
  const raw = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL;
  const trimmed = raw?.trim().replace(/\/+$/, "");
  return trimmed || undefined;
}

export const SITE_URL =
  pickConfiguredUrl() ??
  (process.env.NODE_ENV === "production" ? PRODUCTION_SITE_URL : "http://localhost:3000");

/** Absolute URL for a site-relative path ("/about" -> "<origin>/about"). */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
