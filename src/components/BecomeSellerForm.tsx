"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ApiError, apiFetch, type SellerApplication } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

const inputCls =
  "w-full rounded-full border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary";
const btnPrimary =
  "mt-5 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50";

export default function BecomeSellerForm() {
  const { data, isPending } = useSession();
  const user = data?.user as
    | { role?: string; sellerStatus?: string | null }
    | undefined;
  const [application, setApplication] = useState<SellerApplication | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [nidUrl, setNidUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      const d = await apiFetch<{
        application: SellerApplication | null;
        sellerStatus?: string | null;
      }>("/api/seller-applications/mine");
      setApplication(d.application);
      const appBusinessName = d.application?.businessName;
      if (appBusinessName) setBusinessName((v) => v || appBusinessName);
    } catch {
      setApplication(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const uploadNid = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const d = await apiFetch<{ url: string }>("/api/upload/image", {
        method: "POST",
        body: form,
      });
      setNidUrl(d.url);
      toast.success("Document uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const doc = nidUrl.trim();
    if (!doc) {
      toast.error(
        "Please paste a document URL or upload your NID/document first.",
      );
      return;
    }
    if (doc.length > 2048) {
      toast.error("Document URL is too long (max 2048 characters).");
      return;
    }
    try {
      const parsed = new URL(doc);
      if (!["http:", "https:"].includes(parsed.protocol))
        throw new Error("bad protocol");
    } catch {
      toast.error("Document must be a valid http/https URL.");
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/api/seller-applications", {
        method: "POST",
        body: JSON.stringify({
          businessName,
          businessDescription: description,
          nidOrDocument: nidUrl,
        }),
      });
      toast.success("Application submitted — we'll review it shortly.");
      void load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409)
        toast.error("You already have a pending application.");
      else
        toast.error(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setBusy(false);
    }
  };

  if (isPending || loading)
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center text-muted-foreground">
        Loading…
      </section>
    );

  if (!user)
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-[2rem] border border-border/60 bg-card p-10">
          <h1 className="font-heading text-3xl font-extrabold">
            Become a Seller
          </h1>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            Create your free BechaKena account first — buyers can apply to sell
            at any time.
          </p>
          <Link
            href="/signup?callbackUrl=/become-a-seller"
            className="mt-5 inline-block rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground"
          >
            Create account
          </Link>
        </div>
      </section>
    );

  const status =
    application?.status ||
    (user.sellerStatus as string | null) ||
    (user.role === "seller" || (user.role as string) === "vendor"
      ? "pending"
      : null);
  const alreadySeller =
    (user.role === "seller" || (user.role as string) === "vendor") &&
    status === "approved";

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
        Become a Seller
      </span>
      <h1 className="mt-3 font-heading text-4xl font-extrabold">
        Sell on BechaKena.com
      </h1>
      <p className="mt-2 text-muted-foreground">
        Verified sellers can list items, receive Stripe payments, and manage
        orders from their own dashboard.
      </p>

      {alreadySeller ? (
        <div className="mt-8 rounded-[1.75rem] border border-border/60 bg-card p-8 text-center">
          <h2 className="font-heading text-2xl font-extrabold">
            You&apos;re an approved seller ✓
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Head to your seller dashboard to create listings and manage sales.
          </p>
          <Link
            href="/dashboard/seller"
            className="mt-5 inline-block rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground"
          >
            Go to Seller Dashboard
          </Link>
        </div>
      ) : status === "pending" ? (
        <div className="mt-8 rounded-[1.75rem] border border-border/60 bg-card p-8 text-center">
          <h2 className="font-heading text-2xl font-extrabold">
            Application pending review
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {application
              ? `Your application for "${application.businessName}" is with our team. You'll get a notification here once it's decided.`
              : "Your seller registration is waiting for review. Submit the application form below so our team can verify your business."}
          </p>
          {!application && (
            <p className="mt-2 text-sm text-muted-foreground">
              Complete the form below to submit your business details and
              NID/document.
            </p>
          )}
        </div>
      ) : status === "rejected" ? (
        <div className="mt-8 rounded-[1.75rem] border border-border/60 bg-card p-8 text-center">
          <h2 className="font-heading text-2xl font-extrabold">
            Application not approved
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You can review the details and submit a new application below. You
            remain a buyer in the meantime.
          </p>
        </div>
      ) : null}

      {!alreadySeller && status !== "pending" && (
        <form
          onSubmit={submit}
          className="mt-8 space-y-4 rounded-[1.75rem] border border-border/60 bg-card p-6"
        >
          <h2 className="font-heading text-xl font-bold">Seller application</h2>
          <label className="block text-sm font-bold">
            Business name
            <input
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className={`${inputCls} mt-1.5`}
              placeholder="e.g. Rahim's Gadget Hub"
            />
          </label>
          <label className="block text-sm font-bold">
            Business description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="What do you sell? How long have you been trading?"
              className="mt-1.5 w-full rounded-3xl border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
          </label>
          <div>
            <span className="text-sm font-bold">NID / document</span>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input
                value={nidUrl}
                onChange={(e) => setNidUrl(e.target.value)}
                required
                maxLength={2048}
                className={inputCls}
                placeholder="Paste document URL or upload below"
              />
              <label className="shrink-0 cursor-pointer rounded-full bg-secondary px-4 py-3 text-center text-sm font-bold transition hover:opacity-80">
                {uploading ? "Uploading…" : "Upload document"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    e.target.files?.[0] && uploadNid(e.target.files[0])
                  }
                />
              </label>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy || uploading}
            className={btnPrimary}
          >
            {busy ? "Submitting…" : "Submit application"}
          </button>
        </form>
      )}

      {status === "pending" && !application && (
        <form
          onSubmit={submit}
          className="mt-8 space-y-4 rounded-[1.75rem] border border-border/60 bg-card p-6"
        >
          <h2 className="font-heading text-xl font-bold">Seller application</h2>
          <label className="block text-sm font-bold">
            Business name
            <input
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className={`${inputCls} mt-1.5`}
              placeholder="e.g. Rahim's Gadget Hub"
            />
          </label>
          <label className="block text-sm font-bold">
            Business description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="What do you sell? How long have you been trading?"
              className="mt-1.5 w-full rounded-3xl border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
          </label>
          <div>
            <span className="text-sm font-bold">NID / document</span>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input
                value={nidUrl}
                onChange={(e) => setNidUrl(e.target.value)}
                required
                maxLength={2048}
                className={inputCls}
                placeholder="Paste document URL or upload below"
              />
              <label className="shrink-0 cursor-pointer rounded-full bg-secondary px-4 py-3 text-center text-sm font-bold transition hover:opacity-80">
                {uploading ? "Uploading…" : "Upload document"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    e.target.files?.[0] && uploadNid(e.target.files[0])
                  }
                />
              </label>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy || uploading}
            className={btnPrimary}
          >
            {busy ? "Submitting…" : "Submit application"}
          </button>
        </form>
      )}
    </section>
  );
}
