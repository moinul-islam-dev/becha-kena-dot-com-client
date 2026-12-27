"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, { EmptyState } from "@/components/DashboardShell";
import OrderTable from "@/components/OrderTable";
import { apiFetch, type Order } from "@/lib/api";
import { USER_LINKS } from "@/lib/links";

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ items: Order[] }>("/api/orders/my")
      .then((d) => setOrders(d.items))
      .catch((e) =>
        toast.error(e instanceof Error ? e.message : "Failed to load orders"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="My Orders"
      subtitle="Track payments, shipments, and deliveries."
      links={USER_LINKS}
    >
      {loading ? (
        <p className="text-muted-foreground">Loading orders…</p>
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
        <EmptyState text="You have no orders yet. Browse listings to get started." />
      )}
    </DashboardShell>
  );
}
