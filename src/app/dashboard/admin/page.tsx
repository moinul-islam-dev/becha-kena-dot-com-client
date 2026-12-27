"use client";

import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import PendingListingRows from "@/components/admin/PendingListingRows";
import { StatCard } from "@/components/DashboardShell";
import SimpleBarChart from "@/components/SimpleBarChart";
import { apiFetch, type Listing, money } from "@/lib/api";

interface Overview {
  totalUsers: number;
  totalSellers: number;
  pendingSellers: number;
  approvedSellers: number;
  totalListings: number;
  pendingListings: number;
  totalOrders: number;
  totalRevenue: number;
  monthlyOrders: { month: string; orders: number; revenue: number }[];
  monthlyListings: { month: string; listings: number }[];
  popularCategories: { categoryName: string; count: number }[];
}

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [pending, setPending] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [ov, pl] = await Promise.all([
        apiFetch<Overview>("/api/admin/stats"),
        apiFetch<{ items: Listing[] }>("/api/admin/listings/pending"),
      ]);
      setOverview(ov);
      setPending(pl.items);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load admin data",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminShell title="Overview">
      {loading && !overview ? (
        <p className="text-muted-foreground">Loading admin data…</p>
      ) : error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : (
        overview && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Total users" value={overview.totalUsers} />
              <StatCard
                label="Sellers"
                value={overview.totalSellers}
                hint={`${overview.pendingSellers} pending · ${overview.approvedSellers} approved`}
              />
              <StatCard
                label="Listings"
                value={overview.totalListings}
                hint={`${overview.pendingListings} pending approval`}
              />
              <StatCard
                label="Total revenue"
                value={money(overview.totalRevenue)}
                hint={`${overview.totalOrders} orders`}
              />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <SimpleBarChart
                title="Monthly orders"
                data={overview.monthlyOrders.map((m) => ({
                  label: m.month,
                  value: m.orders,
                }))}
              />
              <SimpleBarChart
                title="Monthly listings"
                data={overview.monthlyListings.map((m) => ({
                  label: m.month,
                  value: m.listings,
                }))}
              />
              <SimpleBarChart
                title="Monthly revenue ($)"
                data={overview.monthlyOrders.map((m) => ({
                  label: m.month,
                  value: Math.round(m.revenue),
                }))}
              />
              <SimpleBarChart
                title="Popular categories"
                data={overview.popularCategories.map((c) => ({
                  label: c.categoryName || "Uncategorized",
                  value: c.count,
                }))}
              />
            </div>

            <h2 className="mt-10 text-xl font-bold">
              Pending listing approvals
            </h2>
            {!pending.length ? (
              <div className="mt-4 rounded-[24px] border bg-card px-6 py-10 text-center text-muted-foreground">
                No pending listings. New submissions will appear here.
              </div>
            ) : (
              <div className="mt-4">
                <PendingListingRows listings={pending} onChanged={load} />
              </div>
            )}
          </>
        )
      )}
    </AdminShell>
  );
}
