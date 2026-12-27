"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { type AppNotification, apiFetch } from "@/lib/api";
import { formatAdminDate } from "@/lib/format-date";

export default function NotificationsList() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const d = await apiFetch<{ items: AppNotification[]; unread?: number }>(
        "/api/notifications",
      );
      setItems(d.items);
      setUnread(d.unread ?? d.items.filter((n) => !n.isRead).length);
    } catch {
      setItems([]);
      setUnread(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const markRead = async (id: string) => {
    const wasUnread = items.find((n) => n._id === id && !n.isRead);
    setItems((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
    );
    if (wasUnread) setUnread((c) => Math.max(0, c - 1));
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
    } catch {
      void load();
    }
  };

  if (loading)
    return <p className="text-muted-foreground">Loading notifications…</p>;
  if (!items.length)
    return (
      <p className="rounded-2xl border border-border/60 bg-card p-5 text-sm text-muted-foreground">
        No notifications yet.
      </p>
    );

  return (
    <>
      {unread > 0 && (
        <p className="mb-3 text-sm font-bold text-primary">
          {unread} unread notification{unread === 1 ? "" : "s"}
        </p>
      )}
      <ul className="divide-y divide-border/50 rounded-2xl border border-border/60 bg-card">
        {items.slice(0, 8).map((n) => (
          <li key={n._id}>
            <button
              type="button"
              onClick={() => markRead(n._id)}
              className="block w-full px-5 py-3.5 text-left transition hover:bg-secondary/60"
            >
              <span className="flex items-center gap-2">
                <span className="font-bold">{n.title}</span>
                {!n.isRead && (
                  <>
                    <span
                      className="h-2 w-2 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    <span className="sr-only">Unread</span>
                  </>
                )}
              </span>
              {n.message && (
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {n.message}
                </span>
              )}
              <span className="mt-1 block text-xs text-muted-foreground">
                {formatAdminDate(n.createdAt)}
              </span>
              {n.link && (
                <Link
                  href={n.link}
                  className="mt-1 inline-block text-xs font-bold text-primary"
                  onClick={() => markRead(n._id)}
                >
                  View
                </Link>
              )}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
