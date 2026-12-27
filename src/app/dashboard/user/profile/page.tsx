import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import ProfileClient, { type ProfileUser } from "@/components/ProfileClient";
import { API_BASE_URL } from "@/lib/api";
import { USER_LINKS } from "@/lib/links";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Profile Management",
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

export default async function UserProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/dashboard/user/profile");
  }

  return (
    <DashboardShell
      title="Profile Management"
      subtitle="Update your name, photo, phone, and address."
      links={USER_LINKS}
    >
      <ProfileClient initialUser={user} />
    </DashboardShell>
  );
}
