"use client";

import { useState, useMemo } from "react";
import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import type { Product } from "../lib/catalog";
import { paginate, PAGE_SIZE } from "../lib/catalog";
import { useCart } from "./cart-provider";
import ProductCard from "./ProductCard";
import { comingSoonProjects, normalizeProjectCategory } from "../lib/project-registry";

export type ProjectCategoryEntry = {
  id: string;
  name: string;
  productCount: number;
};

// U-47 (2026-09-27, owner): ONE unified projects grid — no more Packages /
// Robot-Cars tabs. Every project package displays as a card; the category
// selector filters by the SIX owner-named categories (Robo Car, Smart Home,
// Smart Farm, Smart City, Smart Dustbin, Aerial Drones) read from
// project_categories in the DB. Empty categories show as coming soon.
export default function ProjectsCatalog({
  products = [],
  categories = [],
  includeKits = false,
}: {
  products?: Product[];
  categories?: ProjectCategoryEntry[];
  /** U-44 (owner): Pre-packaged Kits display on the projects page. */
  includeKits?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const { count } = useCart();

  const allProjects = useMemo(
    () =>
      products.filter((p) => {
        if (p.active === false) return false;
        const type = String(p.productType ?? "")
          .trim()
          .toLowerCase();
        const cat = String(p.category ?? "")
          .trim()
          .toLowerCase();
        const isKit = cat === "pre-packaged kits" || cat === "prepackaged kits";
        // U-44: Pre-packaged Kits ride the projects page (owner decision).
        if (includeKits && isKit) return true;
        return type === "project package" || isKit;
      }),
    [products, includeKits]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return allProjects.filter((p) => {
      if (inStockOnly && (p.stock ?? 0) <= 0) return false;
      if (category !== "All") {
        if (normalizeProjectCategory(p.project_category) !== category) return false;
      }
      if (!needle) return true;
      return `${p.name ?? ""} ${p.note ?? ""} ${p.description ?? ""}`
        .toLowerCase()
        .includes(needle);
    });
  }, [allProjects, category, query, inStockOnly]);

  const { items, totalPages, hasMore } = useMemo(() => paginate(filtered, page), [filtered, page]);

  // Coming-soon stub projects (canonical registry) for the selected filter.
  const stubProjects = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return comingSoonProjects().filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!needle) return true;
      return `${p.name} ${p.summary}`.toLowerCase().includes(needle);
    });
  }, [category, query]);

  const categoryOptions = useMemo(() => {
    // project_category may store a slug or a display name — normalize both.
    const present = new Set(
      allProjects.map((p) => normalizeProjectCategory(p.project_category)).filter(Boolean)
    );
    return categories.map((c) => ({
      ...c,
      comingSoon: !present.has(c.id) && c.productCount === 0,
    }));
  }, [categories, allProjects]);

  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:pt-12 lg:px-8 lg:pt-14">
      {/* 2026-11-13: the catalogue now carries its own heading and count — the
          page had two card grids with no clear "this is the list" signal. */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[.24em] text-navy">
            Project packages
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            Browse what is ready to build.
          </h2>
        </div>
        <p className="text-sm font-bold text-muted" aria-live="polite">
          {filtered.length} listing{filtered.length === 1 ? "" : "s"}
          {stubProjects.length > 0 ? ` · ${stubProjects.length} coming soon` : ""}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="flex w-full max-w-xs items-center gap-3 rounded-full border border-line bg-white px-4 py-2 text-sm text-muted">
          <Search size={15} aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="w-full bg-transparent outline-none placeholder:text-muted"
            placeholder="Search projects"
            aria-label="Search projects"
          />
        </label>
        <span aria-live="polite" className="text-sm font-bold text-navy lg:whitespace-nowrap">
          {count > 0 ? `${count} item${count === 1 ? "" : "s"} in build list` : "Quote by scope"}
        </span>
      </div>

      {/* Category selector — the SIX canonical project categories. */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {categoryOptions.length > 0 && (
          <label className="flex min-h-[44px] w-full items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-bold text-muted shadow-sm sm:w-64">
            <span className="sr-only">Filter projects by category</span>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Filter projects by category"
              className="w-full bg-transparent py-2 text-sm font-bold outline-none"
            >
              <option value="All">All categories</option>
              {categoryOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} (
                  {
                    allProjects.filter(
                      (p) =>
                        normalizeProjectCategory(p.project_category) === item.id &&
                        (!inStockOnly || (p.stock ?? 0) > 0)
                    ).length
                  }
                  ){item.comingSoon ? " — coming soon" : ""}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-muted shadow-sm">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              setPage(1);
            }}
            aria-label="Show in-stock projects only"
            className="h-4 w-4 accent-navy"
          />
          In stock only
        </label>
      </div>

      {/* 2 per row on phones (owner: match the app), up to 5 at xl. */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
        {stubProjects.map((stub) => (
          <article
            key={stub.id}
            className="flex flex-col rounded-2xl border border-dashed border-line bg-mist p-4"
            aria-label={`${stub.name} — coming soon`}
          >
            <span className="self-start rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-amber-800">
              Coming soon
            </span>
            <h3 className="mt-2 text-sm font-bold leading-snug text-ink">{stub.name}</h3>
            <p className="mt-1.5 flex-1 text-xs leading-5 text-muted">{stub.summary}</p>
            <p className="mt-2 text-[11px] leading-5 text-slate-500">
              <span className="font-bold text-slate-600">Materials:</span>{" "}
              {stub.materials.join(" · ")}
            </p>
            <Link
              href="/learning"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-navy hover:underline"
            >
              See curriculum <ChevronDown size={10} aria-hidden="true" />
            </Link>
          </article>
        ))}
        {filtered.length === 0 && stubProjects.length === 0 && (
          <p className="col-span-full py-8 text-center text-sm text-slate-500">
            No projects found matching your filters. Try clearing the search or
            category filter.
          </p>
        )}
        {filtered.length === 0 && stubProjects.length > 0 && (
          <p className="col-span-full text-center text-xs text-muted">
            No ready packages here yet — the projects above are planned.
          </p>
        )}
      </div>

      {hasMore && (
        <div className="mt-10 flex flex-col items-center gap-3">
          <button
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-navy px-8 text-sm font-black text-white shadow-sm transition hover:bg-navy-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            See more <ChevronDown size={16} aria-hidden="true" />
          </button>
          <p className="text-xs text-muted">
            Showing {Math.min(filtered.length, page * PAGE_SIZE)} of {filtered.length} — page {page}{" "}
            of {totalPages}
          </p>
        </div>
      )}
      {!hasMore && filtered.length > 0 && (
        <p className="mt-10 text-center text-xs text-muted">
          You have seen all {filtered.length} listings.
        </p>
      )}
    </section>
  );
}
