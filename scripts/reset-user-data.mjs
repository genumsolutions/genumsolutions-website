#!/usr/bin/env node
/**
 * FAILSAFE: reset every user-side table so a device test starts from zero.
 *
 * Clears activity logs, car (project) profiles, profile entries, carts, page
 * views and any leftover `audit-temp-*` account created during an audit.
 * Shop-side content (products, journal, services, company info) and real
 * accounts are NEVER touched unless you pass --accounts.
 *
 * Usage:
 *   node scripts/reset-user-data.mjs                 # dry run: reports counts
 *   node scripts/reset-user-data.mjs --yes           # actually delete the rows
 *   node scripts/reset-user-data.mjs --yes --accounts
 *                                                    # also delete every account
 *                                                    # except owners
 *
 * Credentials come from the environment (or .env.local):
 *   NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL)
 *   SUPABASE_SERVICE_ROLE_KEY
 */

import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const file = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!match) continue;
    const value = match[2].replace(/^["']|["']$/g, "");
    if (!process.env[match[1]]) process.env[match[1]] = value;
  }
}

loadEnvLocal();

const URL_BASE = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "").replace(
  /\/$/,
  ""
);
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
if (!URL_BASE || !KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const apply = process.argv.includes("--yes");
const withAccounts = process.argv.includes("--accounts");

// Order matters only for readability; every table is cleared independently.
// The second value is the column used for the "every row" filter: `carts` is
// keyed by user_id, the others by id.
// User-side tables: activity, profiles, carts, analytics beacons.
const USER_TABLES = {
  user_activity_log: "id",
  activity_log: "id",
  car_profiles: "id",
  user_profile_entries: "id",
  carts: "user_id",
  page_views: "id",
  // Fleet diagnostics + per-user state.
  car_telemetry: "id",
  car_connection_sessions: "id",
  app_logs: "id",
  device_crash_reports: "id",
  auth_failures: "id",
  link_import_attempts: "id",
  user_collection: "user_id",
  user_habits: "user_id",
  user_settings: "user_id",
  robot_user_settings: "id",
  user_devices: "user_id",
  push_tokens: "id",
  web_push_subscriptions: "id",
  device_relay_tokens: "device_id",
};

const headers = {
  apikey: KEY,
  Authorization: `Bearer ${KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=minimal",
};

async function count(table) {
  const response = await fetch(`${URL_BASE}/rest/v1/${table}?select=*`, {
    headers: { ...headers, Prefer: "count=exact", Range: "0-0" },
  });
  const range = response.headers.get("content-range") || "";
  const total = range.split("/")[1];
  return total === undefined ? "?" : total;
}

async function wipe(table, key) {
  // `<key>=not.is.null` matches every row; REST refuses unfiltered deletes.
  const response = await fetch(`${URL_BASE}/rest/v1/${table}?${key}=not.is.null`, {
    method: "DELETE",
    headers,
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${table}: HTTP ${response.status} ${body.slice(0, 160)}`);
  }
}

async function listUsers() {
  const response = await fetch(`${URL_BASE}/auth/v1/admin/users?per_page=200`, {
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
  });
  if (!response.ok) throw new Error(`user list HTTP ${response.status}`);
  const body = await response.json();
  return body.users ?? [];
}

async function deleteUser(id) {
  const response = await fetch(`${URL_BASE}/auth/v1/admin/users/${id}`, {
    method: "DELETE",
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
  });
  if (!response.ok) throw new Error(`delete ${id} HTTP ${response.status}`);
}

async function roles() {
  const response = await fetch(`${URL_BASE}/rest/v1/profiles?select=id,role,name`, {
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
  });
  const rows = (await response.json()) ?? [];
  return new Map(rows.map((row) => [row.id, row]));
}

const users = await listUsers();
const profiles = await roles();

console.log(apply ? "MODE: apply" : "MODE: dry run (pass --yes to delete)");
console.log("\nUser-side tables");
for (const [table, key] of Object.entries(USER_TABLES)) {
  const before = await count(table);
  console.log(`  ${table}: ${before} rows`);
  if (apply) {
    await wipe(table, key);
    const after = await count(table);
    if (after !== "0") throw new Error(`${table} still has ${after} rows after delete`);
    console.log(`    cleared -> 0`);
  }
}

console.log("\nAccounts");
for (const user of users) {
  const profile = profiles.get(user.id);
  const email = user.email ?? "(no email)";
  const isOwner = profile?.role === "owner";
  const isAudit = email.startsWith("audit-temp-");
  const drop = isAudit || (withAccounts && !isOwner);
  console.log(
    `  ${email} · ${profile?.role ?? "no profile"}${drop ? (isAudit ? " · delete (audit account)" : " · delete") : " · keep"}`
  );
  if (apply && drop) {
    await deleteUser(user.id);
    await fetch(`${URL_BASE}/rest/v1/profiles?id=eq.${user.id}`, { method: "DELETE", headers });
    console.log("    deleted");
  }
}

if (!apply) console.log("\nNothing was deleted. Re-run with --yes.");
