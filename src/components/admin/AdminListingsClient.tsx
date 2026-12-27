"use client";

import { Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { EmptyState, StatusBadge } from "@/components/DashboardShell";
import { apiFetch, type Listing, money } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";

const inputCls =
  "w-full rounded-full border border-border/60 bg-card px-4 py-3 text-sm outline-none focus:border-primary";
const STATUSES = ["all", "pending", "approved", "active", "rejected", "sold"];

export default function AdminListingsClient() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const qs = new URLSearchParams();
    if (status !== "all") qs.set("status", status);
    if (search) qs.set("search", search);
    try {
      const d = await apiFetch<{ items: Listing[] }>(
        `/api/admin/listings${qs.toString() ? `?${qs}` : ""}`,
      );
      setListings(d.items);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load listings");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const patch = async (
    id: string,
    body: Record<string, unknown>,
    ok: string,
  ) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/admin/listings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      toast.success(ok);
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/admin/listings/${id}`, { method: "DELETE" });
      toast.success("Listing deleted");
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title or description…"
          className={inputCls}
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-full border border-border/60 bg-card px-4 py-3 text-sm outline-none sm:w-52"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === "all" ? "Status: All" : s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="mt-4 text-muted-foreground">Loading listings…</p>
      ) : listings.length ? (
        <div className="mt-4 overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase text-muted-foreground">
                <th className="pb-2 pr-3">Listing</th>
                <th className="pb-2 pr-3">Seller</th>
                <th className="pb-2 pr-3">Price</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l._id} className="border-t border-border/50">
                  <td className="py-3 pr-3 font-bold">
                    {l.title}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {l.categoryName} · {formatAdminDate(l.createdAt)} ·{" "}
                      {l.views ?? 0} views
                    </span>
                  </td>
                  <td className="py-3 pr-3">{l.sellerName || l.sellerId}</td>
                  <td className="py-3 pr-3 font-mono font-bold">
                    {money(l.price)}
                  </td>
                  <td className="py-3 pr-3">
                    <span className="flex items-center gap-1.5">
                      <StatusBadge status={l.status} />
                      {l.isFeatured && (
                        <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
                          Featured
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className="flex flex-wrap gap-1.5">
                      {l.status === "pending" && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === l._id}
                            onClick={() =>
                              patch(
                                l._id,
                                { status: "approved" },
                                "Listing approved",
                              )
                            }
                            className="rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busyId === l._id}
                            onClick={() =>
                              patch(
                                l._id,
                                { status: "rejected" },
                                "Listing rejected",
                              )
                            }
                            className="rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={busyId === l._id}
                        onClick={() =>
                          patch(
                            l._id,
                            { isFeatured: !l.isFeatured },
                            l.isFeatured ? "Unfeatured" : "Featured",
                          )
                        }
                        className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-xs font-bold disabled:opacity-50"
                      >
                        <Star className="h-3.5 w-3.5" />
                        {l.isFeatured ? "Unfeature" : "Feature"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === l._id}
                        onClick={() => remove(l._id)}
                        className="flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState text="No listings match these filters." />
        </div>
      )}
    </div>
  );
}
