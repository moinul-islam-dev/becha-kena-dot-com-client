import { getTokenFromClient } from "./getTokenClient";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const LISTING_CONDITIONS = [
  "new",
  "like-new",
  "used",
  "refurbished",
] as const;

export type ListingCondition = (typeof LISTING_CONDITIONS)[number];

export type Role = "admin" | "user" | "seller";

export type SellerStatus = "pending" | "approved" | "rejected";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  // Alias of `image` (spec field name), returned by the Express API.
  profileImage?: string | null;
  role?: string;
  sellerStatus?: SellerStatus | null;
  businessName?: string;
  businessDescription?: string;
  phone?: string;
  address?: string;
  wishlist?: string[];
  isBlocked?: boolean;
  isBanned?: boolean;
}

export interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  createdAt?: string;
}

export interface SellerInfo {
  id: string;
  name?: string;
  businessName?: string;
  image?: string;
  sellerStatus?: string | null;
}

// Listing documents as stored by the Express API (listings collection).
export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName?: string;
  condition: ListingCondition | string;
  location?: string;
  sellerId: string;
  sellerName?: string;
  sellerImage?: string;
  seller?: SellerInfo | null;
  status: "pending" | "approved" | "rejected" | "sold" | "active";
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export interface Order {
  _id: string;
  buyerId: string;
  buyerName?: string;
  buyerEmail?: string;
  sellerId: string;
  sellerName?: string;
  sellerEmail?: string;
  listingId: string;
  listingTitle?: string;
  listingImage?: string;
  amount: number;
  currency?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress?: string;
  stripeSessionId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Payment {
  _id: string;
  orderId: string;
  transactionId?: string | null;
  stripeSessionId?: string;
  paymentIntentId?: string | null;
  buyerId?: string;
  sellerId?: string;
  sellerName?: string;
  amount: number;
  currency: string;
  method?: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  _id: string;
  orderId: string;
  reviewerId: string;
  reviewerName?: string;
  reviewerImage?: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment?: string;
  createdAt?: string;
}

export interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription?: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  user?: {
    id: string;
    name?: string;
    email?: string;
    image?: string | null;
  } | null;
  createdAt?: string;
}

export interface AppNotification {
  _id: string;
  userId: string;
  type: string;
  title: string;
  message?: string;
  link?: string;
  isRead?: boolean;
  createdAt?: string;
}

export interface AdminUser {
  id: string;
  _id?: string;
  name?: string;
  email: string;
  image?: string | null;
  role: string;
  sellerStatus?: SellerStatus | null;
  businessName?: string;
  phone?: string;
  isBlocked?: boolean;
  isBanned?: boolean;
  createdAt?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  // The API returns both spellings (see pageMeta on the server).
  totalPages: number;
  pages: number;
}

// Thrown by apiFetch so callers can react to HTTP status / server error
// codes (e.g. 401 -> sign in) in addition to the human-readable message.
export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  withAuth = true,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (withAuth) {
    const token = await getTokenFromClient();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  if (
    init.body &&
    typeof init.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch {
    // Network-level failure (backend down / wrong API URL / CORS blocked).
    // Surface an actionable message instead of a raw "Failed to fetch", and
    // never retry blindly — callers decide whether a retry is safe.
    throw new ApiError(
      `Could not reach the API server at ${API_BASE_URL} — is the backend running?`,
      0,
    );
  }
  const data = (await res.json().catch(() => null)) as T & {
    error?: string;
    message?: string;
    code?: string;
  };
  if (!res.ok) {
    throw new ApiError(
      data?.error || data?.message || `Request failed (${res.status})`,
      res.status,
      data?.code,
    );
  }
  return data;
}

export const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  body: JSON.stringify(body),
});

export function dashboardPathForRole(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller" || role === "vendor") return "/dashboard/seller";
  return "/dashboard/user";
}

export function money(value?: number | null): string {
  return `$${(value ?? 0).toFixed(2)}`;
}

// B-18: lightweight cross-component wishlist sync (no state library).
// Listing cards/detail dispatch this after a toggle; other mounted hearts
// for the same listing update immediately.
export const WISHLIST_CHANGED_EVENT = "bechakena:wishlist-changed";

export function notifyWishlistChanged(listingId: string, wishlisted: boolean) {
  window.dispatchEvent(
    new CustomEvent(WISHLIST_CHANGED_EVENT, {
      detail: { listingId, wishlisted },
    }),
  );
}

export const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=900&q=80";
