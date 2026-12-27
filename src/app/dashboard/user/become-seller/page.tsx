import type { Metadata } from "next";
import BecomeSellerForm from "@/components/BecomeSellerForm";

export const metadata: Metadata = {
  title: "Become a Seller",
};

export default function DashboardBecomeSellerPage() {
  return <BecomeSellerForm />;
}
