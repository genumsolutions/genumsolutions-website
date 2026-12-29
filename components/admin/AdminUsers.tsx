"use client";

import { useEffect, useState } from "react";
import { inputClass } from "../../lib/styles";
import { isAdminRole, isOwnerRole } from "../../lib/roles";
import type { UserPage, ManagedUser } from "./admin-types";
import { PAGE_SIZE } from "./admin-types";
import { Pager } from "./admin-helpers";

type RobotRow = {
  robot_id: string;
  robot_name: string;
  settings: Record<string, unknown>;
  updated_at: string;
};

type CarProfileRow = {
  id: string;
  profile_key: string;
  car_name: string;
  unique_id: string;
  settings: Record<string, unknown>;
  updated_at: string;
};

type UserDirRow = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  createdAt?: string;
  lastSignInAt?: string;
  role?: "customer" | "staff" | "admin" | "owner";
  tier?: "free" | "pro";
};

type Props = {
  setMessage: (msg: string) => void;
  canDelete: boolean;
  currentRole: "staff" | "admin" | "owner";
};

function uniqueById<
  T extends { id?: string; profile_key?: string; robot_id?: string; unique_id?: string },
>(rows: T[]): T[] {
  const seen = new Set<string>();
  return rows.filter((row) => {
    const key = String(
      (row as { unique_id?: string }).unique_id ||
        row.id ||
        row.profile_key ||
        row.robot_id ||
        JSON.stringify(row)
    );
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function loadCarProfiles(userId: string): Promise<CarProfileRow[]> {
  const response = await fetch("/api/admin/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "listCarProfiles", userId }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Could not load project profiles.");
  return uniqueById((body.profiles ?? []) as CarProfileRow[]);
}

async function loadRobotProfiles(userId: string): Promise<RobotRow[]> {
  const response = await fetch("/api/admin/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "listRobotSettings", userId }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Could not load robot profiles.");
  return uniqueById((body.robots ?? []) as RobotRow[]);
}

function UserProjectProfiles({
  userId,
  email,
  setMessage,
  canDelete,
  kind = "both",
}: {
  userId: string;
  email: string;
  setMessage: (msg: string) => void;
  canDelete: boolean;
  kind?: "both" | "projects" | "robots";
}) {
  const [carProfiles, setCarProfiles] = useState<CarProfileRow[] | null>(null);
  const [robotProfiles, setRobotProfiles] = useState<RobotRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<
    { kind: "car"; row: CarProfileRow } | { kind: "robot"; row: RobotRow } | null
  >(null);
  useEffect(() => {
    let active = true;
    setError(null);
    Promise.all([loadCarProfiles(userId), loadRobotProfiles(userId)])
      .then(([cars, robots]) => {
        if (!active) return;
        setCarProfiles(cars);
        setRobotProfiles(robots);
      })
      .catch((e) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : "Could not load projects.");
      });
    return () => {
      active = false;
    };
  }, [userId]);

  async function deleteCar(profileKey: string) {
    if (!window.confirm(`Delete the project profile for ${email}?`)) return;
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "deleteCarProfile", userId, profileKey }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(body.error || "Could not delete the project profile.");
      return;
    }
    setCarProfiles((prev) => (prev ? prev.filter((p) => p.profile_key !== profileKey) : prev));
    setSelected(null);
    setMessage("Project profile deleted.");
  }

  async function deleteRobot(robotId: string) {
    if (!window.confirm(`Delete the robot profile for ${email}?`)) return;
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "deleteRobotSetting", userId, robotId }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(body.error || "Could not delete the robot profile.");
      return;
    }
    setRobotProfiles((prev) => (prev ? prev.filter((r) => r.robot_id !== robotId) : prev));
    setSelected(null);
    setMessage("Robot profile deleted.");
  }

  if (error) {
    return <p className="mt-2 text-xs text-red-600">{error}</p>;
  }
  if (carProfiles === null || robotProfiles === null) {
    return (
      <p className="mt-2 text-xs text-slate-500" role="status">
        Loading projects…
      </p>
    );
  }

  // Layer 3: one device / project sub-page with structured settings.
  if (selected) {
    const isCar = selected.kind === "car";
    const title = isCar
      ? selected.row.car_name || "Untitled project"
      : selected.row.robot_name || "Untitled robot profile";
    const id = isCar ? selected.row.profile_key : selected.row.robot_id;
    const settings = selected.row.settings || {};
    const entries = Object.entries(settings);
    return (
      <div className="mt-3 space-y-3">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="rounded-full border border-line px-3 py-1 text-xs font-bold text-navy transition hover:border-navy"
        >
          ← Back to projects
        </button>
        <div className="rounded-lg border border-line bg-white p-3">
          <p className="text-sm font-bold">{title}</p>
          <p className="mt-0.5 break-all font-mono text-[11px] text-slate-500">{id}</p>
          <p className="mt-1 text-[11px] text-slate-400">
            Updated {new Date(selected.row.updated_at).toLocaleDateString()} · {entries.length}{" "}
            saved setting{entries.length === 1 ? "" : "s"}
          </p>
          <div className="mt-3 border-t border-line pt-2">
            <p className="text-xs font-black uppercase tracking-widest text-navy">Settings</p>
            {entries.length === 0 ? (
              <p className="mt-1 text-xs text-slate-500">No saved settings yet.</p>
            ) : (
              <dl className="mt-2 divide-y divide-line">
                {entries.map(([key, value]) => (
                  <div key={key} className="flex items-start justify-between gap-3 py-1.5">
                    <dt className="text-[11px] font-bold text-slate-500">{key}</dt>
                    <dd className="min-w-0 flex-1 text-right break-words text-[11px] font-mono text-ink">
                      {value === null || value === undefined
                        ? "—"
                        : typeof value === "object"
                          ? JSON.stringify(value)
                          : String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {canDelete && (
            <button
              type="button"
              onClick={() => void (isCar ? deleteCar(id) : deleteRobot(id))}
              className="mt-3 rounded-full border border-red-200 px-3 py-1 text-xs font-bold text-red-600 transition hover:bg-red-50"
            >
              Delete this {isCar ? "project" : "robot profile"}
            </button>
          )}
        </div>
      </div>
    );
  }

  const showCars = kind !== "robots";
  const showRobots = kind !== "projects";
  const visibleCount =
    (showCars ? carProfiles.length : 0) + (showRobots ? robotProfiles.length : 0);
  if (visibleCount === 0) {
    return (
      <p className="mt-2 text-xs text-slate-500">
        {kind === "robots"
          ? "No robot profiles for this user yet."
          : kind === "projects"
            ? "No projects for this user yet."
            : "No projects or robot profiles for this user yet."}
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-3">
      {showCars && carProfiles.length > 0 && (
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-navy">
            Projects ({carProfiles.length})
          </p>
          <ul className="mt-2 space-y-2">
            {carProfiles.map((profile) => (
              <li
                key={profile.id || profile.profile_key}
                className="rounded-lg border border-line bg-white p-3"
              >
                <button
                  type="button"
                  onClick={() => setSelected({ kind: "car", row: profile })}
                  className="w-full text-left"
                >
                  <p className="truncate text-xs font-bold">
                    {profile.car_name || "Untitled project"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {Object.keys(profile.settings || {}).length} saved settings · updated{" "}
                    {new Date(profile.updated_at).toLocaleDateString()} · open →
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {showRobots && robotProfiles.length > 0 && (
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-navy">
            Robot profiles ({robotProfiles.length})
          </p>
          <ul className="mt-2 space-y-2">
            {robotProfiles.map((robot) => (
              <li key={robot.robot_id} className="rounded-lg border border-line bg-white p-3">
                <button
                  type="button"
                  onClick={() => setSelected({ kind: "robot", row: robot })}
                  className="w-full text-left"
                >
                  <p className="truncate text-xs font-bold">
                    {robot.robot_name || "Untitled robot profile"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {Object.keys(robot.settings || {}).length} saved settings · updated{" "}
                    {new Date(robot.updated_at).toLocaleDateString()} · open →
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function AdminUsers({ setMessage, canDelete, currentRole }: Props) {
  const [userData, setUserData] = useState<
    UserPage & { users: (ManagedUser & { tier?: string })[] }
  >({
    users: [],
    page: 1,
    hasMore: false,
  });
  const [loaded, setLoaded] = useState(false);
  const userQuery = "";
  const [search, setSearch] = useState("");
  const [busyUserId, setBusyUserId] = useState("");
  const [openUser, setOpenUser] = useState<UserDirRow | null>(null);

  // Same role matrix as the app's admin Users tab:
  //   staff  -> view + tier
  //   admin  -> + change role (customer/staff/admin)
  //   owner  -> + delete the account
  const canEditRoles = isAdminRole(currentRole);
  const canDeleteUser = isOwnerRole(currentRole);

  useEffect(() => {
    void loadUsers(1);
  }, []);

  async function patchUser(
    body: Record<string, unknown>,
    method: "PATCH" | "PUT" | "DELETE",
    okMessage: string
  ): Promise<boolean> {
    const response = await fetch("/api/admin/users", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(result.error || "Could not update the user.");
      return false;
    }
    setMessage(okMessage);
    await loadUsers(userData.page || 1);
    return true;
  }

  async function changeRole(
    userId: string,
    role: "customer" | "staff" | "admin"
  ): Promise<boolean> {
    if (busyUserId) return false;
    setBusyUserId(userId);
    try {
      return await patchUser({ userId, role }, "PATCH", "Role updated.");
    } finally {
      setBusyUserId("");
    }
  }

  async function changeTier(userId: string, tier: "free" | "pro"): Promise<boolean> {
    if (busyUserId) return false;
    setBusyUserId(userId);
    try {
      return await patchUser({ userId, tier }, "PUT", "Tier updated.");
    } finally {
      setBusyUserId("");
    }
  }

  async function deleteAccount(userId: string, email: string) {
    if (busyUserId) return;
    if (
      !window.confirm(
        `Permanently delete ${email}? This removes the account and all related data. This cannot be undone.`
      )
    )
      return;
    setBusyUserId(userId);
    try {
      await patchUser({ userId }, "DELETE", "User deleted.");
    } finally {
      setBusyUserId("");
    }
  }

  async function loadUsers(page: number) {
    setLoaded(false);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
      if (userQuery.trim()) params.set("q", userQuery.trim());
      const response = await fetch(`/api/admin/users?${params}`);
      if (response.ok) setUserData(await response.json());
    } finally {
      setLoaded(true);
    }
  }

  const userDirRows = (userData.users || []).map((user): UserDirRow => ({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    createdAt: user.createdAt,
    lastSignInAt: user.lastSignInAt ?? undefined,
    role: user.role as "customer" | "staff" | "admin" | "owner",
    tier: user.tier as "free" | "pro",
  }));

  const filteredUsers = userDirRows.filter((user) => {
    const needle = search.trim().toLowerCase();
    if (!needle) return true;
    return `${user.name} ${user.email}`.toLowerCase().includes(needle);
  });

  // Phase 6D: Layer 2 — one user at a time, dedicated page (no cramped lists).
  if (openUser) {
    return (
      <section aria-label="User details" className="mt-4 space-y-4">
        <button
          type="button"
          onClick={() => setOpenUser(null)}
          className="rounded-full border border-line px-3 py-1.5 text-xs font-bold text-navy transition hover:border-navy"
        >
          ← Back to users
        </button>
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-sm font-bold">
            {openUser.name || "—"}{" "}
            <span className="font-normal text-slate-500">· {openUser.email}</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {openUser.phone || "No phone"} · Joined{" "}
            {new Date(openUser.createdAt ?? Date.now()).toLocaleDateString()}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded bg-sky px-2 py-0.5 text-[10px] font-black uppercase text-navy">
              {openUser.role || "customer"}
            </span>
            <span className="rounded bg-mist px-2 py-0.5 text-[10px] font-black uppercase text-muted">
              {openUser.tier || "free"}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {canEditRoles && openUser.role !== "owner" && (
              <label className="text-[11px] font-bold text-slate-500">
                Role{" "}
                <select
                  value={openUser.role || "customer"}
                  disabled={busyUserId === openUser.id}
                  onChange={(e) => {
                    const role = e.target.value as "customer" | "staff" | "admin";
                    void changeRole(openUser.id, role).then((ok) => {
                      if (ok) setOpenUser({ ...openUser, role });
                    });
                  }}
                  className="ml-1 rounded-lg border border-line bg-white px-2 py-1 text-[11px] font-bold text-ink"
                >
                  <option value="customer">Customer</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            )}
            <button
              type="button"
              disabled={busyUserId === openUser.id}
              onClick={() => {
                const next = openUser.tier === "pro" ? "free" : "pro";
                void changeTier(openUser.id, next).then((ok) => {
                  if (ok) setOpenUser({ ...openUser, tier: next });
                });
              }}
              className="rounded-full border border-line px-3 py-1 text-[11px] font-bold text-navy transition hover:border-navy disabled:opacity-60"
            >
              {openUser.tier === "pro" ? "Make free" : "Make pro"}
            </button>
            {canDeleteUser && openUser.role !== "owner" && (
              <button
                type="button"
                disabled={busyUserId === openUser.id}
                onClick={() => void deleteAccount(openUser.id, openUser.email)}
                className="rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
              >
                Delete account
              </button>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-xs font-black uppercase tracking-widest text-navy">
            Projects & devices
          </p>
          <UserProjectProfiles
            userId={openUser.id}
            email={openUser.email}
            setMessage={setMessage}
            canDelete={canDelete}
          />
        </div>
      </section>
    );
  }

  return (
    <div aria-label="User directory">
        <div className="mb-3">
          <p className="text-xs font-black uppercase tracking-widest text-navy">User Directory</p>
          <p className="mt-1 text-xs text-slate-500">
            Open a user to see projects, robot profiles, activity and reports.
          </p>
          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users…"
              aria-label="Search users"
              className={`mt-1 w-full sm:ml-2 sm:mt-0 sm:w-64 ${inputClass}`}
            />
            <button
              onClick={() => setSearch("")}
              className="rounded-lg bg-navy px-4 py-2.5 text-xs font-black text-white transition hover:bg-navy-dark"
            >
              Clear
            </button>
          </div>
        </div>

        {!loaded ? (
          <p className="text-sm text-slate-500" role="status">
            Loading…
          </p>
        ) : filteredUsers.length === 0 ? (
          <p className="text-sm text-slate-500">No users found.</p>
        ) : (
          <ul className="space-y-3">
            {filteredUsers.map((user) => (
              <li key={user.id} className="border border-line bg-white p-4">
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {user.name || "—"}{" "}
                      <span className="font-normal text-slate-500">· {user.email}</span>
                    </p>
                    {user.phone && <p className="text-xs text-slate-400">{user.phone}</p>}
                    {user.address && (
                      <p className="break-words text-xs text-slate-400">{user.address}</p>
                    )}
                    <p className="text-xs text-slate-400">
                      Joined {new Date(user.createdAt ?? Date.now()).toLocaleDateString()}
                      {user.lastSignInAt
                        ? ` · Last seen ${new Date(user.lastSignInAt).toLocaleDateString()}`
                        : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenUser(user)}
                    className="rounded-full border border-line px-3 py-1.5 text-xs font-bold text-navy transition hover:border-navy"
                  >
                    Open user →
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-black uppercase ${
                      user.role === "owner"
                        ? "bg-ink text-white"
                        : user.role === "admin"
                          ? "bg-amber-100 text-amber-800"
                          : user.role === "staff"
                            ? "bg-navy text-white"
                            : "bg-sky text-navy"
                    }`}
                  >
                    {user.role || "customer"}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-black uppercase ${
                      user.tier === "pro" ? "bg-emerald-100 text-emerald-700" : "bg-mist text-muted"
                    }`}
                  >
                    {user.tier || "free"}
                  </span>
                  {canEditRoles && user.role !== "owner" && (
                    <label className="text-[11px] font-bold text-slate-500">
                      Role{" "}
                      <select
                        value={user.role || "customer"}
                        disabled={busyUserId === user.id}
                        onChange={(e) =>
                          void changeRole(user.id, e.target.value as "customer" | "staff" | "admin")
                        }
                        className="ml-1 rounded-lg border border-line bg-white px-2 py-1 text-[11px] font-bold text-ink"
                      >
                        <option value="customer">Customer</option>
                        <option value="staff">Staff</option>
                        <option value="admin">Admin</option>
                      </select>
                    </label>
                  )}
                  <button
                    type="button"
                    disabled={busyUserId === user.id}
                    onClick={() => void changeTier(user.id, user.tier === "pro" ? "free" : "pro")}
                    className="rounded-full border border-line px-3 py-1 text-[11px] font-bold text-navy transition hover:border-navy disabled:opacity-60"
                  >
                    {user.tier === "pro" ? "Make free" : "Make pro"}
                  </button>
                  {canDeleteUser && user.role !== "owner" && (
                    <button
                      type="button"
                      disabled={busyUserId === user.id}
                      onClick={() => void deleteAccount(user.id, user.email)}
                      className="rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                    >
                      Delete account
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <Pager
          page={userData.page}
          totalPages={userData.page + (userData.hasMore ? 1 : 0)}
          onPage={(page) => void loadUsers(page)}
        />
    </div>
  );
}

/** All users' robot profiles in one place (Users -> Robot Profiles sub-tab). */
export function AdminRobotProfiles({
  setMessage,
  canDelete,
}: {
  setMessage: (msg: string) => void;
  canDelete: boolean;
}) {
  const [users, setUsers] = useState<UserDirRow[] | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const params = new URLSearchParams({ page: "1", limit: String(PAGE_SIZE) });
        const response = await fetch(`/api/admin/users?${params}`);
        const body = response.ok ? await response.json() : { users: [] };
        if (!active) return;
        setUsers(
          ((body.users ?? []) as ManagedUser[]).map((user) => ({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role as UserDirRow["role"],
            tier: user.tier as UserDirRow["tier"],
          }))
        );
      } catch {
        if (active) setUsers([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (users === null) {
    return (
      <p className="text-sm text-slate-500" role="status">
        Loading…
      </p>
    );
  }

  const needle = search.trim().toLowerCase();
  const filtered = needle
    ? users.filter((user) =>
        `${user.name ?? ""} ${user.email ?? ""}`.toLowerCase().includes(needle)
      )
    : users;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users…"
          aria-label="Search users"
          className={`w-full sm:w-64 ${inputClass}`}
        />
        <button
          type="button"
          onClick={() => setSearch("")}
          className="rounded-lg border border-line bg-white px-4 py-2.5 text-xs font-black text-navy transition hover:border-navy"
        >
          Clear
        </button>
      </div>
      {filtered.length === 0 ? (
        <p className="text-sm text-slate-500">No users found.</p>
      ) : (
        filtered.map((user) => (
          <section key={user.id} className="border border-line bg-white p-4">
            <p className="truncate text-sm font-bold">
              {user.name || "—"}{" "}
              <span className="font-normal text-slate-500">· {user.email}</span>
            </p>
            <UserProjectProfiles
              userId={user.id}
              email={user.email}
              setMessage={setMessage}
              canDelete={canDelete}
              kind="robots"
            />
          </section>
        ))
      )}
    </div>
  );
}
