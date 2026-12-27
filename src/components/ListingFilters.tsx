"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { type Category, LISTING_CONDITIONS } from "@/lib/api";

interface ListingFiltersProps {
  categories: Category[];
  initialSearch: string;
  initialCategoryId: string;
  initialCondition: string;
  initialLocation: string;
  initialMinPrice: string;
  initialMaxPrice: string;
  initialSort: string;
}

interface FilterValues {
  search: string;
  categoryId: string;
  condition: string;
  location: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

export default function ListingFilters({
  categories,
  initialSearch,
  initialCategoryId,
  initialCondition,
  initialLocation,
  initialMinPrice,
  initialMaxPrice,
  initialSort,
}: ListingFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(initialSearch);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [condition, setCondition] = useState(initialCondition);
  const [location, setLocation] = useState(initialLocation);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [sort, setSort] = useState(initialSort);

  const pushFilters = useCallback(
    (next: FilterValues) => {
      const qs = new URLSearchParams();
      if (next.search.trim()) qs.set("search", next.search.trim());
      if (next.categoryId) qs.set("categoryId", next.categoryId);
      if (next.condition) qs.set("condition", next.condition);
      if (next.location.trim()) qs.set("location", next.location.trim());
      if (next.minPrice) qs.set("minPrice", next.minPrice);
      if (next.maxPrice) qs.set("maxPrice", next.maxPrice);
      if (next.sort !== "newest") qs.set("sort", next.sort);

      const query = qs.toString();
      startTransition(() => {
        router.replace(query ? `/listings?${query}` : "/listings", {
          scroll: false,
        });
      });
    },
    [router],
  );

  // Debounce text inputs so typing doesn't spam server requests.
  useEffect(() => {
    if (
      search === initialSearch &&
      location === initialLocation &&
      minPrice === initialMinPrice &&
      maxPrice === initialMaxPrice
    ) {
      return;
    }
    const timer = setTimeout(() => {
      pushFilters({
        search,
        categoryId,
        condition,
        location,
        minPrice,
        maxPrice,
        sort,
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [
    search,
    location,
    minPrice,
    maxPrice,
    categoryId,
    condition,
    sort,
    initialSearch,
    initialLocation,
    initialMinPrice,
    initialMaxPrice,
    pushFilters,
  ]);

  const inputCls = "h-10 w-full rounded-lg border bg-background px-3 text-sm";

  return (
    <div
      className={`mt-6 grid gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4 ${isPending ? "opacity-70" : ""}`}
    >
      <label className="relative block sm:col-span-2">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or description…"
          className={`${inputCls} pl-9`}
        />
      </label>

      <select
        value={categoryId}
        onChange={(e) => {
          const next = e.target.value;
          setCategoryId(next);
          pushFilters({
            search,
            categoryId: next,
            condition,
            location,
            minPrice,
            maxPrice,
            sort,
          });
        }}
        className={inputCls}
      >
        <option value="">All Categories</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        value={sort}
        onChange={(e) => {
          const next = e.target.value;
          setSort(next);
          pushFilters({
            search,
            categoryId,
            condition,
            location,
            minPrice,
            maxPrice,
            sort: next,
          });
        }}
        className={inputCls}
      >
        <option value="newest">Sort: Newest</option>
        <option value="price-low">Price: Low to High</option>
        <option value="price-high">Price: High to Low</option>
        <option value="popular">Most Popular</option>
      </select>

      <select
        value={condition}
        onChange={(e) => {
          const next = e.target.value;
          setCondition(next);
          pushFilters({
            search,
            categoryId,
            condition: next,
            location,
            minPrice,
            maxPrice,
            sort,
          });
        }}
        className={inputCls}
      >
        <option value="">Any Condition</option>
        {LISTING_CONDITIONS.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <input
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Location (e.g. Dhaka)"
        className={inputCls}
      />

      <input
        value={minPrice}
        onChange={(e) => setMinPrice(e.target.value)}
        type="number"
        min="0"
        placeholder="Min $"
        className={inputCls}
      />

      <input
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
        type="number"
        min="0"
        placeholder="Max $"
        className={inputCls}
      />
    </div>
  );
}
