"use client";

import { useEffect, useState } from "react";
import { formatNPR } from "../../lib/catalog";
import type { DashboardStats, Order } from "./admin-types";
import { EmptyState, LoadingRow, PanelCard, Stat, panelTitle } from "./admin-helpers";
import AdminSubTabs from "./AdminSubTabs";

// U-UI2 (2026-11-14): sub-tabs for Finance tab — mirroring the 3D Products pattern.
// Only one sub-tab is visible at a time; the strip scrolls with the panel.
const FINANCE_SUBTABS = ["Overview", "Transactions", "Payments"] as const;
type FinanceSubTab = (typeof FINANCE_SUBTABS)[number];

export default function AdminFinance() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [failed, setFailed] = useState(false);
  const [subTab, setSubTab] = useState<FinanceSubTab>("Overview");

  useEffect(() => {
    void fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("stats"))))
      .catch(() => null)
      .then((s) => {
        if (s) setStats(s);
        else setFailed(true);
      });
  }, []);

  useEffect(() => {
    void fetch("/api/admin/orders?page=1&limit=20")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("orders"))))
      .then((data) => setOrders(data.orders ?? []))
      .catch(() => null);
  }, []);

  const conversionRate =
    stats && stats.totalOrders > 0 && stats.totalUsers > 0
      ? `${((stats.succeededTransactions / Math.max(1, stats.totalUsers)) * 100).toFixed(1)}%`
      : "—";

  return (
    <section aria-label="Finance overview" className="mt-4 space-y-4">
      <AdminSubTabs
        items={FINANCE_SUBTABS}
        value={subTab}
        onChange={setSubTab}
        label="Finance sections"
      />

      {subTab === "Overview" && (
        <PanelCard>
          <h2 className={panelTitle}>Finance & Transactions</h2>
          {!stats && !failed && <LoadingRow className="mt-3" />}
          {!stats && failed && (
            <EmptyState className="mt-3">
              Finance figures could not be loaded. Reload the page to try again.
            </EmptyState>
          )}
          {stats && (
            <>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Stat label="Total revenue" value={formatNPR(stats.revenue)} />
                <Stat label="Revenue today" value={formatNPR(stats.revenueToday)} />
                <Stat
                  label="Transactions"
                  value={stats.succeededTransactions}
                  sub={`${stats.totalTransactions} total · ${stats.totalTransactions - stats.succeededTransactions} pending/failed`}
                />
                <Stat label="Conversion" value={conversionRate} sub="Paid orders / users" />
              </div>
              {stats.totalTransactions === 0 && (
                <EmptyState className="mt-4">
                  No payments recorded yet. Cash-on-delivery and gateway orders appear here as soon
                  as the first one is placed.
                </EmptyState>
              )}
            </>
          )}
        </PanelCard>
      )}

      {subTab === "Transactions" && (
        <PanelCard>
          <h2 className={panelTitle}>Transactions</h2>
          <p className="mt-1 text-xs text-slate-500">
            The newest orders, with the payment provider recorded at checkout.
          </p>
          {orders.length === 0 ? (
            <EmptyState className="mt-3">No transactions yet.</EmptyState>
          ) : (
            <div className="mt-3 divide-y divide-line">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {order.customerName} · {order.email}
                    </p>
                    <p className="text-xs text-slate-400">
                      {order.provider || "No provider"} · {order.status} ·{" "}
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-black text-navy">
                    {formatNPR(order.totalNpr)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </PanelCard>
      )}

      {subTab === "Payments" && (
        <PanelCard>
          <h2 className={panelTitle}>Payments</h2>
          <p className="mt-1 text-xs text-slate-500">Orders grouped by payment provider.</p>
          {orders.length === 0 ? (
            <EmptyState className="mt-3">No payments recorded yet.</EmptyState>
          ) : (
            <div className="mt-3 divide-y divide-line">
              {Array.from(
                orders.reduce((map, order) => {
                  const key = order.provider || "No provider";
                  const current = map.get(key) ?? { count: 0, total: 0 };
                  current.count += 1;
                  current.total += order.totalNpr;
                  map.set(key, current);
                  return map;
                }, new Map<string, { count: number; total: number }>())
              ).map(([provider, summary]) => (
                <div key={provider} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold">{provider}</p>
                    <p className="text-xs text-slate-500">
                      {summary.count} order{summary.count === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-black text-navy">
                    {formatNPR(summary.total)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </PanelCard>
      )}
    </section>
  );
}
