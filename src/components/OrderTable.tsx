"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { FALLBACK_IMAGE, money, type Order } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";
import { StatusBadge } from "./DashboardShell";

function OrderRow({ o, actions }: { o: Order; actions?: ReactNode }) {
  return (
    <tr className="border-b border-border/50 last:border-0">
      <td className="py-3 pr-3">
        <span className="flex items-center gap-3">
          {o.listingImage && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={o.listingImage}
              alt={o.listingTitle || ""}
              className="h-11 w-11 rounded-2xl object-cover"
              onError={(e) => {
                const t = e.currentTarget;
                if (!t.dataset.fallback) {
                  t.dataset.fallback = "1";
                  t.src = FALLBACK_IMAGE;
                }
              }}
            />
          )}
          <span>
            <Link
              href={`/listings/${o.listingId}`}
              className="block font-bold hover:text-primary"
            >
              {o.listingTitle || "Listing"}
            </Link>
            <span className="block text-xs text-muted-foreground">
              #{o._id.slice(0, 8)} · {formatAdminDate(o.createdAt)}
            </span>
          </span>
        </span>
      </td>
      <td className="py-3 pr-3 text-sm">
        <span className="block">{o.sellerName || "—"}</span>
        <span className="block text-xs text-muted-foreground">
          {o.buyerName} · {o.buyerEmail}
        </span>
      </td>
      <td className="py-3 pr-3 font-mono font-bold">{money(o.amount)}</td>
      <td className="py-3 pr-3">
        <span className="flex flex-col items-start gap-1">
          <StatusBadge status={o.status} />
          <StatusBadge status={o.paymentStatus} />
        </span>
      </td>
      {actions && (
        <td className="py-3">
          <span className="flex flex-wrap gap-1.5">{actions}</span>
        </td>
      )}
    </tr>
  );
}

export default function OrderTable({
  orders,
  renderActions,
}: {
  orders: Order[];
  renderActions?: (o: Order) => ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="text-xs uppercase text-muted-foreground">
            <th className="pb-2 pr-3">Listing</th>
            <th className="pb-2 pr-3">Seller / Buyer</th>
            <th className="pb-2 pr-3">Amount</th>
            <th className="pb-2 pr-3">Status</th>
            {renderActions && <th className="pb-2">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <OrderRow key={o._id} o={o} actions={renderActions?.(o)} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
