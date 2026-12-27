"use client";

import { Truck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, { EmptyState } from "@/components/DashboardShell";
import OrderTable from "@/components/OrderTable";
import { apiFetch, type Order } from "@/lib/api";
import { SELLER_LINKS } from "@/lib/links";

const FILTERS = [
  "",
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export default function SellerSalesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const d = await apiFetch<{ items: Order[] }>(
        `/api/seller/orders/sales${filter ? `?status=${filter}` : ""}`,
      );
      setOrders(d.items);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load sales");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const ship = async (id: string) => {
    try {
      await apiFetch(`/api/seller/orders/${id}/ship`, { method: "PATCH" });
      toast.success("Order marked as shipped");
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };

  return (
    <DashboardShell
      title="My Sales"
      subtitle="Orders buyers placed on your listings."
      links={SELLER_LINKS}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((s) => (
            <button
              type="button"
              key={s || "all"}
              onClick={() => setFilter(s)}
              className={`rounded-full px-4 py-2 text-sm font-bold ${filter === s ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
            >
              {s || "All"}
            </button>
          ))}
        </div>
        {loading ? (
          <p className="text-muted-foreground">Loading sales…</p>
        ) : orders.length ? (
          <OrderTable
            orders={orders}
            renderActions={(o) =>
              o.status === "confirmed" && o.paymentStatus === "paid" ? (
                <button
                  type="button"
                  onClick={() => ship(o._id)}
                  className="flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
                >
                  <Truck className="h-3.5 w-3.5" /> Mark shipped
                </button>
              ) : null
            }
          />
        ) : (
          <EmptyState text="No sales in this view yet." />
        )}
      </div>
    </DashboardShell>
  );
}
