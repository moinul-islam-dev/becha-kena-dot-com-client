"use client";

import { Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { EmptyState } from "@/components/DashboardShell";
import { Avatar } from "@/components/shared/header/Avatar";
import { apiFetch, type Review } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";

export default function AdminReviewsClient() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const d = await apiFetch<{ items: Review[] }>("/api/reviews");
      setReviews(d.items);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const remove = async (id: string) => {
    try {
      await apiFetch(`/api/reviews/${id}`, { method: "DELETE" });
      toast.success("Review removed");
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };

  if (loading) return <p className="text-muted-foreground">Loading reviews…</p>;

  return reviews.length ? (
    <ul className="space-y-4">
      {reviews.map((r) => (
        <li
          key={r._id}
          className="rounded-[1.75rem] border border-border/60 bg-card p-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Avatar
              src={r.reviewerImage}
              name={r.reviewerName}
              size="h-8 w-8"
            />
            <span className="font-bold">{r.reviewerName || "Buyer"}</span>
            <span className="text-primary">{"★".repeat(r.rating)}</span>
            <span className="text-xs text-muted-foreground">
              {formatAdminDate(r.createdAt)}
            </span>
            <button
              type="button"
              onClick={() => remove(r._id)}
              className="ml-auto flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
          {r.comment && (
            <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>
          )}
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            order {r.orderId.slice(0, 8)} · seller {r.sellerId.slice(0, 8)}
          </p>
        </li>
      ))}
    </ul>
  ) : (
    <EmptyState text="No reviews yet." />
  );
}
