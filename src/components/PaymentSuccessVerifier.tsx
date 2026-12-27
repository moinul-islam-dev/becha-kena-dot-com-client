"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

// Verifies the Stripe Checkout Session with the Express server after the
// browser returns from Stripe. Verification failures NEVER clear the
// Better Auth session — refs below only affect this component's retry loop.
export default function PaymentSuccessVerifier({
  sessionId,
}: {
  sessionId: string | null;
}) {
  const [state, setState] = useState<"verifying" | "done" | "failed">(
    "verifying",
  );
  const [msg, setMsg] = useState("");
  const [attempts, setAttempts] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const verify = useCallback(async () => {
    if (!sessionId) {
      setState("failed");
      setMsg("Missing Stripe session ID.");
      return;
    }
    setState("verifying");
    try {
      const r = await apiFetch<{
        verified: boolean;
        paymentStatus?: string;
        orderId?: string;
      }>("/api/payments/verify", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      });
      if (r.verified) {
        setState("done");
        toast.success("Payment confirmed!");
      } else {
        setState("failed");
        setMsg("Payment could not be verified yet.");
      }
    } catch (e) {
      // A not-yet-paid session (e.g. Stripe still settling) gets a bounded
      // retry loop; genuine failures land on the manual retry state.
      setAttempts((n) => {
        if (n < 2) {
          timerRef.current = setTimeout(() => verify(), 2500);
        }
        return n + 1;
      });
      setState("failed");
      setMsg(e instanceof Error ? e.message : "Verification failed");
    }
  }, [sessionId]);

  useEffect(() => {
    void verify();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [verify]);

  const manualRetry = () => {
    setAttempts(0);
    void verify();
  };

  return (
    <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-md rounded-[2rem] border border-border/60 bg-card p-8 text-center shadow-sm">
        {state === "verifying" && (
          <>
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-secondary border-t-primary" />
            <h1 className="mt-5 font-heading text-2xl font-extrabold">
              Verifying your payment…
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Confirming with Stripe on our server. Don&apos;t close this page.
            </p>
          </>
        )}
        {state === "done" && (
          <>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent font-heading text-2xl font-extrabold text-accent-foreground">
              ✓
            </span>
            <h1 className="mt-5 font-heading text-2xl font-extrabold">
              Payment confirmed!
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Your order is confirmed and visible to the seller. Track it any
              time from My Orders.
            </p>
            <Link
              href="/dashboard/user/orders"
              className="mt-6 inline-block rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground"
            >
              View My Orders
            </Link>
          </>
        )}
        {state === "failed" && (
          <>
            <h1 className="font-heading text-2xl font-extrabold">
              Verification didn&apos;t complete
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {msg} Your order is only marked paid after successful server
              verification — you are still signed in and can safely retry.
              {attempts > 0 ? ` (attempt ${attempts})` : ""}
            </p>
            <button
              type="button"
              onClick={manualRetry}
              className="mt-6 rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground"
            >
              Retry verification
            </button>
            <p className="mt-3">
              <Link
                href="/dashboard/user/orders"
                className="text-sm font-bold text-primary"
              >
                Back to My Orders
              </Link>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
