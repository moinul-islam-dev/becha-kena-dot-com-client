"use client";

import { useRouter } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import ListingForm from "@/components/ListingForm";
import { SELLER_LINKS } from "@/lib/links";

export default function CreateListingPage() {
  const router = useRouter();
  return (
    <DashboardShell
      title="Create Listing"
      subtitle="List an item for sale in your community."
      links={SELLER_LINKS}
    >
      <ListingForm onDone={() => router.push("/dashboard/seller/listings")} />
    </DashboardShell>
  );
}
