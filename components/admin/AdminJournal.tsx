"use client";

import { FormEvent, useEffect, useState } from "react";
import type { JournalItem } from "./admin-types";
import { emptyJournal } from "./admin-types";
import {
  EmptyState,
  LoadingRow,
  RowActions,
  SaveBar,
  editorCard,
  editorCardTitle,
  focusEditor,
  panelListSection,
  panelTitle,
  PanelCard,
} from "./admin-helpers";
import { inputClass } from "../../lib/styles";
import AdminSubTabs from "./AdminSubTabs";

// U-UI2 (2026-11-14): sub-tabs for Journal tab.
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
  const [post, setPost] = useState<JournalItem>(emptyJournal);
  const [busy, setBusy] = useState(false);
  const [subTab, setSubTab] = useState<JournalSubTab>("Posts");

  useEffect(() => {
    void fetch("/api/admin/journal")
      .then((r) => r.json())
      .then((d) => setPosts(d.posts ?? []))
      .catch(() => setMessage("Could not load journal data."))
      .finally(() => setLoaded(true));
  }, [setMessage]);

  function updatePost(key: keyof JournalItem, value: string | number | boolean) {
    setPost((current) => ({ ...current, [key]: value }));
  }

  async function savePost(event?: FormEvent) {
    event?.preventDefault();
    if (!post.id.trim() || !post.title.trim()) {
      setMessage("Journal post needs at least an id and title.");
      return;
    }
    setBusy(true);
    const payload = {
      ...post,
      id: post.id.trim(),
    };
    try {
      const response = await fetch("/api/admin/journal", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(result.error || "Could not save journal post.");
        return;
      }
      const saved: JournalItem = result.post ?? payload;
      setPosts((current) =>
        [...current.filter((p) => p.id !== saved.id), saved].sort(
          (a, b) => a.sortOrder - b.sortOrder
        )
      );
      setPost(emptyJournal);
      setMessage("Journal post saved.");
    } catch {
      setMessage("Could not reach the server to save the journal post.");
    } finally {
      setBusy(false);
    }
  }

  async function removePost(id: string) {
    if (!window.confirm(`Delete journal post ${id}?`)) return;
    const response = await fetch(`/api/admin/journal?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (response.ok) {
      setPosts((current) => current.filter((p) => p.id !== id));
      setMessage("Journal post deleted.");
      if (post.id === id) setPost(emptyJournal);
    } else {
      const result = await response.json().catch(() => ({}));
      setMessage(result.error || "Could not delete journal post.");
    }
  }

  async function toggleVisibility(item: JournalItem) {
    const payload = { ...item, active: !item.active };
    const response = await fetch("/api/admin/journal", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (response.ok) {
      setPosts((current) => current.map((p) => (p.id === item.id ? payload : p)));
      setMessage(item.active ? "Journal post hidden." : "Journal post shown.");
    }
  }

  const countBy = (values: string[]) =>
    Array.from(
      values.reduce((map, value) => {
        const key = value.trim() || "Uncategorised";
        map.set(key, (map.get(key) ?? 0) + 1);
        return map;
      }, new Map<string, number>())
    ).sort(([a], [b]) => a.localeCompare(b));
  const categories = countBy(posts.map((p) => p.tag.split("·")[0] ?? ""));
  const tags = countBy(posts.map((p) => p.tag));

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
                    <div key={p.id} className="flex items-center justify-between gap-3 py-2">
                      <div className="min-w-0">
                        <span className="block">
                          <strong>{p.title}</strong> <span className="text-slate-400">{p.tag}</span>
                        </span>
                        {!p.active && (
                          <span className="ml-2 text-[10px] font-black uppercase text-red-500">
                            hidden
                          </span>
                        )}
                      </div>
                      <RowActions
                        actions={[
                          {
                            label: "Edit",
                            tone: "navy",
                            onClick: () => {
                              setPost(p);
                              focusEditor("journal-editor");
                            },
                          },
                          {
                            label: p.active ? "Hide" : "Show",
                            tone: "ink",
                            onClick: () => void toggleVisibility(p),
                          },
                          {
                            label: "Delete",
                            tone: "red",
                            show: canDelete,
                            onClick: () => void removePost(p.id),
                          },
                        ]}
                      />
                    </div>
                  ))}
                  {posts.length === 0 && <EmptyState>No journal posts yet.</EmptyState>}
                </div>
              ) : (
                <LoadingRow className="mt-3" />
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

        {subTab === "Posts" && (
          <section id="journal-editor" aria-label="Journal editor" className="min-w-0">
            <form onSubmit={savePost} className={editorCard}>
              <h2 className={editorCardTitle}>
                {posts.some((p) => p.id === post.id) ? `Edit ${post.id}` : "Add a new journal post"}
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="min-w-0 text-sm font-bold">
                  Id
                  <input
                    value={post.id}
                    onChange={(e) => updatePost("id", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                    placeholder="e.g. esp32-beginner-project"
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Tag
                  <input
                    value={post.tag}
                    onChange={(e) => updatePost("tag", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                    placeholder="Tutorial · Robotics"
                  />
                </label>
                <label className="min-w-0 text-sm font-bold sm:col-span-2">
                  Title
                  <input
                    value={post.title}
                    onChange={(e) => updatePost("title", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold sm:col-span-2">
                  Excerpt (shown on the journal list)
                  <textarea
                    value={post.text}
                    onChange={(e) => updatePost("text", e.target.value)}
                    rows={3}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold sm:col-span-2">
                  Article body (blank line between paragraphs)
                  <textarea
                    value={post.body}
                    onChange={(e) => updatePost("body", e.target.value)}
                    rows={12}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Sort Order
                  <input
                    type="number"
                    value={post.sortOrder}
                    onChange={(e) => updatePost("sortOrder", Number(e.target.value))}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="flex items-center gap-2 text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={post.active}
                    onChange={(e) => updatePost("active", e.target.checked)}
                    className="h-4 w-4"
                  />{" "}
                  Active (visible on site)
                </label>
              </div>
              <SaveBar>
                <button
                  type="submit"
                  disabled={busy}
                  className="bg-gold px-5 py-3 text-sm font-black text-ink transition hover:bg-gold-dark disabled:opacity-60"
                >
                  {busy ? "Saving..." : "Save post"}
                </button>
                {post.id && (
                  <button
                    type="button"
                    onClick={() => setPost(emptyJournal)}
                    className="border border-line px-5 py-3 text-sm font-black text-ink transition hover:border-navy"
                  >
                    New post
                  </button>
                )}
              </SaveBar>
            </form>
          </section>
        )}
      </div>
    </section>
  );
}
