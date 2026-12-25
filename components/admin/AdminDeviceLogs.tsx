"use client";

import { useEffect, useState } from "react";
import { EmptyState, LoadingRow, PanelCard, panelTitle } from "./admin-helpers";

type Row = {
  id?: string;
  device_id: string | null;
  level: string;
  message: string;
  detail: Record<string, unknown>;
  created_at: string;
};

export default function AdminDeviceLogs() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void load();
  }, []);

  async function load() {
    setLoaded(false);
    setError(null);
    try {
      const res = await fetch("/api/admin/device-logs");
      const json = (await res.json().catch(() => null)) as { rows?: Row[]; error?: string } | null;
      if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
      setRows(Array.isArray(json?.rows) ? json.rows : []);
    } catch (e) {
      setRows([]);
      setError(e instanceof Error ? e.message : "Could not load device logs.");
    } finally {
      setLoaded(true);
    }
  }

  return (
    <section aria-label="Device logs" className="space-y-4">
      <PanelCard>
        <h2 className={panelTitle}>Device logs</h2>
        <p className="mt-1 text-xs text-slate-500">
          Boot, usage and health events from connected devices, newest first.
        </p>
        {!loaded ? (
          <LoadingRow className="mt-3" />
        ) : error ? (
          <p className="mt-3 border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
            {error}{" "}
            <button
              type="button"
              onClick={() => void load()}
              className="ml-1 underline underline-offset-2"
            >
              Retry
            </button>
          </p>
        ) : rows.length === 0 ? (
          <EmptyState className="mt-2">No device logs yet.</EmptyState>
        ) : (
          <ul className="mt-3 space-y-2">
            {rows.map((r, i) => (
              <li key={r.id || i} className="border border-line bg-white px-3 py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs uppercase text-slate-400">{r.level}</span>
                  <span className="ml-auto text-xs text-slate-400">
                    {new Date(r.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink">{r.message}</p>
              </li>
            ))}
          </ul>
        )}
      </PanelCard>
    </section>
  );
}
