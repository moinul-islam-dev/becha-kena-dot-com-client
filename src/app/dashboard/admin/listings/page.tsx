"use client";

import AdminShell from "@/components/AdminShell";
import AdminListingsClient from "@/components/admin/AdminListingsClient";

export default function AdminListingsPage() {
  return (
    <AdminShell title="Listings">
      <AdminListingsClient />
    </AdminShell>
  );
}
