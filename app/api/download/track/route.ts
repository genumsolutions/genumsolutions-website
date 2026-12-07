import { NextResponse, type NextRequest } from "next/server";
import { createClient, getSessionUser, supabaseConfigured } from "../../../../lib/supabase/server";

// Tracks which app version a user downloads.
// Does NOT handle payments — only records download events for analytics.
export async function POST(request: NextRequest) {
  if (!supabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const appKey = String(body.appKey || "").trim();
  const version = String(body.version || "").trim();

  if (!appKey || !version) {
    return NextResponse.json({ ok: false, error: "Missing appKey or version" }, { status: 400 });
  }

  // Validate appKey is one of our three apps
  const validApps = ["android", "shop", "remote"];
  if (!validApps.includes(appKey)) {
    return NextResponse.json({ ok: false, error: "Invalid appKey" }, { status: 400 });
  }

  const user = await getSessionUser().catch(() => null);

  try {
    const client = createClient();
    await client.from("download_events").insert({
      app_key: appKey,
      version,
      user_id: user?.id ?? null,
      user_email: user?.email ?? null,
      created_at: new Date().toISOString(),
    });
  } catch {
    // Best-effort tracking; don't fail the request
  }

  return NextResponse.json({ ok: true });
}
