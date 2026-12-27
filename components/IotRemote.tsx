"use client";

// =====================================================================
// IotRemote - the single "test & play" surface for GENUM device control.
//
// Category selector on the left/top; the selected project's control panel
// renders below. This is the ONLY place controls live on the website - the
// Projects page is descriptions-only. Rendered inside the /tools page.
//
// Owner decision 2026-09-15 (D-1 parked): live remote control is HALTED.
// The live decks render only when REMOTE_CONTROL_ENABLED is true
// (lib/remote-control.ts); the paused state keeps the category selector
// and the descriptive overview card, and directs users to the GENUM app
// or the car's own hosted page.
// =====================================================================

import { useState } from "react";
import CategoryControlPanel from "./CategoryControlPanel";
import CategoryOverviewCard from "./CategoryOverviewCard";
import { PROJECT_CATEGORIES, type ProjectCategory } from "../lib/project-catalog";
import { REMOTE_CONTROL_ENABLED, WEBSITE_TRANSPORTS } from "../lib/remote-control";
import { getProjectsByCategory } from "../lib/project-registry";

/**
 * Why each transport can or cannot work from here, straight from the gate.
 * Showing this instead of a flat "paused" note stops the question of "so what
 * would unblock it?" — and keeps a future reader from adding a LAN transport
 * that physically cannot arrive.
 */
function TransportFacts() {
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <table className="w-full text-left text-xs">
        <thead className="bg-mist text-[10px] uppercase tracking-wider text-muted">
          <tr>
            <th scope="col" className="px-3 py-2 font-black">
              Transport
            </th>
            <th scope="col" className="px-3 py-2 font-black">
              From this website
            </th>
            <th scope="col" className="hidden px-3 py-2 font-black sm:table-cell">
              Why
            </th>
          </tr>
        </thead>
        <tbody>
          {WEBSITE_TRANSPORTS.map((t) => (
            <tr key={t.id} className="border-t border-line">
              <td className="px-3 py-2 font-semibold text-ink">{t.label}</td>
              <td className="px-3 py-2">
                <span
                  className={`inline-flex items-center gap-1.5 font-bold ${
                    t.reachable ? "text-emerald-700" : "text-muted"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${
                      t.reachable ? "bg-emerald-600" : "bg-border"
                    }`}
                  />
                  {t.reachable ? "Possible" : "No"}
                </span>
              </td>
              <td className="hidden px-3 py-2 leading-5 text-muted sm:table-cell">{t.why}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function IotRemote({
  categories = PROJECT_CATEGORIES,
}: {
  /** DB-first category list from the server page; static list is the fallback. */
  categories?: ProjectCategory[];
}) {
  const [slug, setSlug] = useState<string>(categories[0]!.slug);

  const category = categories.find((c) => c.slug === slug) ?? categories[0]!;
  const categoryProjects = getProjectsByCategory(category.slug);

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:py-14 lg:px-8">
      <p className="text-xs font-black uppercase tracking-[.24em] text-navy">Control Panel</p>
      {/* U-47: this is the page's only heading, so it is the h1 — the fleet
          block further down used to supply one via <PageIntro> mid-page. */}
      <h1 className="mt-2 max-w-2xl font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Test &amp; control your projects.
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        {REMOTE_CONTROL_ENABLED
          ? "Pick a project category, connect a device over the cloud relay, and drive or operate it live."
          : "Live control from the website is paused for now — a public web page cannot reach a car on your local network. Drive your projects from the GENUM app over Bluetooth or WiFi."}
      </p>

      {/* Category selector */}
      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Project category">
        {categories.map((c) => {
          const active = c.slug === slug;
          return (
            <button
              key={c.slug}
              role="tab"
              aria-selected={active}
              onClick={() => setSlug(c.slug)}
              className={`min-h-9 rounded-full px-4 py-2 text-xs font-bold transition ${
                active
                  ? "bg-navy text-white"
                  : "border border-line bg-white text-muted hover:border-navy hover:text-navy"
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      {REMOTE_CONTROL_ENABLED ? (
        <CategoryControlPanel key={category.slug} category={category} />
      ) : (
        <section className="mt-6 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <p className="text-sm font-bold text-ink">Remote control paused</p>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            {/* No "http://<car-ip>" here. That address is only reachable from
                inside the car's own network, so sending a public-site visitor
                there is advice that cannot work. See WEBSITE_TRANSPORTS in
                lib/remote-control.ts for the reachability verdicts. */}
            This {category.name.toLowerCase()} project is controlled from the GENUM app right now.
            Web control returns when the cloud relay is live: a relay works because the device dials
            out over the internet, where a public web page cannot dial in.
          </p>
          <div className="mt-4">
            <TransportFacts />
          </div>
        </section>
      )}

      {/* Projects in this category — built and coming-soon stubs (no duplicates) */}
      <section className="mt-6" aria-labelledby="category-projects-heading">
        <h2 id="category-projects-heading" className="font-display text-lg font-bold text-ink">
          {category.name} projects
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {categoryProjects.map((p) => (
            <li key={p.id} className="rounded-xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-ink">{p.name}</p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide ${
                    p.status === "built"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {p.status === "built" ? "Built" : "Coming soon"}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-muted">{p.summary}</p>
              <p className="mt-2 text-[11px] leading-5 text-slate-500">
                <span className="font-bold text-slate-600">Materials:</span>{" "}
                {p.materials.join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Category overview below the whole remote window — stays on page */}
      <CategoryOverviewCard key={`overview-${category.slug}`} category={category} />
    </section>
  );
}
