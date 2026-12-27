"use client";

import { CircleCheck, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { StatusBadge } from "@/components/DashboardShell";
import { apiFetch, FALLBACK_IMAGE, type Listing, money } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";

export default function PendingListingRows({
  listings,
  onChanged,
}: {
  listings: Listing[];
  onChanged: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);

  const decide = async (id: string, status: string) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/admin/listings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Listing ${status}`);
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {listings.map((l) => (
        <div
          key={l._id}
          className="rounded-[1.75rem] border border-border/60 bg-card p-3"
        >
          {l.images?.[0] && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={l.images[0]}
              alt={l.title || ""}
              className="aspect-[16/9] w-full rounded-2xl object-cover"
              onError={(e) => {
                const t = e.currentTarget;
                if (!t.dataset.fallback) {
                  t.dataset.fallback = "1";
                  t.src = FALLBACK_IMAGE;
                }
              }}
            />
          )}
          <div className="flex items-start justify-between gap-2 px-2 pt-3">
            <h3 className="font-bold">{l.title}</h3>
            <StatusBadge status={l.status} />
          </div>
          <p className="px-2 text-sm text-muted-foreground">
            {l.categoryName} ·{" "}
            <span className="font-mono font-bold text-primary">
              {money(l.price)}
            </span>{" "}
            · by {l.sellerName || l.sellerId}
          </p>
          <p className="line-clamp-2 px-2 pt-1 text-sm text-muted-foreground">
            {l.description}
          </p>
          <p className="px-2 pt-1 text-xs text-muted-foreground">
            {l.condition}
            {l.location ? ` · ${l.location}` : ""} ·{" "}
            {formatAdminDate(l.createdAt)}
          </p>
          <p className="mt-3 flex gap-2 px-2 pb-2">
            <button
              type="button"
              disabled={busyId === l._id}
              onClick={() => decide(l._id, "approved")}
              className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"
            >
              <CircleCheck className="h-[15px] w-[15px]" /> Approve
            </button>
            <button
              type="button"
              disabled={busyId === l._id}
              onClick={() => decide(l._id, "rejected")}
              className="flex items-center gap-1 rounded-full bg-destructive/10 px-4 py-2 text-sm font-bold text-destructive disabled:opacity-50"
            >
              <X className="h-[15px] w-[15px]" /> Reject
            </button>
          </p>
        </div>
      ))}
    </div>
  );
}
