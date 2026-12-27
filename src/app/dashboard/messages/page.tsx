"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Avatar } from "@/components/shared/header/Avatar";
import { apiFetch, dashboardPathForRole } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatAdminDate } from "@/lib/format-date";

interface Conversation {
  _id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  buyerId: string;
  sellerId: string;
  lastMessage?: string;
  lastMessageAt?: string | null;
  updatedAt?: string;
  other: { id: string; name: string; image?: string };
}

interface ChatMessage {
  _id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt?: string;
}

function MessagesInner() {
  const { data } = useSession();
  const user = data?.user as { id?: string; role?: string } | undefined;
  const meId = user?.id ? String(user.id) : null;
  const searchParams = useSearchParams();
  const router = useRouter();
  const startListingId = searchParams.get("listingId");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const startedRef = useRef<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const loadConversations = useCallback(async () => {
    try {
      const d = await apiFetch<{ items: Conversation[] }>(
        "/api/messages/conversations",
      );
      setConversations(d.items);
      return d.items;
    } catch {
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadThread = useCallback(async (id: string) => {
    try {
      const d = await apiFetch<{ messages: ChatMessage[] }>(
        `/api/messages/conversation/${id}`,
      );
      setMessages(d.messages);
    } catch {
      // Keep the last rendered thread on transient poll failures.
    }
  }, []);

  // Start a conversation when arriving from a listing's "Message seller".
  useEffect(() => {
    if (!startListingId || !meId || startedRef.current === startListingId)
      return;
    startedRef.current = startListingId;
    (async () => {
      try {
        const d = await apiFetch<{ conversation: Conversation }>(
          "/api/messages/start",
          {
            method: "POST",
            body: JSON.stringify({ listingId: startListingId }),
          },
        );
        setActiveId(d.conversation._id);
        await loadConversations();
        await loadThread(d.conversation._id);
        router.replace("/dashboard/messages");
      } catch (e) {
        toast.error(
          e instanceof Error ? e.message : "Could not open conversation",
        );
        startedRef.current = null;
      }
    })();
  }, [startListingId, meId, loadConversations, loadThread, router]);

  useEffect(() => {
    void loadConversations();
    const t = setInterval(() => void loadConversations(), 6000);
    return () => clearInterval(t);
  }, [loadConversations]);

  useEffect(() => {
    if (!activeId) return;
    void loadThread(activeId);
    const t = setInterval(() => void loadThread(activeId), 4000);
    return () => clearInterval(t);
  }, [activeId, loadThread]);

  useEffect(() => {
    if (messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body || !activeId) return;
    setSending(true);
    try {
      await apiFetch(`/api/messages/conversation/${activeId}`, {
        method: "POST",
        body: JSON.stringify({ body }),
      });
      setDraft("");
      await loadThread(activeId);
      await loadConversations();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Message failed");
    } finally {
      setSending(false);
    }
  };

  const active = conversations.find((c) => c._id === activeId) ?? null;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-extrabold">Messages</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Chat with buyers and sellers about a listing.
          </p>
        </div>
        <Link
          href={dashboardPathForRole(user?.role)}
          className="rounded-full bg-secondary px-5 py-2.5 text-sm font-bold transition hover:opacity-80"
        >
          Back to dashboard
        </Link>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-[320px_1fr]">
        <div className="rounded-[1.75rem] border border-border/60 bg-card p-3">
          {loading ? (
            <p className="p-3 text-sm text-muted-foreground">
              Loading conversations…
            </p>
          ) : conversations.length ? (
            <ul className="space-y-1">
              {conversations.map((c) => (
                <li key={c._id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(c._id)}
                    className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                      c._id === activeId
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-secondary"
                    }`}
                  >
                    <Avatar
                      src={c.other.image}
                      name={c.other.name}
                      size="h-10 w-10"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">
                        {c.other.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {c.listingTitle}
                      </span>
                      {c.lastMessage && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {c.lastMessage}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-3 text-sm text-muted-foreground">
              No conversations yet. Open a listing and tap “Message seller” to
              start one.
            </p>
          )}
        </div>

        <div className="flex min-h-[420px] flex-col rounded-[1.75rem] border border-border/60 bg-card p-4">
          {active ? (
            <>
              <div className="border-b border-border/60 pb-3">
                <p className="flex items-center gap-2 font-bold">
                  <Avatar
                    src={active.other.image}
                    name={active.other.name}
                    size="h-8 w-8"
                  />
                  {active.other.name}
                </p>
                <Link
                  href={`/listings/${active.listingId}`}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  {active.listingTitle || "View listing"}
                </Link>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto py-4">
                {messages.length ? (
                  messages.map((m) => {
                    const mine = meId && String(m.senderId) === meId;
                    return (
                      <div
                        key={m._id}
                        className={`flex ${mine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                            mine
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary"
                          }`}
                        >
                          <p>{m.body}</p>
                          <p
                            className={`mt-1 text-[10px] ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}
                          >
                            {formatAdminDate(m.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-sm text-muted-foreground">
                    Say hello — ask about condition, pickup, or delivery.
                  </p>
                )}
                <div ref={bottomRef} />
              </div>
              <form
                onSubmit={send}
                className="flex gap-2 border-t border-border/60 pt-3"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message…"
                  maxLength={2000}
                  className="h-11 flex-1 rounded-full border border-border/60 bg-background px-4 text-sm outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  className="rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                >
                  {sending ? "Sending…" : "Send"}
                </button>
              </form>
            </>
          ) : (
            <div className="grid flex-1 place-items-center text-center">
              <p className="max-w-xs text-sm text-muted-foreground">
                Pick a conversation on the left, or start one from a
                listing&apos;s “Message seller” button.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <p className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground sm:px-6">
          Loading messages…
        </p>
      }
    >
      <MessagesInner />
    </Suspense>
  );
}
