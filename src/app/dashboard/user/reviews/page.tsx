"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, { EmptyState } from "@/components/DashboardShell";
import { apiFetch, type Review } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";
import { USER_LINKS } from "@/lib/links";

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ items: Review[] }>("/api/reviews/mine")
      .then((d) => setReviews(d.items))
      .catch((e) =>
        toast.error(e instanceof Error ? e.message : "Failed to load reviews"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="My Reviews"
      subtitle="Reviews you left on delivered orders."
      links={USER_LINKS}
    >
      {loading ? (
        <p className="text-muted-foreground">Loading reviews…</p>
      ) : reviews.length ? (
        <ul className="space-y-4">
          {reviews.map((r) => (
            <li
              key={r._id}
              className="rounded-[1.75rem] border border-border/60 bg-card p-5"
            >
              <p className="flex flex-wrap items-center gap-2">
                <span className="text-primary">{"★".repeat(r.rating)}</span>
                <span className="text-xs text-muted-foreground">
                  {formatAdminDate(r.createdAt)}
                </span>
              </p>
              {r.comment && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {r.comment}
                </p>
              )}
              <Link
                href={`/dashboard/user/orders/${r.orderId}`}
                className="mt-2 inline-block text-sm font-bold text-primary"
              >
                View order
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState text="You haven't left any reviews yet. Reviews unlock after delivery." />
      )}
    </DashboardShell>
  );
}
