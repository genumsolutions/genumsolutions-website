"use client";

import { useEffect, useState } from "react";
import { inputClass } from "../../lib/styles";
import AdminServices from "./AdminServices";
import AdminJournal from "./AdminJournal";
import AdminSubTabs from "./AdminSubTabs";
import { LoadingRow, PanelCard, SaveBar, editorCardTitle } from "./admin-helpers";

type Props = {
  setMessage: (msg: string) => void;
  canDelete: boolean;
};

// One flat strip for the whole Content section. The services and journal
// sections used to render a second (and third) sub-tab row underneath this
// one; the owner asked for a single set of sub-tabs, so every leaf section is
// listed here instead.
const SUBTABS = [
  "Services",
  "Pricing",
  "Settings",
  "Journal",
  "Categories",
  "Tags",
  "Home copy",
] as const;
type SubTab = (typeof SUBTABS)[number];

export default function AdminContent({ setMessage, canDelete }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [homeTitle, setHomeTitle] = useState("");
  const [homeBody, setHomeBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [subTab, setSubTab] = useState<SubTab>("Services");

  useEffect(() => {
    void fetch("/api/admin/content")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((content) => {
        setHomeTitle(content.homeTitle || "");
        setHomeBody(content.homeBody || "");
      })
      .catch(() => setMessage("Could not load site content."))
      .finally(() => setLoaded(true));
  }, [setMessage]);

  async function save(event?: React.FormEvent) {
    event?.preventDefault();
    if (!homeTitle.trim() || !homeBody.trim()) {
      setMessage("Homepage title and body are required.");
      return;
    }
    setBusy(true);
    // U-48: try/catch/finally. Previously `busy` was released on the error and
    // success branches only — a thrown fetch (offline) left the Save button
    // disabled on "Saving..." forever.
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ homeTitle: homeTitle.trim(), homeBody: homeBody.trim() }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(result.error || "Could not save content.");
        return;
      }
      setMessage("Site content saved.");
    } catch {
      setMessage("Could not reach the server to save the content.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      <AdminSubTabs items={SUBTABS} value={subTab} onChange={setSubTab} label="Content sections" />

      {(subTab === "Services" || subTab === "Pricing" || subTab === "Settings") && (
        <AdminServices setMessage={setMessage} canDelete={canDelete} section={subTab} />
      )}

      {(subTab === "Journal" || subTab === "Categories" || subTab === "Tags") && (
        <AdminJournal setMessage={setMessage} canDelete={canDelete} section={subTab} />
      )}

      {subTab === "Home copy" && (
        <div className="space-y-6">
          <PanelCard>
            <h2 className={editorCardTitle}>Homepage copy</h2>
            {!loaded ? (
              <LoadingRow className="mt-3" />
            ) : (
              <form onSubmit={save} className="mt-5 grid gap-4">
                <label className="min-w-0 text-sm font-bold">
                  Homepage title
                  <textarea
                    value={homeTitle}
                    onChange={(e) => setHomeTitle(e.target.value)}
                    rows={2}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Homepage body
                  <textarea
                    value={homeBody}
                    onChange={(e) => setHomeBody(e.target.value)}
                    rows={8}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <SaveBar>
                  <button
                    type="submit"
                    disabled={busy}
                    className="bg-gold px-5 py-3 text-sm font-black text-ink transition hover:bg-gold-dark disabled:opacity-60"
                  >
                    {busy ? "Saving..." : "Save content"}
                  </button>
                </SaveBar>
              </form>
            )}
          </PanelCard>
        </div>
      )}
    </div>
  );
}
