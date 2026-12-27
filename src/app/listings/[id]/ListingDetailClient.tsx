"use client";

import { Eye, Heart, MapPin, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { StatusBadge } from "@/components/DashboardShell";
import { Avatar } from "@/components/shared/header/Avatar";
import {
  ApiError,
  apiFetch,
  type Listing,
  money,
  notifyWishlistChanged,
  type Review,
  WISHLIST_CHANGED_EVENT,
} from "@/lib/api";
import { refreshSession, useSession } from "@/lib/auth-client";
import { formatAdminDate } from "@/lib/format-date";

export default function ListingDetailClient({
  id,
  initialUser,
}: {
  id: string;
  initialUser: { name?: string; role?: string } | null;
}) {
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [shippingAddress, setShippingAddress] = useState("");
  const [buying, setBuying] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const { data } = useSession();
  const router = useRouter();

  const signedIn = Boolean(data?.user || initialUser);

  useEffect(() => {
    apiFetch<Listing>(`/api/listings/${id}`)
      .then(setListing)
      .catch((e) => setError(e instanceof Error ? e.message : "Not found"));
    apiFetch<{ items: Review[]; average: number | null }>(
      `/api/reviews/listing/${id}`,
    )
      .then((d) => {
        setReviews(d.items);
        setAvgRating(d.average);
      })
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    const user = data?.user as { wishlist?: string[] } | undefined;
    setWishlisted(Boolean(user?.wishlist?.map(String).includes(id)));
  }, [data, id]);

  useEffect(() => {
    const onChanged = (e: Event) => {
      const detail = (
        e as CustomEvent<{ listingId: string; wishlisted: boolean }>
      ).detail;
      if (detail?.listingId === id) setWishlisted(detail.wishlisted);
    };
    window.addEventListener(WISHLIST_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(WISHLIST_CHANGED_EVENT, onChanged);
  }, [id]);

  const sessionUserId = (data?.user as { id?: string } | undefined)?.id;
  const isOwner =
    Boolean(data?.user) &&
    (!sessionUserId ||
      String(sessionUserId) === String(listing?.sellerId || ""));

  const toggleWishlist = async () => {
    if (isOwner) return;
    if (!signedIn) {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(`/listings/${id}`)}`,
      );
      return;
    }
    try {
      const r = await apiFetch<{ isWishlisted: boolean }>(
        `/api/users/wishlist/${id}`,
        { method: "POST" },
      );
      setWishlisted(r.isWishlisted);
      notifyWishlistChanged(id, r.isWishlisted);
      void refreshSession();
      toast.success(
        r.isWishlisted ? "Saved to wishlist" : "Removed from wishlist",
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Wishlist update failed");
    }
  };

  const buyNow = async () => {
    if (!signedIn) {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(`/listings/${id}`)}`,
      );
      return;
    }
    if (!shippingAddress.trim()) {
      toast.error("Please enter a shipping address.");
      return;
    }
    setBuying(true);
    try {
      // The backend derives the price from the listing document; only the
      // listing id and shipping address leave the browser.
      const r = await apiFetch<{ url: string }>(
        "/api/payments/create-checkout",
        {
          method: "POST",
          body: JSON.stringify({ listingId: id, shippingAddress }),
        },
      );
      window.location.href = r.url;
    } catch (e) {
      const message =
        e instanceof ApiError && e.status === 401
          ? "Please sign in to buy"
          : e instanceof Error
            ? e.message
            : "Checkout failed";
      toast.error(message);
      if (e instanceof ApiError && e.status === 401)
        router.push(
          `/login?callbackUrl=${encodeURIComponent(`/listings/${id}`)}`,
        );
      setBuying(false);
    }
  };

  if (error)
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="rounded-[2rem] border border-border/60 bg-card p-10 text-center">
          <h1 className="font-heading text-2xl font-bold">Listing not found</h1>
          <p className="mt-2 text-muted-foreground">{error}</p>
          <Link
            href="/listings"
            className="mt-5 inline-block rounded-full bg-primary px-6 py-2.5 font-bold text-primary-foreground"
          >
            Back to listings
          </Link>
        </div>
      </section>
    );
  if (!listing)
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="h-96 animate-pulse rounded-[2rem] bg-muted" />
      </section>
    );

  const images = listing.images?.length ? listing.images : [];
  const isSold = listing.status === "sold";

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="relative overflow-hidden rounded-[2rem] border border-border/60 shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[activeImage] || ""}
              alt={listing.title}
              className="aspect-[4/3] h-full w-full object-cover"
            />
            <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
              {listing.categoryName || "Listing"}
            </span>
            {listing.status !== "approved" && listing.status !== "active" && (
              <span className="absolute right-4 top-4">
                <StatusBadge status={listing.status} />
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`shrink-0 overflow-hidden rounded-xl border-2 transition ${i === activeImage ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-16 w-20 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="font-heading text-4xl font-extrabold">
            {listing.title}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Avatar
                src={listing.sellerImage}
                name={listing.sellerName}
                size="h-6 w-6"
              />
              by {listing.sellerName || "BechaKena Seller"}
            </span>
            {listing.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {listing.location}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Eye className="h-4 w-4" /> {listing.views ?? 0} views
            </span>
          </p>
          <p className="mt-3">
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold capitalize">
              Condition: {listing.condition}
            </span>
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {listing.description}
          </p>
          <p className="mt-4 font-mono text-3xl font-bold text-primary">
            {money(listing.price)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Listed {formatAdminDate(listing.createdAt)}
          </p>

          <div className="mt-8 rounded-[1.75rem] border border-border/60 bg-card p-5">
            {isSold ? (
              <p className="text-center font-bold text-muted-foreground">
                This item has been sold.
              </p>
            ) : (
              <>
                <label className="block text-sm font-bold">
                  Shipping address
                  <textarea
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    rows={2}
                    placeholder="House, road, area, city, phone"
                    className="mt-1.5 w-full rounded-3xl border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                </label>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={buyNow}
                    disabled={buying}
                    className="flex-1 rounded-full bg-primary py-3.5 font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                  >
                    {buying
                      ? "Redirecting to Stripe…"
                      : signedIn
                        ? "Buy Now"
                        : "Sign in to Buy"}
                  </button>
                  {!isOwner && (
                    <button
                      type="button"
                      onClick={toggleWishlist}
                      aria-label="Toggle wishlist"
                      className={`grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full transition ${
                        wishlisted
                          ? "bg-destructive text-destructive-foreground"
                          : "bg-secondary text-foreground hover:opacity-80"
                      }`}
                    >
                      <Heart
                        className={`h-5 w-5 ${wishlisted ? "fill-current" : ""}`}
                      />
                    </button>
                  )}
                </div>
                {signedIn &&
                  data?.user &&
                  String((data.user as { id?: string }).id || "") !==
                    String(listing.sellerId) && (
                    <Link
                      href={`/dashboard/messages?listingId=${listing._id}`}
                      className="mt-3 flex items-center justify-center gap-2 rounded-full bg-secondary py-3 text-sm font-bold transition hover:opacity-80"
                    >
                      <MessageCircle className="h-4 w-4" /> Message seller
                    </Link>
                  )}
                <p className="mt-3 text-center text-xs text-muted-foreground">
                  Secure payment via Stripe Checkout. The price is taken from
                  this listing — never from the browser.
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10 rounded-[1.75rem] border border-border/60 bg-card p-6">
        <h2 className="font-heading text-xl font-bold">
          Reviews{" "}
          {avgRating !== null && (
            <span className="text-sm font-semibold text-muted-foreground">
              · {avgRating} / 5 average ({reviews.length})
            </span>
          )}
        </h2>
        {reviews.length ? (
          <ul className="mt-4 space-y-4">
            {reviews.map((r) => (
              <li
                key={r._id}
                className="border-b border-border/50 pb-4 last:border-0"
              >
                <p className="flex items-center gap-2 text-sm">
                  <Avatar
                    src={r.reviewerImage}
                    name={r.reviewerName}
                    size="h-7 w-7"
                  />
                  <span className="font-bold">{r.reviewerName || "Buyer"}</span>
                  <span className="text-primary">{"★".repeat(r.rating)}</span>
                  <span className="text-muted-foreground">
                    {formatAdminDate(r.createdAt)}
                  </span>
                </p>
                {r.comment && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {r.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            No reviews yet for this listing.
          </p>
        )}
      </div>
    </section>
  );
}
