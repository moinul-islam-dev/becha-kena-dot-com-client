"use client";

import { Heart, MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Avatar } from "@/components/shared/header/Avatar";
import {
  apiFetch,
  FALLBACK_IMAGE,
  type Listing,
  money,
  notifyWishlistChanged,
  WISHLIST_CHANGED_EVENT,
} from "@/lib/api";
import { refreshSession, useSession } from "@/lib/auth-client";

export default function ListingCard({ listing }: { listing: Listing }) {
  const { data } = useSession();
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    const user = data?.user as { wishlist?: string[] } | undefined;
    setWishlisted(Boolean(user?.wishlist?.map(String).includes(listing._id)));
  }, [data, listing._id]);

  // Keep duplicate cards for the same listing (e.g. featured + popular on
  // home) in sync when any mounted heart toggles this listing.
  useEffect(() => {
    const onChanged = (e: Event) => {
      const detail = (
        e as CustomEvent<{ listingId: string; wishlisted: boolean }>
      ).detail;
      if (detail?.listingId === listing._id) setWishlisted(detail.wishlisted);
    };
    window.addEventListener(WISHLIST_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(WISHLIST_CHANGED_EVENT, onChanged);
  }, [listing._id]);

  // Owners never see/use the heart on their own listing. If a signed-in
  // user's id is unexpectedly unavailable, treat ownership as uncertain and
  // hide the control rather than assuming wishlist is allowed.
  const sessionUserId = (data?.user as { id?: string } | undefined)?.id;
  const isOwner =
    Boolean(data?.user) &&
    (!sessionUserId || String(sessionUserId) === String(listing.sellerId));

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOwner) return;
    if (!data?.user) {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(`/listings/${listing._id}`)}`,
      );
      return;
    }
    try {
      const r = await apiFetch<{ isWishlisted: boolean }>(
        `/api/users/wishlist/${listing._id}`,
        { method: "POST" },
      );
      setWishlisted(r.isWishlisted);
      notifyWishlistChanged(listing._id, r.isWishlisted);
      void refreshSession();
      toast.success(
        r.isWishlisted ? "Saved to wishlist" : "Removed from wishlist",
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Wishlist update failed",
      );
    }
  };

  return (
    <article className="group rounded-[1.75rem] border border-border/60 bg-card p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={listing.images?.[0] || FALLBACK_IMAGE}
          alt={listing.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground shadow">
          {listing.categoryName || "Listing"}
        </span>
        {!isOwner && (
          <button
            type="button"
            onClick={toggleWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full shadow transition ${
              wishlisted
                ? "bg-destructive text-destructive-foreground"
                : "bg-card/90 text-foreground hover:bg-card"
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
          </button>
        )}
      </div>
      <div className="px-2 pb-2 pt-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading text-lg font-bold leading-tight">
            {listing.title}
          </h3>
          <span className="font-mono text-base font-bold text-primary">
            {money(listing.price)}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {listing.description}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-muted-foreground">
          <span className="capitalize">{listing.condition}</span>
          {listing.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {listing.location}
            </span>
          )}
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <Avatar
            src={listing.sellerImage}
            name={listing.sellerName}
            size="h-6 w-6"
          />
          by {listing.sellerName || "BechaKena Seller"}
        </p>
        <div className="mt-4">
          <Link
            href={`/listings/${listing._id}`}
            className="block flex-1 rounded-full bg-primary px-4 py-2.5 text-center text-sm font-bold text-primary-foreground transition hover:opacity-90"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ListingSkeleton() {
  return (
    <div className="animate-pulse rounded-[1.75rem] border border-border/60 bg-card p-3">
      <div className="aspect-[4/3] rounded-2xl bg-muted" />
      <div className="space-y-3 px-2 py-4">
        <div className="h-5 w-2/3 rounded bg-muted" />
        <div className="h-4 w-full rounded bg-muted" />
        <div className="h-4 w-1/2 rounded bg-muted" />
      </div>
    </div>
  );
}
