import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DashboardShell, {
  EmptyState,
  StatCard,
} from "@/components/DashboardShell";
import NotificationsList from "@/components/NotificationsList";
import OrderTable from "@/components/OrderTable";
import { API_BASE_URL, money, type Order } from "@/lib/api";
import { getServerHeaders } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "My Dashboard — BechaKena.com",
};

const API_BASE = API_BASE_URL;

import { USER_LINKS } from "@/lib/links";

const LINKS = USER_LINKS;

interface BuyerStats {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  pending: number;
  delivered: number;
}

async function getBuyerData(): Promise<{
  stats: BuyerStats | null;
  orders: Order[];
  error: string | null;
  token: string | null;
}> {
  const tokenRes = await getServerHeaders();
  if (!tokenRes.token)
    return { stats: null, orders: [], error: null, token: null };
  try {
    const [statsRes, ordersRes] = await Promise.all([
      fetch(`${API_BASE}/api/user/stats`, {
        headers: tokenRes.headers,
        cache: "no-store",
      }),
      fetch(`${API_BASE}/api/orders/my`, {
        headers: tokenRes.headers,
        cache: "no-store",
      }),
    ]);
    if (!statsRes.ok || !ordersRes.ok) {
      return {
        stats: null,
        orders: [],
        error: "Failed to load your dashboard",
        token: tokenRes.token,
      };
    }
    const [stats, ordersBody] = (await Promise.all([
      statsRes.json(),
      ordersRes.json(),
    ])) as [BuyerStats, { items?: Order[] }];
    return {
      stats,
      orders: ordersBody.items ?? [],
      error: null,
      token: tokenRes.token,
    };
  } catch (err) {
    return {
      stats: null,
      orders: [],
      error:
        err instanceof Error ? err.message : "Failed to load your dashboard",
      token: tokenRes.token,
    };
  }
}

export default async function BuyerDashboardPage() {
  const { stats, orders, error, token } = await getBuyerData();
  if (!token) redirect("/login?callbackUrl=/dashboard/user");

  return (
    <DashboardShell
      title="My Dashboard"
      subtitle="Your orders, wishlist, and account at a glance."
      links={LINKS}
    >
      <div className="space-y-6">
        {error && (
          <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
            {error}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total orders" value={stats?.totalOrders ?? 0} />
          <StatCard label="Total spent" value={money(stats?.totalSpent ?? 0)} />
          <StatCard label="Wishlist items" value={stats?.wishlistCount ?? 0} />
          <StatCard
            label="In progress"
            value={stats?.pending ?? 0}
            hint={`${stats?.delivered ?? 0} delivered`}
          />
        </div>

        <h2 className="font-heading text-xl font-bold">Recent orders</h2>
        {orders.length ? (
          <OrderTable orders={orders.slice(0, 5)} />
        ) : (
          <EmptyState text="No orders yet — browse listings and place your first order." />
        )}

        <h2 className="font-heading text-xl font-bold">Notifications</h2>
        <NotificationsList />
      </div>
    </DashboardShell>
  );
}
