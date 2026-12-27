"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, {
  EmptyState,
  StatusBadge,
} from "@/components/DashboardShell";
import { apiFetch, FALLBACK_IMAGE, type Listing, money } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";
import { SELLER_LINKS } from "@/lib/links";

const btnGhost =
  "rounded-full bg-secondary px-4 py-2 text-sm font-bold transition hover:opacity-80 disabled:opacity-50";

export default function SellerListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const d = await apiFetch<{ items: Listing[] }>("/api/seller/listings");
      setListings(d.items);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load listings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const del = async (id: string) => {
    try {
      await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
      toast.success("Listing deleted");
      setConfirmDelete(null);
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };

  return (
    <DashboardShell
      title="My Listings"
      subtitle="Create, edit, and track your listings."
      links={SELLER_LINKS}
    >
      <div className="space-y-6">
        <Link
          href="/dashboard/seller/listings/create"
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Create Listing
        </Link>

        {loading ? (
          <p className="text-muted-foreground">Loading your listings…</p>
        ) : listings.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {listings.map((l) => (
              <div
                key={l._id}
                className="rounded-[1.75rem] border border-border/60 bg-card p-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={l.images?.[0] || FALLBACK_IMAGE}
                  alt={l.title || "Listing image"}
                  className="aspect-[16/9] w-full rounded-2xl object-cover"
                  onError={(e) => {
                    const t = e.currentTarget;
                    if (!t.dataset.fallback) {
                      t.dataset.fallback = "1";
                      t.src = FALLBACK_IMAGE;
                    }
                  }}
                />
                <div className="flex items-start justify-between gap-2 px-2 pt-3">
                  <h3 className="font-bold">{l.title}</h3>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={l.status} />
                    {l.isFeatured && (
                      <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
                        Featured
                      </span>
                    )}
                  </span>
                </div>
                <p className="px-2 text-sm text-muted-foreground">
                  {l.categoryName} ·{" "}
                  <span className="font-mono font-bold text-primary">
                    {money(l.price)}
                  </span>{" "}
                  · {l.views ?? 0} views
                </p>
                <p className="px-2 pt-0.5 text-xs text-muted-foreground">
                  Listed {formatAdminDate(l.createdAt)}
                </p>
                {confirmDelete === l._id ? (
                  <p className="mt-3 flex items-center gap-2 px-2 pb-2 text-sm">
                    <span className="font-bold text-destructive">Delete?</span>
                    <button
                      type="button"
                      onClick={() => del(l._id)}
                      className="rounded-full bg-destructive px-3 py-1.5 text-xs font-bold text-destructive-foreground"
                    >
                      Yes, delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(null)}
                      className={btnGhost}
                    >
                      Keep
                    </button>
                  </p>
                ) : (
                  <p className="mt-3 flex gap-2 px-2 pb-2">
                    <Link
                      href={`/dashboard/seller/listings/${l._id}/edit`}
                      className={`${btnGhost} flex items-center gap-1.5`}
                    >
                      <Pencil className="h-[15px] w-[15px]" /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(l._id)}
                      className="flex items-center gap-1.5 rounded-full bg-destructive/10 px-4 py-2 text-sm font-bold text-destructive"
                    >
                      <Trash2 className="h-[15px] w-[15px]" /> Delete
                    </button>
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState text="No listings yet. Create your first listing to start selling." />
        )}
      </div>
    </DashboardShell>
  );
}
