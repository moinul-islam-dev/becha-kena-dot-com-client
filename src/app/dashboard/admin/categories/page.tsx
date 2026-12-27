"use client";

import AdminShell from "@/components/AdminShell";
import AdminCategoriesClient from "@/components/admin/AdminCategoriesClient";

export default function AdminCategoriesPage() {
  return (
    <AdminShell title="Categories">
      <AdminCategoriesClient />
    </AdminShell>
  );
}
