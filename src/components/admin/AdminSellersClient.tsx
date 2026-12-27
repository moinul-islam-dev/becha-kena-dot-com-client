"use client";

import { CircleCheck, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { EmptyState, StatusBadge } from "@/components/DashboardShell";
import { Avatar } from "@/components/shared/header/Avatar";
import { type AdminUser, apiFetch, type SellerApplication } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";

export default function AdminSellersClient() {
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [sellers, setSellers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [apps, us] = await Promise.all([
        apiFetch<{ applications: SellerApplication[] }>(
          "/api/seller-applications?status=pending",
        ),
        apiFetch<{ items: AdminUser[] }>(
          "/api/admin/users?role=seller&limit=50",
        ),
      ]);
      setApplications(apps.applications);
      setSellers(us.items);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load sellers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const decide = async (id: string, status: string) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/seller-applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Application ${status}`);
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusyId(null);
    }
  };

  const toggleBan = async (u: AdminUser) => {
    const next = !(u.isBanned || u.isBlocked);
    try {
      await apiFetch(`/api/admin/users/${u.id}/ban`, {
        method: "PATCH",
        body: JSON.stringify({ isBanned: next }),
      });
      toast.success(next ? "Seller banned" : "Seller unbanned");
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };

  if (loading) return <p className="text-muted-foreground">Loading sellers…</p>;

  return (
    <div className="space-y-10">
      <section>
        <h2 className="font-heading text-xl font-bold">Pending applications</h2>
        {applications.length ? (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {applications.map((a) => (
              <div
                key={a._id}
                className="rounded-[1.75rem] border border-border/60 bg-card p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold">{a.businessName}</h3>
                    <p className="text-xs text-muted-foreground">
                      {a.user?.name || "Applicant"} · {a.user?.email || ""} ·{" "}
                      {formatAdminDate(a.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                {a.businessDescription && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {a.businessDescription}
                  </p>
                )}
                <p className="mt-2 text-sm">
                  <span className="font-bold">NID/document: </span>
                  {(() => {
                    let safeHref: string | null = null;
                    try {
                      const u = new URL(a.nidOrDocument);
                      if (["http:", "https:"].includes(u.protocol))
                        safeHref = a.nidOrDocument;
                    } catch {
                      safeHref = null;
                    }
                    return safeHref ? (
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noreferrer"
                        className="break-all text-primary underline"
                      >
                        {a.nidOrDocument}
                      </a>
                    ) : (
                      <span className="break-all">{a.nidOrDocument}</span>
                    );
                  })()}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === a._id}
                    onClick={() => decide(a._id, "approved")}
                    className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"
                  >
                    <CircleCheck className="h-[15px] w-[15px]" /> Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === a._id}
                    onClick={() => decide(a._id, "rejected")}
                    className="flex items-center gap-1 rounded-full bg-destructive/10 px-4 py-2 text-sm font-bold text-destructive disabled:opacity-50"
                  >
                    <X className="h-[15px] w-[15px]" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState text="No pending seller applications." />
          </div>
        )}
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold">Seller accounts</h2>
        {sellers.length ? (
          <div className="mt-4 overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase text-muted-foreground">
                  <th className="pb-2 pr-3">Seller</th>
                  <th className="pb-2 pr-3">Business</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {sellers.map((u) => {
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
                            </span>
                          </span>
                        </span>
                      </td>
                      <td className="py-3 pr-3">{u.businessName || "—"}</td>
                      <td className="py-3 pr-3 capitalize">
                        {u.sellerStatus || "—"}
                        {banned ? " · Banned" : ""}
                      </td>
                      <td className="py-3">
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
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState text="No seller accounts yet." />
          </div>
        )}
      </section>
    </div>
  );
}
