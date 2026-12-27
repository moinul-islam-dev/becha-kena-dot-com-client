"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, { EmptyState } from "@/components/DashboardShell";
import ListingCard from "@/components/ListingCard";
import { apiFetch, type Listing } from "@/lib/api";
import { USER_LINKS } from "@/lib/links";

export default function BuyerWishlistPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ items: Listing[] }>("/api/users/wishlist")
      .then((d) => setItems(d.items))
      .catch((e) =>
        toast.error(e instanceof Error ? e.message : "Failed to load wishlist"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="Wishlist"
      subtitle="Listings you saved for later."
      links={USER_LINKS}
    >
      {loading ? (
        <p className="text-muted-foreground">Loading wishlist…</p>
      ) : items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((l) => (
            <ListingCard key={l._id} listing={l} />
          ))}
        </div>
      ) : (
        <EmptyState text="Your wishlist is empty. Tap the heart on any listing to save it here." />
      )}
    </DashboardShell>
  );
}
