"use client";

import { useEffect, useState } from "react";
import type { JournalItem } from "./admin-types";
import { EmptyState, PanelCard, panelListSection, panelTitle } from "./admin-helpers";
import AdminSubTabs from "./AdminSubTabs";

// U-UI2 (2026-11-14): sub-tabs for Journal tab — mirroring the 3D Products pattern.
// Only one sub-tab is visible at a time; the strip scrolls with the panel.
const JOURNAL_SUBTABS = ["Posts", "Categories", "Tags"] as const;
type JournalSubTab = (typeof JOURNAL_SUBTABS)[number];

export default function AdminJournal({
  setMessage,
  canDelete,
}: {
  setMessage: (msg: string) => void;
  canDelete: boolean;
}) {
  const [posts, setPosts] = useState<JournalItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [subTab, setSubTab] = useState<JournalSubTab>("Posts");

  useEffect(() => {
    void fetch("/api/admin/journal")
      .then((r) => r.json())
      .then((d) => setPosts(d.posts ?? []))
      .catch(() => setMessage("Could not load journal data."))
      .finally(() => setLoaded(true));
  }, [setMessage]);
  // TypeScript suppression: canDelete prop received from parent but not used in this version
  void canDelete;

  const countBy = (values: string[]) =>
    Array.from(
      values.reduce((map, value) => {
        const key = value.trim() || "Uncategorised";
        map.set(key, (map.get(key) ?? 0) + 1);
        return map;
      }, new Map<string, number>())
    ).sort(([a], [b]) => a.localeCompare(b));
  const categories = countBy(posts.map((post) => post.tag.split("·")[0] ?? ""));
  const tags = countBy(posts.map((post) => post.tag));

  return (
    <section aria-label="Journal administration" className="mt-4">
      <AdminSubTabs
        items={JOURNAL_SUBTABS}
        value={subTab}
        onChange={setSubTab}
        label="Journal sections"
      />

      <div className="mt-4 grid min-w-0 gap-4 xl:grid-cols-[1fr_1.3fr]">
        {subTab === "Posts" && (
          <section aria-label="Journal post list" className={panelListSection}>
            <PanelCard>
              <h2 className={panelTitle}>Journal posts ({posts.length})</h2>
              <p className="text-sm text-slate-500">
                Published posts appear on /journal and in the native app Journal screen. Editing
                here updates the DB - both clients render the latest copy.
              </p>
              {loaded ? (
                <div className="mt-3 divide-y divide-line">
                  {posts.map((p) => (
                    <div key={p.id} className="items-center">
                      <div>
                        <span className="block">
                          <strong>{p.title}</strong> <span className="text-slate-400">{p.tag}</span>
                        </span>
                        {!p.active && (
                          <span className="ml-2 text-[10px] font-black uppercase text-red-500">
                            hidden
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState>No journal posts yet.</EmptyState>
              )}
            </PanelCard>
          </section>
        )}

        {subTab === "Categories" && (
          <PanelCard>
            <h2 className={panelTitle}>Journal categories ({categories.length})</h2>
            <p className="mt-1 text-xs text-slate-500">
              Derived from the segment before “·” in each post tag.
            </p>
            {categories.length === 0 ? (
              <EmptyState className="mt-3">No categories yet.</EmptyState>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {categories.map(([name, count]) => (
                  <li key={name} className="flex items-center justify-between py-2 text-sm">
                    <span className="font-bold">{name}</span>
                    <span className="text-slate-500">
                      {count} post{count === 1 ? "" : "s"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </PanelCard>
        )}

        {subTab === "Tags" && (
          <PanelCard>
            <h2 className={panelTitle}>Journal tags ({tags.length})</h2>
            <p className="mt-1 text-xs text-slate-500">
              Every tag currently used by a journal post.
            </p>
            {tags.length === 0 ? (
              <EmptyState className="mt-3">No tags yet.</EmptyState>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {tags.map(([name, count]) => (
                  <li key={name} className="flex items-center justify-between py-2 text-sm">
                    <span className="font-bold">{name}</span>
                    <span className="text-slate-500">{count}</span>
                  </li>
                ))}
              </ul>
            )}
          </PanelCard>
        )}
      </div>
    </section>
  );
}
