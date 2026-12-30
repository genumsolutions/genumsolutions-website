// =====================================================================
// scripts/releases-trim.ts — APKs moved off Supabase Storage (2026-12-30).
//
// APKs are now hosted on GitHub Releases to remove their egress from the
// Supabase free tier. The Supabase `app-releases` bucket now holds only
// the release*.json manifests, so there is nothing to trim here.
//
//   npm run releases:trim   # prints this notice and exits
// =====================================================================

async function main() {
  console.log(
    "APKs are hosted on GitHub Releases; Supabase app-releases now holds only release*.json manifests. Nothing to trim."
  );
}

void main().catch((e) => {
  console.error(e);
  process.exit(1);
});
