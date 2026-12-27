import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Privacy",
  description: "Terms of use and privacy information for BechaKena.com.",
};

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "Marketplace terms",
    body: [
      "BechaKena.com is a community marketplace for pre-owned goods. Sellers list items, buyers purchase them through Stripe Checkout, and orders move through confirmed, shipped, and delivered states before a buyer can leave a review.",
      "Listings are moderated: new listings stay pending until an administrator approves them. Sellers must be approved before they can list anything for sale.",
    ],
  },
  {
    title: "Accounts and roles",
    body: [
      "Every account is a buyer, seller, or admin. Seller accounts start pending and unlock listing creation only after admin approval. Accounts keep their own dashboards and can only access their own orders, listings, and messages.",
      "You are responsible for keeping your sign-in credentials safe. Sessions are verified on every request by both the web app and the API.",
    ],
  },
  {
    title: "Payments and refunds",
    body: [
      "Payments are processed by Stripe. The amount charged always comes from the listing price stored on our server, and orders are marked paid only after server-side verification of the Stripe session.",
      "Admins can refund paid orders from the admin dashboard, which marks both the order and payment as refunded.",
    ],
  },
  {
    title: "Privacy",
    body: [
      "We store the account details needed to run the marketplace: name, email, profile image, phone, address, wishlist, and order history. Passwords are hashed by Better Auth and never stored in plain text.",
      "API keys for Stripe, image hosting, and the AI assistant live only on the server and are never exposed to the browser. Listing, order, and review data you submit is visible to the counterparties of your transactions and to platform admins.",
    ],
  },
  {
    title: "Acceptable use",
    body: [
      "Do not list prohibited, stolen, or misrepresented items. Reviews may only be left on delivered orders, once per order. Abusive listings, reviews, and accounts may be removed or banned by administrators.",
    ],
  },
];

export default function TermsPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
        Terms &amp; Privacy
      </span>
      <h1 className="mt-3 font-heading text-4xl font-extrabold">
        Terms of use &amp; privacy
      </h1>
      <p className="mt-2 text-muted-foreground">
        The rules that keep BechaKena.com a trusted place to buy and sell in
        your community. Questions?{" "}
        <Link
          href="/contact"
          className="font-bold text-primary hover:underline"
        >
          Contact us
        </Link>
        .
      </p>
      <div className="mt-8 space-y-6">
        {SECTIONS.map((s) => (
          <div
            key={s.title}
            className="rounded-[1.75rem] border border-border/60 bg-card p-6"
          >
            <h2 className="font-heading text-xl font-bold">{s.title}</h2>
            {s.body.map((p) => (
              <p
                key={p.slice(0, 32)}
                className="mt-2 text-sm leading-relaxed text-muted-foreground"
              >
                {p}
              </p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
