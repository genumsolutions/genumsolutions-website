#!/usr/bin/env node
// =====================================================================
// vercel-prune-deployments.mjs — reclaim Hobby Function/Deployment Storage.
//
// Vercel stores a complete copy of every Function bundle per retained
// deployment (per region), so storage only falls when old deployments are
// deleted. The Hobby plan includes 10 GB and every push to main adds another
// copy — 220 deployments in one month is normal for this project.
//
// This keeps the newest N deployments plus anything currently aliased
// (production/live), and deletes the rest. Default is a DRY RUN: pass
// --delete to actually remove them. Deletion is irreversible.
//
//   VERCEL_TOKEN=... node scripts/vercel-prune-deployments.mjs --keep 10
//   VERCEL_TOKEN=... node scripts/vercel-prune-deployments.mjs --keep 10 --delete
//
// Token: Vercel dashboard -> Account Settings -> Tokens (needs the
// project's team scope). Team/project ids default to this project; override
// with VERCEL_TEAM_ID / VERCEL_PROJECT_ID.
// =====================================================================
import { existsSync, readFileSync } from "node:fs";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : (args[i + 1] ?? fallback);
};
const keep = Number(flag("keep", 10));
const deleteMode = args.includes("--delete");

function readToken() {
  if (process.env.VERCEL_TOKEN) return process.env.VERCEL_TOKEN.trim();
  // Convenience for this workspace: the token lives outside the repo tree.
  const local = "../Secret/VERCEL_TOKEN.txt";
  if (existsSync(local)) return readFileSync(local, "utf8").trim();
  return "";
}

const token = readToken();
if (!token) {
  console.error("Set VERCEL_TOKEN (or place the token at ../Secret/VERCEL_TOKEN.txt).");
  process.exit(1);
}

const TEAM = process.env.VERCEL_TEAM_ID ?? "team_P06RCcDGFEE8TsGKqQxLy9qv";
const PROJECT = process.env.VERCEL_PROJECT_ID ?? "prj_eXkz4BilmYJz1tRexKUglR4DCFIX";

async function api(path, init = {}) {
  const res = await fetch(`https://api.vercel.com${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  if (!res.ok)
    throw new Error(`${init.method ?? "GET"} ${path} -> ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

async function listDeployments() {
  const all = [];
  let until;
  for (let page = 0; page < 100; page += 1) {
    const q = new URLSearchParams({ projectId: PROJECT, teamId: TEAM, limit: "100" });
    if (until) q.set("until", String(until));
    const data = await api(`/v6/deployments?${q}`);
    const batch = data.deployments ?? [];
    all.push(...batch);
    const next = data.pagination?.next;
    if (!batch.length || !next || next === until) break;
    until = next;
  }
  return all;
}

// The deployment objects carry an `alias` array, but Vercel leaves it empty for
// this project, so the previous protection was a no-op. Read the real mapping
// instead: project domains (the URLs that must keep working) joined with the
// team aliases list, which records alias -> deploymentId.
async function listDomains() {
  const data = await api(`/v9/projects/${PROJECT}/domains?teamId=${TEAM}&limit=100`);
  return (data.domains ?? []).map((d) => d.name).filter(Boolean);
}

async function listAliases() {
  const all = [];
  let until;
  for (let page = 0; page < 100; page += 1) {
    const q = new URLSearchParams({ projectId: PROJECT, teamId: TEAM, limit: "100" });
    if (until) q.set("until", String(until));
    const data = await api(`/v4/aliases?${q}`);
    const batch = data.aliases ?? [];
    all.push(...batch);
    const next = data.pagination?.next;
    if (!batch.length || !next || next === until) break;
    until = next;
  }
  return all;
}

const deployments = await listDeployments();
const domains = await listDomains().catch((error) => {
  console.warn(
    `  could not read project domains (${error.message.slice(0, 80)}) — relying on aliases only`
  );
  return [];
});
const aliases = await listAliases();
const domainSet = new Set(domains);

// Protect a deployment when an alias pointing at it is either one of the
// project's domains, or the main-branch alias. Dependabot/PR preview aliases are
// deliberately not protected: they are disposable and would otherwise make
// storage grow with every bot branch.
const keepSet = new Set();
const protectedNames = [];
for (const alias of aliases) {
  const name = alias.alias ?? "";
  if (!alias.deploymentId) continue;
  const isDomain = domainSet.has(name);
  const isMainBranch = /-git-main-/.test(name);
  if (isDomain || isMainBranch) {
    keepSet.add(alias.deploymentId);
    protectedNames.push(`${name} -> ${alias.deploymentId}`);
  }
}
// Belt and braces: keep whatever the deployment objects themselves report as
// aliased, in case a future API version starts populating that field.
for (const d of deployments) if ((d.alias?.length ?? 0) > 0) keepSet.add(d.uid);

const byAge = [...deployments].sort((a, b) => b.created - a.created);
const existingIds = new Set(deployments.map((d) => d.uid));
const staleAliases = [...keepSet].filter((uid) => !existingIds.has(uid));

// Keep the newest N regardless of target, plus the newest N production
// deployments so a rollback target remains.
for (const d of byAge.slice(0, keep)) keepSet.add(d.uid);
const production = byAge.filter((d) => d.target === "production");
for (const d of production.slice(0, keep)) keepSet.add(d.uid);

const doomed = deployments.filter((d) => !keepSet.has(d.uid));
const protectedLive = [...keepSet].filter((uid) => existingIds.has(uid)).length;

console.log(`project ${PROJECT}`);
console.log(`deployments: ${deployments.length} (${production.length} production)`);
console.log(`domains: ${domains.length ? domains.join(", ") : "none returned"}`);
console.log(`aliases: ${aliases.length}    protected from aliases: ${protectedNames.length}`);
for (const line of protectedNames) console.log(`  keep ${line}`);
if (staleAliases.length)
  console.log(`  (${staleAliases.length} alias target(s) no longer exist — nothing to protect)`);
console.log(`keeping: ${keepSet.size} (${protectedLive} still exist)   deleting: ${doomed.length}`);
if (deployments.length) {
  const span = (ms) => new Date(ms).toISOString().slice(0, 10);
  console.log(`date span: ${span(byAge.at(-1).created)} -> ${span(byAge[0].created)}`);
}

if (!deleteMode) {
  console.log("\nDRY RUN — re-run with --delete to remove them.");
  for (const d of doomed.slice(0, 5)) console.log(`  would delete ${d.uid} ${d.url} ${d.state}`);
  if (doomed.length > 5) console.log(`  … and ${doomed.length - 5} more`);
  process.exit(0);
}

let removed = 0;
let failed = 0;
for (const d of doomed) {
  try {
    await api(`/v13/deployments/${d.uid}?teamId=${TEAM}`, { method: "DELETE" });
    removed += 1;
    if (removed % 25 === 0) console.log(`  deleted ${removed}/${doomed.length}`);
  } catch (error) {
    failed += 1;
    console.warn(`  skip ${d.uid}: ${error.message.slice(0, 120)}`);
  }
}
console.log(`\ndeleted ${removed}, failed ${failed}`);
console.log("Vercel records storage per day, so the Usage percentage drops from tomorrow.");
