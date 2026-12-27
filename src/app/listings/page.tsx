import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import ListingFilters from "@/components/ListingFilters";
import {
  API_BASE_URL,
  type Category,
  type Listing,
  type Paginated,
} from "@/lib/api";

export const metadata: Metadata = {
  title: "Browse Listings — BechaKena.com",
  description:
    "Search approved second-hand listings in your community. Filter by category, condition, location and price.",
};

interface BrowsePageProps {
  searchParams: Promise<{
    search?: string | string[];
    categoryId?: string | string[];
    category?: string | string[];
    condition?: string | string[];
    location?: string | string[];
    minPrice?: string | string[];
    maxPrice?: string | string[];
    sort?: string | string[];
    page?: string | string[];
  }>;
}

function getParam(value: string | string[] | undefined, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/categories`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const body = await res.json().catch(() => null);
    return body?.items ?? body?.categories ?? [];
  } catch {
    return [];
  }
}

async function getListingsData(params: {
  search: string;
  categoryId: string;
  condition: string;
  location: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  page: number;
}): Promise<{ data: Paginated<Listing> | null; error: string | null }> {
  try {
    const qs = new URLSearchParams({
      page: String(params.page),
      limit: "12",
      sort: params.sort,
    });
    if (params.search.trim()) qs.set("search", params.search.trim());
    if (params.categoryId) qs.set("categoryId", params.categoryId);
    if (params.condition) qs.set("condition", params.condition);
    if (params.location.trim()) qs.set("location", params.location.trim());
    if (params.minPrice) qs.set("minPrice", params.minPrice);
    if (params.maxPrice) qs.set("maxPrice", params.maxPrice);

    const res = await fetch(`${API_BASE_URL}/api/listings?${qs.toString()}`, {
      cache: "no-store",
    });
    const body = await res.json().catch(() => null);
    if (!res.ok)
      return { data: null, error: body?.error || "Failed to load listings" };
    return { data: body as Paginated<Listing>, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to load listings",
    };
  }
}

function buildPageHref(
  params: {
    search: string;
    categoryId: string;
    condition: string;
    location: string;
    minPrice: string;
    maxPrice: string;
    sort: string;
  },
  targetPage: number,
) {
  const qs = new URLSearchParams();
  if (params.search.trim()) qs.set("search", params.search.trim());
  if (params.categoryId) qs.set("categoryId", params.categoryId);
  if (params.condition) qs.set("condition", params.condition);
  if (params.location.trim()) qs.set("location", params.location.trim());
  if (params.minPrice) qs.set("minPrice", params.minPrice);
  if (params.maxPrice) qs.set("maxPrice", params.maxPrice);
  if (params.sort !== "newest") qs.set("sort", params.sort);
  if (targetPage > 1) qs.set("page", String(targetPage));
  const query = qs.toString();
  return query ? `/listings?${query}` : "/listings";
}

export default async function BrowseListingsPage({
  searchParams,
}: BrowsePageProps) {
  const raw = await searchParams;
  const search = getParam(raw.search);
  const categoryId = getParam(raw.categoryId) || getParam(raw.category);
  const condition = getParam(raw.condition);
  const location = getParam(raw.location);
  const minPrice = getParam(raw.minPrice);
  const maxPrice = getParam(raw.maxPrice);
  const sort = getParam(raw.sort, "newest");
  const parsedPage = Number(getParam(raw.page, "1"));
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [categories, { data, error }] = await Promise.all([
    getCategories(),
    getListingsData({
      search,
      categoryId,
      condition,
      location,
      minPrice,
      maxPrice,
      sort,
      page,
    }),
  ]);

  const retryHref = buildPageHref(
    { search, categoryId, condition, location, minPrice, maxPrice, sort },
    page,
  );
  const totalPages = data?.totalPages ?? data?.pages ?? 1;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
        Browse Listings
      </span>
      <h1 className="mt-3 font-heading text-4xl font-extrabold">
        Community listings
      </h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Every listing here is from a verified seller and approved by our team.
      </p>

      <ListingFilters
        categories={categories}
        initialSearch={search}
        initialCategoryId={categoryId}
        initialCondition={condition}
        initialLocation={location}
        initialMinPrice={minPrice}
        initialMaxPrice={maxPrice}
        initialSort={sort}
      />

      {error ? (
        <div className="mt-8 rounded-2xl border border-destructive/40 bg-destructive/10 p-8 text-center text-destructive">
          Failed to load listings: {error}{" "}
          <Link href={retryHref} className="underline">
            Retry
          </Link>
        </div>
      ) : !data?.items.length ? (
        <div className="mt-8 rounded-2xl border border-dashed bg-card p-12 text-center">
          <p className="font-semibold">No listings match your filters</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different search, category, or price range.
          </p>
          <Link
            href="/listings"
            className="mt-4 inline-block rounded-full bg-primary px-6 py-2.5 font-bold text-primary-foreground"
          >
            Clear filters
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted-foreground">
            Showing {data.items.length} of {data.total} listings
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              {page <= 1 ? (
                <span className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm opacity-40">
                  <ChevronLeft className="h-4 w-4" /> Prev
                </span>
              ) : (
                <Link
                  href={buildPageHref(
                    {
                      search,
                      categoryId,
                      condition,
                      location,
                      minPrice,
                      maxPrice,
                      sort,
                    },
                    page - 1,
                  )}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
                >
                  <ChevronLeft className="h-4 w-4" /> Prev
                </Link>
              )}
              <span className="text-sm">
                Page {data.page} of {totalPages}
              </span>
              {page >= totalPages ? (
                <span className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm opacity-40">
                  Next <ChevronRight className="h-4 w-4" />
                </span>
              ) : (
                <Link
                  href={buildPageHref(
                    {
                      search,
                      categoryId,
                      condition,
                      location,
                      minPrice,
                      maxPrice,
                      sort,
                    },
                    page + 1,
                  )}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
