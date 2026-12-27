import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { dashboardPathForRole } from "./lib/api";
import { auth } from "./lib/auth";
import { ensureMongoConnected } from "./lib/mongo";

// Legacy /dashboard?view=… URLs (bookmarks and pre-refactor links) map onto
// the role routes so nothing breaks for signed-in users.
const LEGACY_VIEW_ROUTES: Record<string, string[]> = {
  "my-orders": ["/dashboard/user/orders"],
  "my-pizzas": ["/dashboard/seller/listings"],
  "add-pizza": ["/dashboard/seller/listings/create"],
  "incoming-orders": ["/dashboard/seller/sales"],
  premium: ["/dashboard/seller"],
  profile: ["/profile"],
  "admin-users": ["/dashboard/admin/users"],
  "admin-vendors": ["/dashboard/admin/sellers"],
  "admin-customers": ["/dashboard/admin/users"],
  "admin-approvals": ["/dashboard/admin/listings"],
  "admin-pizzas": ["/dashboard/admin/listings"],
  "admin-orders": ["/dashboard/admin/orders"],
  "admin-payments": ["/dashboard/admin/transactions"],
  "admin-settings": ["/dashboard/admin"],
};

// Pre-marketplace dashboard prefixes now live under seller/user.
const LEGACY_PREFIXES: [string, string][] = [
  ["/dashboard/vendor", "/dashboard/seller"],
  ["/dashboard/customer", "/dashboard/user"],
];

// Proxy gate: unauthenticated users go to Sign In; authenticated users are
// bounced to their own role dashboard when they enter another role's area.
// Blocked users cannot reach app routes (they are also rejected by Express
// on every API call and cannot create sessions via Better Auth).
// Express re-verifies role + ownership on every API call regardless.
export const proxy = async (request: NextRequest) => {
  await ensureMongoConnected().catch(() => undefined);
  // `headers()` from next/headers does not reliably carry the incoming
  // request cookies in production — always pass the actual request headers
  // so the session cookie is seen. Cookie cache is disabled so role changes
  // (e.g. promotion to admin in MongoDB) take effect immediately.
  const session = await auth.api
    .getSession({
      headers: request.headers,
      query: { disableCookieCache: true },
    })
    .catch(() => null);
  const user = session?.user as
    | {
        role?: string;
        sellerStatus?: string | null;
        isBlocked?: boolean;
        isBanned?: boolean;
      }
    | undefined;

  if (!user) {
    const url = new URL("/login", request.url);
    url.searchParams.set(
      "callbackUrl",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );
    return NextResponse.redirect(url);
  }

  if (user.isBlocked || user.isBanned) {
    return NextResponse.redirect(new URL("/login?blocked=1", request.url));
  }

  // Normalize legacy roles onto the marketplace ones.
  const rawRole = user.role;
  const role =
    rawRole === "admin"
      ? "admin"
      : rawRole === "seller" || rawRole === "vendor"
        ? "seller"
        : "user";
  const { pathname } = request.nextUrl;

  // Pending/rejected sellers land on a dedicated status page instead of the
  // seller workspace. Legacy "vendor" accounts predate sellerStatus and
  // were premium (approved) sellers, so they are not redirected.
  if (
    role === "seller" &&
    rawRole !== "vendor" &&
    user.sellerStatus !== "approved" &&
    pathname.startsWith("/dashboard/seller") &&
    pathname !== "/dashboard/seller/status" &&
    pathname !== "/dashboard/seller/profile"
  ) {
    return NextResponse.redirect(
      new URL("/dashboard/seller/status", request.url),
    );
  }

  if (pathname === "/dashboard") {
    const view = request.nextUrl.searchParams.get("view");
    const legacy = view ? LEGACY_VIEW_ROUTES[view]?.[0] : undefined;
    return NextResponse.redirect(
      new URL(legacy ?? dashboardPathForRole(role), request.url),
    );
  }

  for (const [from, to] of LEGACY_PREFIXES) {
    if (pathname === from || pathname.startsWith(`${from}/`)) {
      const target =
        pathname.slice(from.length).replace(/^\/menu/, "/listings") +
        request.nextUrl.search;
      return NextResponse.redirect(new URL(`${to}${target}`, request.url));
    }
  }

  const required = pathname.startsWith("/dashboard/admin")
    ? "admin"
    : pathname.startsWith("/dashboard/seller")
      ? "seller"
      : pathname.startsWith("/dashboard/user")
        ? "user"
        : null;

  // Sellers are also buyers: they may enter the user area (purchases,
  // wishlist, reviews). Pure buyers may not enter the seller area.
  if (required === "user" && role === "seller") return;

  // Every role stays in its own dashboard area (no Admin cross-role bypass).
  // Wrong-role entries land on the dedicated unauthorized page, which links
  // the user back to their own dashboard.
  if (required && required !== role) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }
};

export const config = {
  matcher: [
    "/profile",
    "/become-a-seller",
    "/dashboard",
    "/dashboard/:path*",
    // Guard listing creation/editing sub-pages embedded in dashboards via
    // the /dashboard matcher above; public /listings stays public.
    "/payment/:path*",
  ],
};
