"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, { EmptyState } from "@/components/DashboardShell";
import OrderTable from "@/components/OrderTable";
import { apiFetch, type Order } from "@/lib/api";
import { SELLER_LINKS } from "@/lib/links";

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ items: Order[] }>("/api/orders/my")
      .then((d) => setOrders(d.items))
      .catch((e) =>
        toast.error(
          e instanceof Error ? e.message : "Failed to load purchases",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="My Purchases"
      subtitle="Items you bought from other sellers."
      links={SELLER_LINKS}
    >
      {loading ? (
        <p className="text-muted-foreground">Loading purchases…</p>
      ) : orders.length ? (
        <OrderTable
          orders={orders}
          renderActions={(o) => (
            <Link
              href={`/dashboard/user/orders/${o._id}`}
              className="rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
            >
              Details
            </Link>
          )}
        />
      ) : (
        <EmptyState text="You haven't bought anything yet. Sellers can shop like any buyer." />
      )}
    </DashboardShell>
  );
}
