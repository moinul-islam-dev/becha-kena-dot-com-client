"use client";

import AdminShell from "@/components/AdminShell";
import AdminOrdersClient from "@/components/admin/AdminOrdersClient";

export default function AdminOrdersPage() {
  return (
    <AdminShell title="Orders">
      <AdminOrdersClient />
    </AdminShell>
  );
}
