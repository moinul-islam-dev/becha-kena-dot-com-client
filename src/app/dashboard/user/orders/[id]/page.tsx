"use client";

import { Download } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell, { StatusBadge } from "@/components/DashboardShell";
import { apiFetch, money, type Order, type Review } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";
import { USER_LINKS } from "@/lib/links";

const btnPrimary =
  "rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50";
const btnGhost =
  "rounded-full bg-secondary px-4 py-2 text-sm font-bold transition hover:opacity-80 disabled:opacity-50";

export default function BuyerOrderDetailPage() {
  const params = useParams();
  const id = String(params.id || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await apiFetch<{ order: Order }>(`/api/orders/${id}`);
      setOrder(d.order);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load order");
    }
    try {
      const mine = await apiFetch<{ items: Review[] }>("/api/reviews/mine");
      setReview(mine.items.find((r) => r.orderId === id) || null);
    } catch {
      // Reviews are ancillary on this page.
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (path: string, method: string, okMsg: string) => {
    setBusy(true);
    try {
      await apiFetch(path, { method });
      toast.success(okMsg);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const retryPayment = async () => {
    setBusy(true);
    try {
      const r = await apiFetch<{ url: string }>("/api/payments/retry", {
        method: "POST",
        body: JSON.stringify({ orderId: id }),
      });
      window.location.href = r.url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Retry failed");
      setBusy(false);
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({ orderId: id, rating, comment }),
      });
      toast.success("Review submitted — thank you!");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review failed");
    } finally {
      setBusy(false);
    }
  };

  const downloadReceipt = () => {
    if (!order) return;
    const lines = [
      "BechaKena.com — Payment Receipt",
      "==============================",
      `Order ID: ${order._id}`,
      `Listing: ${order.listingTitle || order.listingId}`,
      `Seller: ${order.sellerName || order.sellerId}`,
      `Buyer: ${order.buyerName || ""} <${order.buyerEmail || ""}>`,
      `Amount: ${money(order.amount)} (${order.currency?.toUpperCase() || "USD"})`,
      `Payment status: ${order.paymentStatus}`,
      `Order status: ${order.status}`,
      `Stripe session: ${order.stripeSessionId || "n/a"}`,
      `Ordered: ${order.createdAt || ""}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bechakena-receipt-${order._id.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell
      title="Order Details"
      subtitle={`Order #${id.slice(0, 8)}`}
      links={USER_LINKS}
    >
      {!order && !error && (
        <p className="text-muted-foreground">Loading order…</p>
      )}
      {error && (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      )}
      {order && (
        <div className="space-y-6">
          <div className="rounded-[1.75rem] border border-border/60 bg-card p-6">
            <div className="flex flex-wrap items-start gap-4">
              {order.listingImage && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <Image
                  src={order.listingImage}
                  alt={order.listingTitle || ""}
                  width={96}
                  height={96}
                  className="h-24 w-24 rounded-2xl object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                <Link
                  href={`/listings/${order.listingId}`}
                  className="font-heading text-xl font-bold hover:text-primary"
                >
                  {order.listingTitle || "Listing"}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">
                  Sold by {order.sellerName || "Seller"} · Ordered{" "}
                  {formatAdminDate(order.createdAt)}
                </p>
                <p className="mt-2 flex flex-wrap gap-2">
                  <StatusBadge status={order.status} />
                  <StatusBadge status={order.paymentStatus} />
                </p>
              </div>
              <p className="font-mono text-2xl font-bold text-primary">
                {money(order.amount)}
              </p>
            </div>

            {order.shippingAddress && (
              <p className="mt-4 text-sm text-muted-foreground">
                <span className="font-bold text-foreground">
                  Shipping address:
                </span>{" "}
                {order.shippingAddress}
              </p>
            )}

            <ol className="mt-5 flex flex-wrap gap-2 text-xs font-bold">
              {["pending", "confirmed", "shipped", "delivered"].map((s) => (
                <li
                  key={s}
                  className={`rounded-full px-3 py-1 capitalize ${
                    order.status === s
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {s}
                </li>
              ))}
              {order.status === "cancelled" && (
                <li className="rounded-full bg-destructive px-3 py-1 text-destructive-foreground">
                  cancelled
                </li>
              )}
              {order.status === "refunded" && (
                <li className="rounded-full bg-secondary px-3 py-1">
                  refunded
                </li>
              )}
            </ol>

            <div className="mt-6 flex flex-wrap gap-2">
              {order.status === "pending" &&
                order.paymentStatus === "unpaid" && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={retryPayment}
                      className={btnPrimary}
                    >
                      Retry payment
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        act(
                          `/api/orders/${id}/cancel`,
                          "PATCH",
                          "Order cancelled",
                        )
                      }
                      className="rounded-full bg-destructive/10 px-4 py-2 text-sm font-bold text-destructive"
                    >
                      Cancel order
                    </button>
                  </>
                )}
              {order.status === "shipped" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    act(
                      `/api/orders/${id}/deliver`,
                      "PATCH",
                      "Marked as delivered",
                    )
                  }
                  className={btnPrimary}
                >
                  Mark as delivered
                </button>
              )}
              {order.paymentStatus === "paid" && (
                <button
                  type="button"
                  onClick={downloadReceipt}
                  className={`${btnGhost} flex items-center gap-1.5`}
                >
                  <Download className="h-4 w-4" /> Download receipt
                </button>
              )}
            </div>
          </div>

          {order.status === "delivered" &&
            (review ? (
              <div className="rounded-[1.75rem] border border-border/60 bg-card p-6">
                <h3 className="font-heading text-lg font-bold">Your review</h3>
                <p className="mt-1 text-primary">{"★".repeat(review.rating)}</p>
                {review.comment && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {review.comment}
                  </p>
                )}
              </div>
            ) : (
              <form
                onSubmit={submitReview}
                className="rounded-[1.75rem] border border-border/60 bg-card p-6"
              >
                <h3 className="font-heading text-lg font-bold">
                  Leave a review
                </h3>
                <label className="mt-4 block text-sm font-bold">
                  Rating
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-full border border-border/60 bg-background px-4 text-sm outline-none focus:border-primary sm:w-48"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} star{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="mt-4 block text-sm font-bold">
                  Comment
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                    placeholder="How was the item and seller?"
                    className="mt-1.5 w-full rounded-3xl border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className={`${btnPrimary} mt-4`}
                >
                  Submit review
                </button>
              </form>
            ))}
        </div>
      )}
    </DashboardShell>
  );
}
