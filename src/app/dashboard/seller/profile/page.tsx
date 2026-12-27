import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import ProfileClient, { type ProfileUser } from "@/components/ProfileClient";
import { API_BASE_URL } from "@/lib/api";
import { SELLER_LINKS } from "@/lib/links";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Seller Profile",
};

async function getCurrentUser(): Promise<ProfileUser | null> {
  const { headers, token } = await getServerHeaders({ cache: "no-store" });
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/users/me`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = await res.json().catch(() => null);
    return (body?.user ?? body ?? null) as ProfileUser | null;
  } catch {
    return null;
  }
}

export default async function SellerProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/dashboard/seller/profile");
  }

  return (
    <DashboardShell
      title="Seller Profile"
      subtitle="Business info, contact details, and profile photo."
      links={SELLER_LINKS}
    >
      <ProfileClient initialUser={user} />
    </DashboardShell>
  );
}
