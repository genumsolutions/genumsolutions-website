import { createServiceClient, supabaseConfigured } from "./supabase/server";

export type DeviceLogRow = {
  id: string;
  device_id: string | null;
  user_id: string | null;
  level: string;
  message: string;
  detail: Record<string, unknown>;
  created_at: string;
};

export async function fetchDeviceLogs(limit = 100): Promise<DeviceLogRow[]> {
  if (!supabaseConfigured()) return [];
  try {
    const db = createServiceClient();
    const { data, error } = await db
      .from("device_logs")
      .select("id, device_id, user_id, level, message, detail, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data as DeviceLogRow[];
  } catch {
    return [];
  }
}

export type AdminOverrideRow = {
  id: string;
  admin_user_id: string | null;
  target_table: string;
  target_id: string;
  override_json: Record<string, unknown>;
  reason: string;
  created_at: string;
};

export function mergeReqState(
  defaults: Record<string, unknown>,
  profile: Record<string, unknown> | null,
  overrides: AdminOverrideRow[]
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...defaults };
  if (profile) Object.assign(merged, profile);
  for (const o of overrides || []) {
    const json = o.override_json || {};
    if (json.active === false) continue;
    Object.assign(merged, json);
  }
  return merged;
}

export async function fetchAdminOverrides(targetTable?: string): Promise<AdminOverrideRow[]> {
  if (!supabaseConfigured()) return [];
  try {
    const db = createServiceClient();
    let q = db
      .from("admin_overrides")
      .select("id, admin_user_id, target_table, target_id, override_json, reason, created_at")
      .order("created_at", { ascending: false });
    if (targetTable) q = q.eq("target_table", targetTable);
    const { data, error } = await q;
    if (error || !data) return [];
    return data as AdminOverrideRow[];
  } catch {
    return [];
  }
}
