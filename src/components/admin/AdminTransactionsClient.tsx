"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { EmptyState, StatusBadge } from "@/components/DashboardShell";
import { apiFetch, money, type Payment } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";

export default function AdminTransactionsClient() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ items: Payment[] }>("/api/admin/transactions")
      .then((d) => setPayments(d.items))
      .catch((e) =>
        toast.error(
          e instanceof Error ? e.message : "Failed to load transactions",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return <p className="text-muted-foreground">Loading transactions…</p>;

  return payments.length ? (
    <div className="overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="text-xs uppercase text-muted-foreground">
            <th className="pb-2 pr-3">Transaction</th>
            <th className="pb-2 pr-3">Order</th>
            <th className="pb-2 pr-3">Buyer / Seller</th>
            <th className="pb-2 pr-3">Amount</th>
            <th className="pb-2 pr-3">Method</th>
            <th className="pb-2 pr-3">Status</th>
            <th className="pb-2">Date</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p._id} className="border-t border-border/50">
              <td className="max-w-[180px] truncate py-3 pr-3 font-mono text-xs">
                {p.transactionId || p.stripeSessionId || "—"}
              </td>
              <td className="py-3 pr-3 font-mono text-xs">
                {p.orderId?.slice(0, 8)}
              </td>
              <td className="py-3 pr-3">
                <span className="block text-xs">
                  Buyer {p.buyerId?.slice(0, 8)}
                </span>
                <span className="block text-xs text-muted-foreground">
                  Seller {p.sellerName || p.sellerId?.slice(0, 8)}
                </span>
              </td>
              <td className="py-3 pr-3 font-mono font-bold">
                {money(p.amount)} {(p.currency || "").toUpperCase()}
              </td>
              <td className="py-3 pr-3 capitalize">{p.method || "stripe"}</td>
              <td className="py-3 pr-3">
                <StatusBadge status={p.status} />
              </td>
              <td className="py-3">{formatAdminDate(p.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <EmptyState text="No payment transactions yet." />
  );
}
