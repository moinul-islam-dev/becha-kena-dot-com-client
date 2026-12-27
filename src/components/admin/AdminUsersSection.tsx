"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { EmptyState } from "@/components/DashboardShell";
import { Avatar } from "@/components/shared/header/Avatar";
import { type AdminUser, apiFetch } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";

const inputCls =
  "w-full rounded-full border border-border/60 bg-card px-4 py-3 text-sm outline-none focus:border-primary";
const btnGhost =
  "rounded-full bg-secondary px-4 py-2 text-sm font-bold transition hover:opacity-80 disabled:opacity-50";

export default function AdminUsersSection({
  roleFilter,
}: {
  roleFilter?: string;
}) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const qs = new URLSearchParams({ page: String(page), limit: "12" });
    if (roleFilter) qs.set("role", roleFilter);
    if (search) qs.set("search", search);
    try {
      const d = await apiFetch<{ items: AdminUser[]; pages: number }>(
        `/api/admin/users?${qs}`,
      );
      setUsers(d.items);
      setPages(d.pages);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, page, roleFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const promoteToSeller = async (u: AdminUser) => {
    try {
      await apiFetch(`/api/admin/users/${u.id}/promote`, { method: "PATCH" });
      toast.success(`${u.name || u.email} is now an approved seller`);
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to promote user");
    }
  };

  const toggleBan = async (u: AdminUser) => {
    const next = !(u.isBanned || u.isBlocked);
    try {
      await apiFetch(`/api/admin/users/${u.id}/ban`, {
        method: "PATCH",
        body: JSON.stringify({ isBanned: next }),
      });
      toast.success(next ? "User banned" : "User unbanned");
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };

  return (
    <div>
      <input
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        placeholder="Search name or email…"
        className={inputCls}
      />
      {loading ? (
        <p className="mt-4 text-muted-foreground">Loading users…</p>
      ) : users.length ? (
        <div className="mt-4 overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase text-muted-foreground">
                <th className="pb-2 pr-3">User</th>
                <th className="pb-2 pr-3">Role</th>
                <th className="pb-2 pr-3">Seller status</th>
                <th className="pb-2 pr-3">Registered</th>
                <th className="pb-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const banned = Boolean(u.isBanned || u.isBlocked);
                return (
                  <tr key={u.id} className="border-t border-border/50">
                    <td className="py-3 pr-3">
                      <span className="flex items-center gap-3">
                        <Avatar
                          src={u.image}
                          name={u.name}
                          email={u.email}
                          size="h-9 w-9"
                        />
                        <span>
                          <span className="block font-bold">
                            {u.name || "—"}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {u.email}
                            {banned ? " · Banned" : ""}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="py-3 pr-3 capitalize font-semibold">
                      {u.role === "vendor" ? "seller" : u.role}
                    </td>
                    <td className="py-3 pr-3 capitalize">
                      {u.sellerStatus || "—"}
                    </td>
                    <td className="py-3">{formatAdminDate(u.createdAt)}</td>
                    <td className="py-3">
                      <span className="flex gap-1.5">
                        {u.role === "user" && !banned && (
                          <button
                            type="button"
                            onClick={() => promoteToSeller(u)}
                            className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold transition hover:opacity-80"
                          >
                            Promote to seller
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleBan(u)}
                          className={
                            banned
                              ? "rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                              : "rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive"
                          }
                        >
                          {banned ? "Unban" : "Ban"}
                        </button>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState text="No users match these filters." />
        </div>
      )}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className={btnGhost}
          >
            Previous
          </button>
          <span className="font-mono text-sm">
            {page}/{pages}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
            className={btnGhost}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
