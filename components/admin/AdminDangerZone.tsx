"use client";

import { useState } from "react";
import { PanelCard, panelTitle } from "./admin-helpers";

type Action = "clearPreferences" | "clearLogs" | "freshStart";

const ACTIONS: {
  id: Action;
  title: string;
  body: string;
  confirm: string;
}[] = [
  {
    id: "clearPreferences",
    title: "Clear user preferences",
    body: "Deletes robot settings, car profiles, control profiles and user preference files for every user. Accounts and devices stay.",
    confirm:
      "Clear user preferences for every user?\n\nRobot settings, car profiles, control profiles and preference files will be deleted. Accounts and devices stay. This cannot be undone.",
  },
  {
    id: "freshStart",
    title: "Fresh start all car data",
    body: "Deletes all user car data: preferences, car and control profiles, telemetry, connection sessions, device links, all logs and queued resets. Accounts and paired devices stay.",
    confirm:
      "Fresh start all car data for every user?\n\nPreferences, car/control profiles, telemetry, connection sessions, device links, all logs and queued resets will be deleted. Accounts and paired devices stay. This cannot be undone.",
  },
  {
    id: "clearLogs",
    title: "Clear all logs",
    body: "Deletes crash reports, app logs, device logs, user activity logs and profile entries for every user. Accounts stay.",
    confirm:
      "Clear all logs for every user?\n\nCrash reports, app logs, device logs, user activity logs and profile entries will be deleted. Accounts stay. This cannot be undone.",
  },
];

export default function AdminDangerZone({
  setMessage,
  canDelete,
}: {
  setMessage: (msg: string) => void;
  canDelete: boolean;
}) {
  const [busy, setBusy] = useState<Action | "">("");
  const [result, setResult] = useState<string>("");

  async function run(action: (typeof ACTIONS)[number]) {
    if (busy) return;
    if (!window.confirm(action.confirm)) return;
    setBusy(action.id);
    setResult("");
    try {
      const response = await fetch("/api/admin/danger-zone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: action.id }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        const text = body.error || "Could not run the reset action.";
        setMessage(text);
        setResult(text);
        return;
      }
      const total = Object.values(
        (body.counts ?? {}) as Record<string, number>
      ).reduce((sum, n) => sum + Number(n || 0), 0);
      const text = `${action.title}: done. ${total} row(s) deleted.`;
      setMessage(text);
      setResult(text);
    } finally {
      setBusy("");
    }
  }

  if (!canDelete) {
    return (
      <PanelCard>
        <h2 className={panelTitle}>Danger zone</h2>
        <p className="mt-1 text-xs text-slate-500">
          Only an admin or the owner can run fleet reset actions.
        </p>
      </PanelCard>
    );
  }

  return (
    <div className="space-y-4">
      {result && (
        <p className="border border-line bg-white px-3 py-2 text-xs font-bold text-navy">
          {result}
        </p>
      )}
      {ACTIONS.map((action) => (
        <PanelCard key={action.id} className="border-red-200">
          <h2 className="font-display text-lg font-bold text-red-700">
            {action.title}
          </h2>
          <p className="mt-1 text-xs text-slate-500">{action.body}</p>
          <button
            type="button"
            disabled={busy !== ""}
            onClick={() => void run(action)}
            className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-xs font-black text-red-700 transition hover:bg-red-50 disabled:opacity-50"
          >
            {busy === action.id ? "Working…" : action.title}
          </button>
        </PanelCard>
      ))}
    </div>
  );
}
