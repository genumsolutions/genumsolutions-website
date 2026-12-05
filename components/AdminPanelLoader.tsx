"use client";

// Next 16 rejects `ssr: false` inside a Server Component, so the browser-only
// admin console is loaded from here instead. Keeps /admin server-rendered for
// the auth check while AdminPanel itself still skips SSR.
import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type AdminPanelType from "./AdminPanel";

const AdminPanel = dynamic(() => import("./AdminPanel"), {
  ssr: false,
  loading: () => (
    <div className="mx-auto max-w-7xl px-5 py-12 text-sm text-muted">Loading admin…</div>
  ),
});

export default function AdminPanelLoader(props: ComponentProps<typeof AdminPanelType>) {
  return <AdminPanel {...props} />;
}
