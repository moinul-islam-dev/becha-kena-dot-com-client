import { CircleCheck, CircleX, Clock3 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { API_BASE_URL, type SessionUser } from "@/lib/api";
import { SELLER_LINKS } from "@/lib/links";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Seller Status",
};

async function getCurrentUser(): Promise<SessionUser | null> {
  const { headers, token } = await getServerHeaders({ cache: "no-store" });
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/users/me`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = await res.json().catch(() => null);
    return (body?.user ?? body ?? null) as SessionUser | null;
  } catch {
    return null;
  }
}

export default async function SellerStatusPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/dashboard/seller/status");
  }

  const status = user.sellerStatus || "pending";
  const approved = status === "approved";
  const rejected = status === "rejected";

  return (
    <DashboardShell
      title="Seller Status"
      subtitle="Only approved sellers can access the seller dashboard."
      links={SELLER_LINKS}
    >
      <div className="max-w-xl rounded-[1.75rem] border border-border/60 bg-card p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-foreground">
          {approved ? (
            <CircleCheck className="h-7 w-7" />
          ) : rejected ? (
            <CircleX className="h-7 w-7 text-destructive" />
          ) : (
            <Clock3 className="h-7 w-7" />
          )}
        </span>
        <h2 className="mt-4 font-heading text-2xl font-extrabold">
          {approved
            ? "You are an approved seller"
            : rejected
              ? "Your seller application was not approved"
              : "Your seller application is under review"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {approved
            ? "Head to your seller dashboard to create listings and manage sales."
            : rejected
              ? "You remain a buyer for now. Review your details and submit a new application — our team will review it again."
              : "An admin is reviewing your business details. You can keep shopping as a buyer meanwhile, and you'll get a notification here once the decision is made."}
        </p>
        <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Status: <span className="text-primary">{status}</span>
          {user.businessName ? ` · ${user.businessName}` : ""}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {approved ? (
            <Link
              href="/dashboard/seller"
              className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:opacity-90"
            >
              Go to Seller Dashboard
            </Link>
          ) : (
            <Link
              href="/become-a-seller"
              className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:opacity-90"
            >
              {rejected ? "Apply again" : "View my application"}
            </Link>
          )}
          <Link
            href="/dashboard/user"
            className="rounded-full bg-secondary px-6 py-3 text-sm font-bold transition hover:opacity-80"
          >
            My buyer dashboard
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}
