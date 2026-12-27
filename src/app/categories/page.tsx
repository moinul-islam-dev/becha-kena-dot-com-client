import type { Metadata } from "next";
import Link from "next/link";
import { API_BASE_URL, type Category } from "@/lib/api";

export const metadata: Metadata = {
  title: "Categories — BechaKena.com",
  description: "Browse marketplace categories and the listings inside them.",
};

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

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
        Categories
      </span>
      <h1 className="mt-3 font-heading text-4xl font-extrabold">
        Browse by category
      </h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Find pre-loved treasures in your community, category by category.
      </p>

      {categories.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c._id}
              href={`/listings?categoryId=${c._id}`}
              className="group overflow-hidden rounded-[1.75rem] border border-border/60 bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              {c.image ? (
                <div className="aspect-[16/8] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.image}
                    alt={c.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="grid aspect-[16/8] place-items-center bg-secondary font-heading text-3xl font-extrabold text-primary">
                  {c.name.charAt(0)}
                </div>
              )}
              <div className="p-5">
                <h2 className="font-heading text-xl font-bold">{c.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {c.description || "Browse listings in this category"}
                </p>
                <span className="mt-3 inline-block text-sm font-bold text-primary">
                  Explore listings →
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-3xl border border-border/60 bg-card p-6 text-center text-muted-foreground">
          Categories are being set up. Browse all listings meanwhile.
        </p>
      )}
    </section>
  );
}
