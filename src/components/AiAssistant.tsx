"use client";

import { MessageCircle, Send, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch, FALLBACK_IMAGE } from "@/lib/api";

interface ChatListing {
  _id: string;
  title: string;
  price: number;
  image?: string;
  condition?: string;
  location?: string;
  url: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  listings?: ChatListing[];
}

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! I'm the BechaKena Assistant. Tell me what you're looking for — for example, \"a used iPhone under $300 in Dhaka\" — and I'll search real listings for you. Prices are in USD.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the latest message in view as the conversation grows. Deps are
  // scroll triggers only; the body reads no reactive values.
  // biome-ignore lint/correctness/useExhaustiveDependencies: deps intentionally list render triggers, not values read in the body
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading, open]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const nextHistory = [...messages, { role: "user" as const, text }].slice(
      -10,
    );
    setMessages((prev) => [...prev, { role: "user", text }]);
    setLoading(true);
    try {
      const r = await apiFetch<{ reply: string; listings: ChatListing[] }>(
        "/api/assistant/chat",
        {
          method: "POST",
          body: JSON.stringify({
            message: text,
            history: nextHistory.slice(0, -1),
          }),
        },
        false,
      );
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: r.reply, listings: r.listings },
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Assistant unavailable");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry — the assistant is unavailable right now. You can browse all listings instead.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open BechaKena Assistant"
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:opacity-90"
      >
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-50 flex h-[480px] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-border/60 bg-card shadow-xl">
          <div className="border-b border-border/60 px-5 py-4">
            <h3 className="font-heading text-lg font-extrabold">
              BechaKena Assistant
            </h3>
            <p className="text-xs text-muted-foreground">
              Recommendations come from real, approved listings.
            </p>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user" ? "flex justify-end" : "flex justify-start"
                }
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                    m.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-foreground"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.listings && m.listings.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {m.listings.map((l) => (
                        <Link
                          key={l._id}
                          href={l.url}
                          className="flex items-center gap-2 rounded-xl bg-card p-2 text-foreground transition hover:shadow"
                          onClick={() => setOpen(false)}
                        >
                          {l.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={l.image}
                              alt={l.title}
                              className="h-10 w-10 rounded-lg object-cover"
                              onError={(e) => {
                                const t = e.currentTarget;
                                if (!t.dataset.fallback) {
                                  t.dataset.fallback = "1";
                                  t.src = FALLBACK_IMAGE;
                                }
                              }}
                            />
                          ) : (
                            <span className="grid h-10 w-10 place-items-center rounded-lg bg-muted text-xs">
                              ?
                            </span>
                          )}
                          <span className="min-w-0">
                            <span className="block truncate font-bold">
                              {l.title}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              ৳{Number(l.price).toLocaleString("en-IN")}
                              {l.condition ? ` · ${l.condition}` : ""}
                              {l.location ? ` · ${l.location}` : ""}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <p className="text-sm text-muted-foreground">
                Assistant is thinking…
              </p>
            )}
          </div>

          <form
            onSubmit={send}
            className="flex gap-2 border-t border-border/60 p-3"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              rows={1}
              placeholder="I need a used phone under $300…"
              aria-label="Message the BechaKena Assistant"
              className="max-h-24 flex-1 resize-none rounded-3xl border border-border/60 bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
