"use client";

import { useEffect, useState } from "react";
import { inputClass } from "../../lib/styles";
import { cardRow, cardRowText } from "../../lib/styles";
import {
  EmptyState,
  LoadingRow,
  PanelCard,
  SaveBar,
  editorCard,
  editorCardTitle,
  focusEditor,
  panelTitle,
} from "./admin-helpers";

type ManagedMode = {
  id: string;
  name: string;
  token: string;
  deviceIndex: number;
  car: string;
  wheel: string;
  steering: string;
  sensors: string[];
  transport: string[];
  remoteWith: string;
  controls: string[];
  requiresConnection: boolean;
  blurb: string;
  sortOrder: number;
  isPlanned: boolean;
};

const listText = (items: string[]) => items.join(", ");
const parseTextList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const emptyMode: ManagedMode = {
  id: "",
  name: "",
  token: "",
  deviceIndex: 0,
  car: "",
  wheel: "",
  steering: "",
  sensors: [],
  transport: [],
  remoteWith: "",
  controls: [],
  requiresConnection: true,
  blurb: "",
  sortOrder: 1000,
  isPlanned: false,
};

export default function AdminCarModes({ setMessage }: { setMessage: (msg: string) => void }) {
  const [modes, setModes] = useState<ManagedMode[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<ManagedMode>(emptyMode);
  const [busy, setBusy] = useState(false);

  async function loadModes() {
    setLoaded(false);
    try {
      const response = await fetch("/api/admin/car-modes?limit=100&page=1");
      if (!response.ok) throw new Error();
      const data = await response.json();
      setModes(data.modes ?? []);
    } catch {
      setMessage("Could not load car modes.");
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => {
    void loadModes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateMode<K extends keyof ManagedMode>(key: K, value: ManagedMode[K]) {
    setMode((current) => ({ ...current, [key]: value }));
  }

  function startEdit(item: ManagedMode) {
    setMode({ ...item });
    setMessage("");
    focusEditor("car-mode-editor");
  }

  async function saveMode(event?: React.FormEvent) {
    event?.preventDefault();
    if (!mode.id) {
      setMessage("Pick a mode to edit first.");
      return;
    }
    if (!mode.name.trim()) {
      setMessage("Mode name is required.");
      return;
    }
    setBusy(true);
    try {
      const payload: ManagedMode = {
        ...mode,
        name: mode.name.trim(),
        car: mode.car.trim(),
        wheel: mode.wheel.trim(),
        steering: mode.steering.trim(),
        remoteWith: mode.remoteWith.trim(),
        blurb: mode.blurb.trim(),
        sortOrder: Math.max(0, Math.round(Number(mode.sortOrder) || 0)),
      };
      const response = await fetch("/api/admin/car-modes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(result.error || "Could not save the car mode.");
        return;
      }
      setModes((current) =>
        current
          .map((item) => (item.id === payload.id ? payload : item))
          .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      );
      setMessage("Car mode saved.");
    } catch {
      setMessage("Could not reach the server to save the car mode.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <PanelCard>
        <h2 className={panelTitle}>Car modes ({modes.length})</h2>
        <p className="mt-1 text-xs text-slate-500">
          Shared with the app. Token and device index come from the firmware and are not editable
          here. Retired website-car rows are kept as history.
        </p>
        {!loaded ? (
          <LoadingRow className="mt-3" />
        ) : modes.length === 0 ? (
          <EmptyState className="mt-3">No car modes found.</EmptyState>
        ) : (
          <div className="mt-3 divide-y divide-line">
            {modes.map((item) => {
              const retired = item.token === "ESP_CLI" || item.token === "ESP_SER";
              return (
                <div key={item.id} className={`${cardRow} items-center`}>
                  <div className={cardRowText}>
                    <span className="block font-bold">{item.name}</span>
                    <span className="text-xs text-slate-500">
                      {item.id} · token {item.token} · index {item.deviceIndex}
                      {item.isPlanned ? " · coming soon" : ""}
                      {retired ? " · retired" : ""}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="text-xs font-bold text-navy underline"
                  >
                    Edit
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </PanelCard>

      <section id="car-mode-editor" aria-label="Car mode editor" className="min-w-0">
        <form onSubmit={saveMode} className={editorCard}>
          <h2 className={editorCardTitle}>
            {mode.id ? `Edit mode: ${mode.id}` : "Select a mode to edit"}
          </h2>
          {mode.id && (
            <>
              <p className="mt-1 text-xs text-slate-500">
                Token <strong>{mode.token || "—"}</strong> · device index{" "}
                <strong>{mode.deviceIndex}</strong> (firmware fixed)
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="min-w-0 text-sm font-bold sm:col-span-2">
                  Name
                  <input
                    value={mode.name}
                    onChange={(e) => updateMode("name", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Car label
                  <input
                    value={mode.car}
                    onChange={(e) => updateMode("car", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Remote with
                  <input
                    value={mode.remoteWith}
                    onChange={(e) => updateMode("remoteWith", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Wheel / motors
                  <input
                    value={mode.wheel}
                    onChange={(e) => updateMode("wheel", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Steering
                  <input
                    value={mode.steering}
                    onChange={(e) => updateMode("steering", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Sensors (comma separated)
                  <input
                    value={listText(mode.sensors)}
                    onChange={(e) => updateMode("sensors", parseTextList(e.target.value))}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Transport (comma separated: ble, wifi, classic-bt, rf)
                  <input
                    value={listText(mode.transport)}
                    onChange={(e) => updateMode("transport", parseTextList(e.target.value))}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold sm:col-span-2">
                  Controls (comma separated, e.g. drive-tank, drive-2wd1m)
                  <input
                    value={listText(mode.controls)}
                    onChange={(e) => updateMode("controls", parseTextList(e.target.value))}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold sm:col-span-2">
                  Blurb
                  <textarea
                    value={mode.blurb}
                    onChange={(e) => updateMode("blurb", e.target.value)}
                    rows={3}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Sort order
                  <input
                    type="number"
                    value={mode.sortOrder}
                    onChange={(e) => updateMode("sortOrder", Number(e.target.value))}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <div className="grid content-center gap-2">
                  <label className="flex items-center gap-2 text-sm font-bold">
                    <input
                      type="checkbox"
                      checked={mode.requiresConnection}
                      onChange={(e) => updateMode("requiresConnection", e.target.checked)}
                      className="h-4 w-4"
                    />{" "}
                    Requires connection
                  </label>
                  <label className="flex items-center gap-2 text-sm font-bold">
                    <input
                      type="checkbox"
                      checked={mode.isPlanned}
                      onChange={(e) => updateMode("isPlanned", e.target.checked)}
                      className="h-4 w-4"
                    />{" "}
                    Coming soon (no firmware yet)
                  </label>
                </div>
              </div>
              <SaveBar>
                <button
                  type="submit"
                  disabled={busy}
                  className="bg-gold px-5 py-3 text-sm font-black text-ink transition hover:bg-gold-dark disabled:opacity-60"
                >
                  {busy ? "Saving..." : "Save mode"}
                </button>
                <button
                  type="button"
                  onClick={() => setMode(emptyMode)}
                  className="border border-line px-5 py-3 text-sm font-black text-ink transition hover:border-navy"
                >
                  Clear
                </button>
              </SaveBar>
            </>
          )}
        </form>
      </section>
    </div>
  );
}
