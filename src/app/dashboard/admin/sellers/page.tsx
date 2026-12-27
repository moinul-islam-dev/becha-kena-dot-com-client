"use client";

import AdminShell from "@/components/AdminShell";
import AdminSellersClient from "@/components/admin/AdminSellersClient";

export default function AdminSellersPage() {
  return (
    <AdminShell title="Sellers">
      <AdminSellersClient />
    </AdminShell>
  );
}
