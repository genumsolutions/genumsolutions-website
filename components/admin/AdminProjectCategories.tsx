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

type CategoryRow = {
  id: string;
  name: string;
  icon: string;
  car_type: string | null;
  deck_type: string;
  sort_order: number;
};

const DECK_TYPES = ["drive", "relay", "flight", "monitor", "remote"] as const;

const emptyCategory: CategoryRow = {
  id: "",
  name: "",
  icon: "",
  car_type: null,
  deck_type: "drive",
  sort_order: 0,
};

export default function AdminProjectCategories({
  setMessage,
}: {
  setMessage: (msg: string) => void;
}) {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [category, setCategory] = useState<CategoryRow>(emptyCategory);
  const [busy, setBusy] = useState(false);

  async function loadCategories() {
    setLoaded(false);
    try {
      const response = await fetch("/api/admin/project-categories");
      if (!response.ok) throw new Error();
      const data = await response.json();
      setCategories(data.categories ?? []);
    } catch {
      setMessage("Could not load project categories.");
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => {
    void loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateCategory<K extends keyof CategoryRow>(key: K, value: CategoryRow[K]) {
    setCategory((current) => ({ ...current, [key]: value }));
  }

  function startEdit(item: CategoryRow) {
    setCategory({ ...item });
    setMessage("");
    focusEditor("project-category-editor");
  }

  async function saveCategory(event?: React.FormEvent) {
    event?.preventDefault();
    if (!category.id || !category.name.trim()) {
      setMessage("Category name is required.");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        ...category,
        name: category.name.trim(),
        icon: category.icon.trim(),
        car_type: category.car_type?.trim() || null,
        sort_order: Math.max(0, Math.round(Number(category.sort_order) || 0)),
      };
      const response = await fetch("/api/admin/project-categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(result.error || "Could not save the project category.");
        return;
      }
      const saved = (result.category ?? payload) as CategoryRow;
      setCategories((current) =>
        current
          .map((item) => (item.id === saved.id ? saved : item))
          .sort((a, b) => a.sort_order - b.sort_order)
      );
      setCategory(saved);
      setMessage("Project category saved.");
    } catch {
      setMessage("Could not reach the server to save the project category.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <PanelCard>
        <h2 className={panelTitle}>Project categories ({categories.length})</h2>
        <p className="mt-1 text-xs text-slate-500">
          The 7 fixed categories shown on /projects, /about and the Control Panel. The slug is
          fixed; edit the name, icon, car type, deck type and order.
        </p>
        {!loaded ? (
          <LoadingRow className="mt-3" />
        ) : categories.length === 0 ? (
          <EmptyState className="mt-3">No project categories found.</EmptyState>
        ) : (
          <div className="mt-3 divide-y divide-line">
            {categories.map((item) => (
              <div key={item.id} className={`${cardRow} items-center`}>
                <div className={cardRowText}>
                  <span className="block font-bold">{item.name}</span>
                  <span className="text-xs text-slate-500">
                    {item.id} · deck {item.deck_type} · order {item.sort_order}
                    {item.icon ? ` · icon ${item.icon}` : ""}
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
            ))}
          </div>
        )}
      </PanelCard>

      <section
        id="project-category-editor"
        aria-label="Project category editor"
        className="min-w-0"
      >
        <form onSubmit={saveCategory} className={editorCard}>
          <h2 className={editorCardTitle}>
            {category.id ? `Edit category: ${category.id}` : "Select a category to edit"}
          </h2>
          {category.id && (
            <>
              <p className="mt-1 text-xs text-slate-500">
                Slug <strong>{category.id}</strong> is fixed (used by the app and project files).
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="min-w-0 text-sm font-bold sm:col-span-2">
                  Name
                  <input
                    value={category.name}
                    onChange={(e) => updateCategory("name", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Icon (Feather icon name)
                  <input
                    value={category.icon}
                    onChange={(e) => updateCategory("icon", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                    placeholder="cpu"
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Car type (optional)
                  <input
                    value={category.car_type ?? ""}
                    onChange={(e) => updateCategory("car_type", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                    placeholder="4wd4m"
                  />
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Deck type
                  <select
                    value={category.deck_type}
                    onChange={(e) => updateCategory("deck_type", e.target.value)}
                    className={`mt-2 w-full ${inputClass}`}
                  >
                    {DECK_TYPES.map((deck) => (
                      <option key={deck} value={deck}>
                        {deck}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="min-w-0 text-sm font-bold">
                  Sort order
                  <input
                    type="number"
                    value={category.sort_order}
                    onChange={(e) => updateCategory("sort_order", Number(e.target.value))}
                    className={`mt-2 w-full ${inputClass}`}
                  />
                </label>
              </div>
              <SaveBar>
                <button
                  type="submit"
                  disabled={busy}
                  className="bg-gold px-5 py-3 text-sm font-black text-ink transition hover:bg-gold-dark disabled:opacity-60"
                >
                  {busy ? "Saving..." : "Save category"}
                </button>
                <button
                  type="button"
                  onClick={() => setCategory(emptyCategory)}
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
