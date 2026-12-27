"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import ListingForm from "@/components/ListingForm";
import { apiFetch, type Listing } from "@/lib/api";
import { SELLER_LINKS } from "@/lib/links";

export default function EditListingPage() {
  const params = useParams();
  const id = String(params.id || "");
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<Listing>(`/api/listings/${id}`)
      .then(setListing)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load listing"),
      );
  }, [id]);

  return (
    <DashboardShell
      title="Edit Listing"
      subtitle="Material changes to a live listing go back for approval."
      links={SELLER_LINKS}
    >
      {error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      ) : !listing ? (
        <p className="text-muted-foreground">Loading listing…</p>
      ) : (
        <ListingForm
          initial={listing}
          onDone={() => {
            toast.success("Listing saved");
            router.push("/dashboard/seller/listings");
          }}
          onCancel={() => router.push("/dashboard/seller/listings")}
        />
      )}
    </DashboardShell>
  );
}
