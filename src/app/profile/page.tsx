import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ProfileClient, { type ProfileUser } from "@/components/ProfileClient";
import { API_BASE_URL } from "@/lib/api";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Profile Settings",
};

const API_BASE = API_BASE_URL;

async function getCurrentUser(): Promise<ProfileUser | null> {
  const { headers, token } = await getServerHeaders({ cache: "no-store" });
  if (!token) return null;

  try {
    const res = await fetch(`${API_BASE}/api/users/me`, {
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

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/profile");
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">
        Profile Settings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {user.email} • Role: {user.role || "user"} (role & seller status cannot
        be changed here)
      </p>

      <div className="mt-6">
        <ProfileClient initialUser={user} />
      </div>
    </div>
  );
}
