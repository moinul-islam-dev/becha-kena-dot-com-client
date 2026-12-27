"use client";

import AdminShell from "@/components/AdminShell";
import AdminTransactionsClient from "@/components/admin/AdminTransactionsClient";

export default function AdminTransactionsPage() {
  return (
    <AdminShell title="Transactions">
      <AdminTransactionsClient />
    </AdminShell>
  );
}
