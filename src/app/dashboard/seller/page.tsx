import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import DashboardShell, {
  EmptyState,
  StatCard,
} from "@/components/DashboardShell";
import NotificationsList from "@/components/NotificationsList";
import OrderTable from "@/components/OrderTable";
import SimpleBarChart from "@/components/SimpleBarChart";
import { API_BASE_URL, money, type Order } from "@/lib/api";
import { SELLER_LINKS } from "@/lib/links";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Seller Dashboard — BechaKena.com",
};

const API_BASE = API_BASE_URL;

interface SellerStats {
  totalListings: number;
  activeListings: number;
  pendingListings: number;
  soldListings: number;
  totalViews: number;
  totalOrders: number;
  totalRevenue: number;
  pendingShipments: number;
  monthlySales: { month: string; revenue: number; orders: number }[];
  sellerApproved: boolean;
  sellerStatus: string;
}

async function getSellerData(): Promise<{
  stats: SellerStats | null;
  sales: Order[];
  error: string | null;
  token: string | null;
}> {
  const tokenRes = await getServerHeaders();
  if (!tokenRes.token)
    return { stats: null, sales: [], error: null, token: null };
  try {
    const [statsRes, salesRes] = await Promise.all([
      fetch(`${API_BASE}/api/seller/stats`, {
        headers: tokenRes.headers,
        cache: "no-store",
      }),
      fetch(`${API_BASE}/api/seller/orders/sales`, {
        headers: tokenRes.headers,
        cache: "no-store",
      }),
    ]);
    if (!statsRes.ok) {
      // Non-sellers (e.g. plain buyers hitting this route) land back on
      // their own dashboard via the proxy role check; surface the message.
      const body = await statsRes.json().catch(() => ({}));
      return {
        stats: null,
        sales: [],
        error: body?.error || "Failed to load seller dashboard",
        token: tokenRes.token,
      };
    }
    const stats = (await statsRes.json()) as SellerStats;
    const salesBody = salesRes.ok
      ? ((await salesRes.json().catch(() => null)) as {
          items?: Order[];
        } | null)
      : null;
    return {
      stats,
      sales: salesBody?.items ?? [],
      error: null,
      token: tokenRes.token,
    };
  } catch (err) {
    return {
      stats: null,
      sales: [],
      error:
        err instanceof Error ? err.message : "Failed to load seller dashboard",
      token: tokenRes.token,
    };
  }
}

export default async function SellerDashboardPage() {
  const { stats, sales, error, token } = await getSellerData();
  if (!token) redirect("/login?callbackUrl=/dashboard/seller");

  if (stats && !stats.sellerApproved) {
    return (
      <DashboardShell
        title="Seller Dashboard"
        subtitle="Your seller application status."
        links={SELLER_LINKS}
      >
        <div className="rounded-[2rem] border border-border/60 bg-card p-8 text-center">
          <h2 className="font-heading text-2xl font-extrabold capitalize">
            Seller status: {stats.sellerStatus}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {stats.sellerStatus === "rejected"
              ? "Your application wasn't approved this time. You can review the details and submit a new application — you can keep buying in the meantime."
              : "Your seller application is being reviewed by our team. Once approved, you can create listings and access the full seller dashboard. You'll get a notification here when it's decided."}
          </p>
          <Link
            href="/become-a-seller"
            className="mt-5 inline-block rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground"
          >
            View application status
          </Link>
        </div>
        <div className="mt-6">
          <h3 className="mb-3 font-heading text-xl font-bold">Notifications</h3>
          <NotificationsList />
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title="Seller Dashboard"
      subtitle="Listings, sales, and revenue at a glance."
      links={SELLER_LINKS}
    >
      <div className="space-y-6">
        {error && (
          <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
            {error}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total listings" value={stats?.totalListings ?? 0} />
          <StatCard
            label="Active listings"
            value={stats?.activeListings ?? 0}
            hint={`${stats?.pendingListings ?? 0} pending approval`}
          />
          <StatCard label="Sold listings" value={stats?.soldListings ?? 0} />
          <StatCard
            label="Total revenue"
            value={money(stats?.totalRevenue ?? 0)}
            hint={`${stats?.totalViews ?? 0} listing views`}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard label="Orders received" value={stats?.totalOrders ?? 0} />
          <StatCard
            label="Pending shipments"
            value={stats?.pendingShipments ?? 0}
          />
        </div>

        <SimpleBarChart
          title="Monthly revenue ($)"
          data={(stats?.monthlySales ?? []).map((m) => ({
            label: m.month,
            value: Math.round(m.revenue),
          }))}
        />

        <h2 className="font-heading text-xl font-bold">Recent orders</h2>
        {sales.length ? (
          <OrderTable orders={sales.slice(0, 5)} />
        ) : (
          <EmptyState text="No orders yet. Approved listings will appear here once buyers purchase." />
        )}

        <h2 className="font-heading text-xl font-bold">Notifications</h2>
        <NotificationsList />
      </div>
    </DashboardShell>
  );
}
