"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { EmptyState } from "@/components/DashboardShell";
import OrderTable from "@/components/OrderTable";
import { apiFetch, type Order } from "@/lib/api";

const inputCls =
  "w-full rounded-full border border-border/60 bg-card px-4 py-3 text-sm outline-none focus:border-primary";

export default function AdminOrdersClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const qs = new URLSearchParams();
    if (search) qs.set("search", search);
    if (status) qs.set("status", status);
    if (paymentStatus) qs.set("paymentStatus", paymentStatus);
    try {
      const d = await apiFetch<{ items: Order[] }>(
        `/api/admin/orders${qs.toString() ? `?${qs}` : ""}`,
      );
      setOrders(d.items);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus]);

  useEffect(() => {
    void load();
  }, [load]);

  const refund = async (id: string) => {
    try {
      const r = await apiFetch<{ refundPending?: boolean }>(
        `/api/admin/orders/${id}/refund`,
        { method: "POST" },
      );
      toast.success(
        r.refundPending
          ? "Refund initiated — pending Stripe confirmation"
          : "Order refunded",
      );
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Refund failed");
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order ID, buyer/seller email, or title…"
          className={inputCls}
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-full border border-border/60 bg-card px-4 py-3 text-sm outline-none sm:w-44"
        >
          <option value="">Status: All</option>
          {[
            "pending",
            "confirmed",
            "shipped",
            "delivered",
            "cancelled",
            "refunded",
          ].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="rounded-full border border-border/60 bg-card px-4 py-3 text-sm outline-none sm:w-44"
        >
          <option value="">Payment: All</option>
          {["unpaid", "paid", "failed", "refunded"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="mt-4 text-muted-foreground">Loading orders…</p>
      ) : orders.length ? (
        <div className="mt-4">
          <OrderTable
            orders={orders}
            renderActions={(o) =>
              o.paymentStatus === "paid" ? (
                <button
                  type="button"
                  onClick={() => refund(o._id)}
                  className="rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive"
                >
                  Refund
                </button>
              ) : null
            }
          />
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState text="No orders match these filters." />
        </div>
      )}
    </div>
  );
}
