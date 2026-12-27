"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

const inputCls =
  "w-full rounded-full border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify({ name, email, subject, message }),
      });
      toast.success("Message sent — we'll get back to you soon.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not send message",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
        Contact
      </span>
      <h1 className="mt-3 font-heading text-4xl font-extrabold">
        Get in touch
      </h1>
      <p className="mt-2 text-muted-foreground">
        Questions about buying, selling, payments or your account? Send us a
        message.
      </p>

      <form
        onSubmit={submit}
        className="mt-8 space-y-4 rounded-[1.75rem] border border-border/60 bg-card p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-bold">
            Your name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`${inputCls} mt-1.5`}
              placeholder="Full name"
            />
          </label>
          <label className="text-sm font-bold">
            Email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${inputCls} mt-1.5`}
              placeholder="you@example.com"
            />
          </label>
        </div>
        <label className="block text-sm font-bold">
          Subject
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={`${inputCls} mt-1.5`}
            placeholder="How can we help?"
          />
        </label>
        <label className="block text-sm font-bold">
          Message
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1.5 w-full rounded-3xl border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            placeholder="Write your message…"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "Sending…" : "Send message"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Prefer email? Reach us at{" "}
        <span className="font-bold text-foreground">hello@bechakena.com</span>{" "}
        or call +880 1700-000000 (Sat–Thu, 9am–9pm).
      </p>
    </section>
  );
}
