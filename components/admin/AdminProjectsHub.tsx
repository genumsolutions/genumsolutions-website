"use client";

import { useState } from "react";
import AdminSubTabs from "./AdminSubTabs";
import AdminProjectPackages from "./AdminProjectPackages";
import AdminCarModes from "./AdminCarModes";
import AdminProjectCategories from "./AdminProjectCategories";
import type { Product } from "./admin-types";

// One Projects tab, one set of sub-tabs: the existing project packages editor
// plus the two catalogue tables that had no admin UI before (robo_car_modes
// and project_categories).
const SECTIONS = ["Project packages", "Car modes", "Project categories"] as const;
type Section = (typeof SECTIONS)[number];

const HINTS: Record<Section, string> = {
  "Project packages": "Bundles sold on /projects, including pre-packaged kits.",
  "Car modes": "Robot-car control modes shared with the app. Edit labels, blurbs and order.",
  "Project categories":
    "The 7 project categories shown on /projects, /about and the Control Panel.",
};

export default function AdminProjectsHub({
  products,
  onProductsChange,
  setMessage,
  canDelete,
}: {
  products: Product[];
  onProductsChange: (updater: (prev: Product[]) => Product[]) => void;
  setMessage: (msg: string) => void;
  canDelete: boolean;
}) {
  const [section, setSection] = useState<Section>("Project packages");

  return (
    <section aria-label="Project management" className="mt-4 space-y-4">
      <AdminSubTabs
        items={SECTIONS}
        value={section}
        onChange={setSection}
        label="Projects sections"
      />
      <p className="text-xs text-slate-500">{HINTS[section]}</p>
      <div>
        {section === "Project packages" && (
          <AdminProjectPackages
            products={products}
            onProductsChange={onProductsChange}
            setMessage={setMessage}
            canDelete={canDelete}
          />
        )}
        {section === "Car modes" && <AdminCarModes setMessage={setMessage} />}
        {section === "Project categories" && <AdminProjectCategories setMessage={setMessage} />}
      </div>
    </section>
  );
}
