"use client";

import AdminShell from "@/components/AdminShell";
import AdminReviewsClient from "@/components/admin/AdminReviewsClient";

export default function AdminReviewsPage() {
  return (
    <AdminShell title="Reviews">
      <AdminReviewsClient />
    </AdminShell>
  );
}
