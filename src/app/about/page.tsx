import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us — BechaKena.com",
  description:
    "BechaKena.com is a community buy & sell marketplace built on verified sellers, moderated listings and secure payments.",
};

export default function AboutPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
        About Us
      </span>
      <h1 className="mt-3 font-heading text-4xl font-extrabold">
        Buy &amp; Sell Within Your Community
      </h1>
      <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground">
        <p>
          BechaKena.com is a community marketplace where neighbors buy and sell
          quality second-hand items — electronics, furniture, vehicles, books,
          fashion, home appliances and more — without the middleman markup of
          traditional retail.
        </p>
        <p>
          Every seller on BechaKena.com completes an identity-checked
          application (business details plus an NID/document) before selling,
          and every listing is reviewed by our team before it goes public.
          Payments run through Stripe Checkout with server-side verification, so
          a payment is only ever marked successful when Stripe confirms it.
        </p>
        <p>
          After delivery, buyers leave reviews that help the whole community
          trade with confidence. Our BechaKena Assistant can help you find
          matching items by budget, condition and location — always from real,
          approved listings.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/listings"
          className="rounded-[1.75rem] border border-border/60 bg-card p-6 transition hover:shadow-md"
        >
          <h2 className="font-heading text-xl font-bold">Browse listings</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            See what your community is selling right now.
          </p>
        </Link>
        <Link
          href="/become-a-seller"
          className="rounded-[1.75rem] border border-border/60 bg-card p-6 transition hover:shadow-md"
        >
          <h2 className="font-heading text-xl font-bold">Become a seller</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Turn your unused items into cash with a verified seller account.
          </p>
        </Link>
      </div>

      <div className="mt-10 rounded-[1.75rem] border border-border/60 bg-card p-6 text-sm leading-relaxed">
        <h2 className="font-heading text-lg font-bold">
          Terms &amp; Privacy (summary)
        </h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>
            Sellers are responsible for the accuracy of their listings and for
            shipping paid orders.
          </li>
          <li>
            Payments are processed by Stripe; BechaKena.com never stores card
            details.
          </li>
          <li>
            Listings that violate policy are removed, and abusive accounts may
            be banned.
          </li>
          <li>
            Your account data is used only to operate the marketplace and is
            never sold.
          </li>
        </ul>
      </div>
    </section>
  );
}
