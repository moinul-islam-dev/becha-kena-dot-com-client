import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ListingCard from "@/components/ListingCard";
import {
  API_BASE_URL,
  type Category,
  type Listing,
  type Paginated,
} from "@/lib/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const category = await getCategory(id);
  return {
    title: category ? `${category.name}` : "Category",
    description: category?.description || "Browse listings in this category",
  };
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

async function getCategory(id: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => String(c._id) === id) ?? null;
}

async function getListings(categoryId: string): Promise<Listing[]> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/api/listings?categoryId=${encodeURIComponent(categoryId)}&limit=24`,
      { cache: "no-store" },
    );
    if (!res.ok) return [];
    const body = (await res
      .json()
      .catch(() => null)) as Paginated<Listing> | null;
    return body?.items ?? [];
  } catch {
    return [];
  }
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await getCategory(id);
  if (!category) notFound();

  const listings = await getListings(String(category._id));

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
      <Link
        href="/categories"
        className="text-sm font-bold text-primary hover:underline"
      >
        ← All categories
      </Link>
      <h1 className="mt-3 font-heading text-4xl font-extrabold">
        {category.name}
      </h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        {category.description || "Fresh community listings in this category."}
      </p>

      {listings.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((l) => (
            <ListingCard key={l._id} listing={l} />
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-3xl border border-border/60 bg-card p-6 text-center text-muted-foreground">
          No listings in {category.name} yet — sellers are adding new items
          every day.
        </p>
      )}

      <Link
        href={`/listings?categoryId=${category._id}`}
        className="mt-8 inline-block rounded-full bg-secondary px-6 py-3 text-sm font-bold transition hover:opacity-80"
      >
        Browse all {category.name} listings with filters →
      </Link>
    </section>
  );
}
