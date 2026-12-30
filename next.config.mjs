/** @type {import('next').NextConfig} */

// Canonical public origin. Mirrors lib/site-url.ts (this config is evaluated
// at build time, before the app modules load). Set SITE_URL in Vercel to the
// custom domain once it is attached to this project; until then the live
// production host is the Vercel domain.
const CONFIGURED_SITE_URL = new URL(
  process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://genumsolutions-website.vercel.app",
);
// The canonical origin is always the apex host (no "www."): a www variant
// redirects to it below, so the two hostnames never both get indexed.
const CANONICAL_SITE_URL = `${CONFIGURED_SITE_URL.protocol}//${CONFIGURED_SITE_URL.host.replace(/^www\./, "")}`;

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost" },
      { protocol: "https", hostname: "localhost" },
      { protocol: "https", hostname: "genumsolutions-website.vercel.app" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "jxgmbodzkmxanuwfaqxo.supabase.co" },
    ],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 3600,
  },
  async redirects() {
    const canonicalHost = new URL(CANONICAL_SITE_URL).host;
    const hostRedirects = [];
    // One origin per site: www -> apex, and the default Vercel host -> the
    // custom domain once SITE_URL names one. Without these, the same page is
    // served (and indexed) under two hostnames.
    hostRedirects.push({
      source: "/:path*",
      has: [{ type: "host", value: `www.${canonicalHost}` }],
      destination: `${CANONICAL_SITE_URL}/:path*`,
      permanent: true,
    });
    if (canonicalHost !== "genumsolutions-website.vercel.app") {
      hostRedirects.push({
        source: "/:path*",
        has: [{ type: "host", value: "genumsolutions-website.vercel.app" }],
        destination: `${CANONICAL_SITE_URL}/:path*`,
        permanent: true,
      });
    }
    return [
      ...hostRedirects,
      { source: "/robot-cars", destination: "/projects", permanent: true },
      { source: "/robocar", destination: "/tools", permanent: true },
      // The academy page was folded into /services (its unique learning-stream
      // section now lives there); the training programmes it repeated were
      // already on /services.
      { source: "/academy", destination: "/services#academy", permanent: true },
      // Orphaned project-category landing pages: nothing linked to them, and
      // they repeated the category data /projects already shows. /robocar is
      // handled above (it was already shadowed by the Control Panel redirect).
      { source: "/home-automation", destination: "/projects", permanent: true },
      { source: "/smart-farm", destination: "/projects", permanent: true },
      { source: "/smart-city", destination: "/projects", permanent: true },
      { source: "/drones", destination: "/projects", permanent: true },
      { source: "/smart-dustbin", destination: "/projects", permanent: true },
      { source: "/remote-controller", destination: "/projects", permanent: true },
      { source: "/training", destination: "/services#training", permanent: true },
      {
        source: "/products/esp32-car",
        destination: "/products/esp32-bluetooth-robot-car",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          // CSP tuned for the Android WebView: 'unsafe-inline' is required for
          // Next.js hydration scripts and inlined critical CSS. eSewa is reached
          // by a client-side POST form (form-action); Khalti and Google OAuth use
          // full-page top-level navigations, which CSP does not block. Supabase
          // must stay reachable for auth, storage images and the public store API.
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://jxgmbodzkmxanuwfaqxo.supabase.co https://*.supabase.co https://images.unsplash.com http://localhost https://localhost",
              "font-src 'self' data:",
              "connect-src 'self' https://jxgmbodzkmxanuwfaqxo.supabase.co https://*.supabase.co http://localhost https://localhost",
              "frame-src 'self' https://www.google.com https://accounts.google.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://*.esewa.com.np https://epay.esewa.com.np https://uat.esewa.com.np",
              "frame-ancestors 'none'",
            ].join("; "),
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Cache public catalog reads at the Vercel edge so repeat visitors do
      // not re-hit Supabase on every page load (reduces egress).
      {
        source: "/api/products",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=60, stale-while-revalidate=300" }],
      },
      {
        source: "/api/services",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=60, stale-while-revalidate=300" }],
      },
      {
        source: "/api/print",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=60, stale-while-revalidate=300" }],
      },
      {
        source: "/api/project-components",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=60, stale-while-revalidate=300" }],
      },
      {
        source: "/api/project-pricing/:path*",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=60, stale-while-revalidate=300" }],
      },
    ];
  },
};

export default nextConfig;
