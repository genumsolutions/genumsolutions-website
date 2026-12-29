import { NextResponse } from "next/server";
import { isAdminRequest } from "../../../../lib/admin";
import { createServiceClient } from "../../../../lib/supabase/server";
import { logActivity } from "../../../../lib/activity";

// Admin-only fleet reset actions (mirrors the app Admin "Danger Zone"):
//   clearPreferences — saved preferences / car + control profiles
//   clearLogs        — crash reports, app logs, device logs, activity, profile entries
//   freshStart       — all user car data: preferences + logs + telemetry,
//                      connection sessions, device links and queued resets
// Accounts (auth.users, profiles) and the device registry (devices) stay.
// The service role is used because these tables are otherwise owner-scoped
// under RLS; the route is gated to admin/owner before any delete runs.

const GROUPS = {
  preferences: [
    ["robot_user_settings", "user_id"],
    ["car_profiles", "id"],
    ["control_profiles", "id"],
    ["user_preferences", "user_id"],
    ["user_settings", "user_id"],
  ],
  logs: [
    ["device_crash_reports", "id"],
    ["app_logs", "id"],
    ["device_logs", "id"],
    ["user_activity_log", "id"],
    ["user_profile_entries", "id"],
  ],
  carData: [
    ["car_telemetry", "id"],
    ["car_connection_sessions", "id"],
    ["user_devices", "user_id"],
    ["admin_overrides", "id"],
  ],
} as const;

type GroupName = keyof typeof GROUPS;

const ACTIONS: Record<string, { groupNames: GroupName[] }> = {
  clearPreferences: { groupNames: ["preferences"] },
  clearLogs: { groupNames: ["logs"] },
  freshStart: { groupNames: ["preferences", "logs", "carData"] },
};

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Service role key is not configured." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const action = String(body?.action || "");
  const spec = ACTIONS[action];
  if (!spec) {
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  try {
    const db = createServiceClient();
    const counts: Record<string, number> = {};
    for (const groupName of spec.groupNames) {
      for (const [table, keyColumn] of GROUPS[groupName]) {
        const { error, count } = await db
          .from(table)
          .delete({ count: "exact" })
          .not(keyColumn, "is", null);
        if (error) {
          return NextResponse.json(
            { error: `${table}: ${error.message}` },
            { status: 500 }
          );
        }
        counts[table] = count ?? 0;
      }
    }
    await logActivity({
      action: "admin_danger_zone",
      entityType: "system",
      details: { action, counts },
    });
    return NextResponse.json({ ok: true, action, counts });
  } catch (error) {
    console.error("Danger zone action failed", error);
    return NextResponse.json(
      { error: "Could not run the reset action." },
      { status: 500 }
    );
  }
}
