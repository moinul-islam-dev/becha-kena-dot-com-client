import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Payment Cancelled — BechaKena.com",
};

interface PaymentCancelPageProps {
  searchParams: Promise<{ order_id?: string | string[] }>;
}

export default async function PaymentCancelPage({
  searchParams,
}: PaymentCancelPageProps) {
  const params = await searchParams;
  const orderId = typeof params.order_id === "string" ? params.order_id : null;

  return (
    <section className="mx-auto flex w-full max-w-5xl justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-md rounded-[2rem] border border-border/60 bg-card p-8 text-center shadow-sm">
        <h1 className="font-heading text-2xl font-extrabold">
          Payment cancelled
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          No charge was made and your account is still signed in. Your order
          stays unpaid in My Orders — you can retry the payment or cancel the
          order there.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {orderId && (
            <Link
              href={`/dashboard/user/orders/${orderId}`}
              className="rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground"
            >
              Retry payment from order
            </Link>
          )}
          <Link
            href="/dashboard/user/orders"
            className="rounded-full bg-secondary px-7 py-3 font-bold text-foreground"
          >
            My Orders
          </Link>
        </div>
      </div>
    </section>
  );
}
