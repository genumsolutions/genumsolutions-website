"use client";

import { useState } from "react";
import AdminSubTabs from "./AdminSubTabs";
import AdminUsers, { AdminRobotProfiles } from "./AdminUsers";
import AdminMessages from "./AdminMessages";
import AdminUserLogs from "./AdminUserLogs";
import AdminProfileEntries from "./AdminProfileEntries";
import AdminLogs from "./AdminLogs";
import AdminDeviceLogs from "./AdminDeviceLogs";
import AdminDangerZone from "./AdminDangerZone";

// One Users tab, one set of sub-tabs — same order and words as the pro app
// (Users | Robot Profiles | Activity | Profile Entries | Crash Reports |
// Danger Zone), plus Messages (customer messages + newsletter) which only the
// website exposes. Each panel is shown alone so nothing is stacked.
const SECTIONS = [
  "Users",
  "Messages",
  "Robot Profiles",
  "Activity",
  "Profile Entries",
  "Crash Reports",
  "Danger Zone",
] as const;
type Section = (typeof SECTIONS)[number];

const HINTS: Record<Section, string> = {
  Users: "Accounts, roles, tiers and one layered page per user.",
  Messages: "Customer messages and newsletter subscribers.",
  "Robot Profiles": "Per-user robot settings, one section per user.",
  Activity: "Every user action logged by the app, newest first.",
  "Profile Entries": "Per-user car and project profile entries, newest first.",
  "Crash Reports": "Car crash reports, app logs and device logs.",
  "Danger Zone": "Fleet-wide reset actions. Admin or owner only.",
};

export default function AdminUsersHub({
  setMessage,
  canDelete,
  currentRole,
}: {
  setMessage: (msg: string) => void;
  canDelete: boolean;
  currentRole: "staff" | "admin" | "owner";
}) {
  const [section, setSection] = useState<Section>("Users");

  return (
    <section aria-label="User management" className="mt-4 space-y-4">
      <AdminSubTabs
        items={SECTIONS}
        value={section}
        onChange={setSection}
        label="Users sections"
      />
      <p className="text-xs text-slate-500">{HINTS[section]}</p>
      <div>
        {section === "Users" && (
          <AdminUsers
            setMessage={setMessage}
            canDelete={canDelete}
            currentRole={currentRole}
          />
        )}
        {section === "Messages" && (
          <AdminMessages setMessage={setMessage} canDelete={canDelete} />
        )}
        {section === "Robot Profiles" && (
          <AdminRobotProfiles setMessage={setMessage} canDelete={canDelete} />
        )}
        {section === "Activity" && <AdminUserLogs />}
        {section === "Profile Entries" && <AdminProfileEntries />}
        {section === "Crash Reports" && (
          <div className="space-y-4">
            <AdminLogs />
            <AdminDeviceLogs />
          </div>
        )}
        {section === "Danger Zone" && (
          <AdminDangerZone setMessage={setMessage} canDelete={canDelete} />
        )}
      </div>
    </section>
  );
}
