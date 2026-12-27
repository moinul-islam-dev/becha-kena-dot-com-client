import {
  BadgeCheck,
  Bot,
  CircleCheck,
  CreditCard,
  MessageCircle,
  ShieldCheck,
  Star,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import Hero from "@/components/Hero";
import ListingCard from "@/components/ListingCard";
import Reveal from "@/components/Reveal";
import { Avatar } from "@/components/shared/header/Avatar";
import {
  API_BASE_URL,
  type Category,
  type Listing,
  type Paginated,
} from "@/lib/api";

async function getListings(qs: string): Promise<Listing[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/listings?${qs}`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const body = (await res
      .json()
      .catch(() => null)) as Paginated<Listing> | null;
    return body?.items ?? [];
  } catch {
    return [];
  }
}

interface Testimonial {
  _id: string;
  rating: number;
  comment: string;
  reviewerName?: string;
  reviewerImage?: string;
  listingTitle?: string;
}

// Dynamic testimonials: latest real 4–5★ delivered-order reviews.
async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/reviews/testimonials`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const body = await res.json().catch(() => null);
    return (body?.items ?? []) as Testimonial[];
  } catch {
    return [];
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/categories`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const body = await res.json().catch(() => null);
    return body?.items ?? body?.categories ?? [];
  } catch {
    return [];
  }
}

const STEPS = [
  {
    icon: UserPlus,
    title: "Create an account",
    desc: "Sign up as a buyer instantly, or register to sell and complete your seller application.",
  },
  {
    icon: MessageCircle,
    title: "Browse or list a product",
    desc: "Search thousands of community listings, or list your item for free in minutes.",
  },
  {
    icon: CreditCard,
    title: "Complete a secure transaction",
    desc: "Pay with Stripe Checkout. Your payment is verified on our server before the seller ships.",
  },
  {
    icon: CircleCheck,
    title: "Receive it & leave a review",
    desc: "Mark your order delivered, rate the seller, and help keep the community trusted.",
  },
];

const PERKS = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    desc: "Every seller is identity-checked with an NID/document and approved by our team.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated Listings",
    desc: "Listings are reviewed before they go public, so what you see is what you get.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    desc: "Stripe Checkout with server-side verification — payments are never marked paid on trust.",
  },
  {
    icon: MessageCircle,
    title: "Community Reviews",
    desc: "Real reviews from delivered orders help everyone trade with confidence.",
  },
  {
    icon: Bot,
    title: "AI Shopping Assistant",
    desc: "Ask the BechaKena Assistant to find matching items from real community listings.",
  },
];

export default async function Home() {
  const [featured, popular, categories, testimonials] = await Promise.all([
    getListings("featured=true&limit=8"),
    getListings("sort=popular&limit=4"),
    getCategories(),
    getTestimonials(),
  ]);

  return (
    <>
      <Hero />

      <Reveal>
        <section className="mx-auto w-full max-w-5xl px-4 pb-14 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                Featured
              </span>
              <h2 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
                Fresh from the community
              </h2>
            </div>
            <Link
              href="/listings"
              className="shrink-0 rounded-full bg-secondary px-5 py-2.5 text-sm font-bold hover:opacity-80"
            >
              View all
            </Link>
          </div>
          {featured.length ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.slice(0, 4).map((l) => (
                <ListingCard key={l._id} listing={l} />
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-3xl border border-border/60 bg-card p-6 text-center text-muted-foreground">
              No featured listings yet — check back soon as sellers post new
              items.
            </p>
          )}
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto w-full max-w-5xl px-4 pb-14 sm:px-6">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
            Categories
          </span>
          <h2 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Popular categories
          </h2>
          {categories.length ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 6).map((c) => (
                <Link
                  key={c._id}
                  href={`/categories/${c._id}`}
                  className="group rounded-[1.75rem] border border-border/60 bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <h3 className="font-heading text-xl font-bold">{c.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {c.description || "Browse listings in this category"}
                  </p>
                  <span className="mt-3 inline-block text-sm font-bold text-primary">
                    Explore →
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-3xl border border-border/60 bg-card p-6 text-center text-muted-foreground">
              Categories are being set up — browse all listings meanwhile.
            </p>
          )}
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto w-full max-w-5xl px-4 pb-14 sm:px-6">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
            How it works
          </span>
          <h2 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Trading in four simple steps
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div
                key={s.title}
                className="rounded-[1.75rem] border border-border/60 bg-card p-6"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-accent-foreground">
                  <s.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-heading text-lg font-bold">
                  {i + 1}. {s.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto w-full max-w-5xl px-4 pb-14 sm:px-6">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
            Why BechaKena
          </span>
          <h2 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Why choose BechaKena.com?
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PERKS.map((p) => (
              <div
                key={p.title}
                className="rounded-[1.75rem] border border-border/60 bg-card p-6"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-accent-foreground">
                  <p.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-heading text-lg font-bold">
                  {p.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
              </div>
            ))}
            <div className="grid place-items-center rounded-[1.75rem] bg-primary p-8 text-center text-primary-foreground">
              <div>
                <h3 className="font-heading text-2xl font-extrabold">
                  Got something to sell?
                </h3>
                <p className="mt-2 text-sm opacity-85">
                  Apply to become a seller and reach buyers in your community.
                </p>
                <Link
                  href="/become-a-seller"
                  className="mt-4 inline-block rounded-full bg-primary-foreground px-6 py-2.5 font-bold text-primary transition hover:opacity-90"
                >
                  Become a Seller
                </Link>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {testimonials.length > 0 && (
        <Reveal>
          <section className="mx-auto w-full max-w-5xl px-4 pb-14 sm:px-6">
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
              Testimonials
            </span>
            <h2 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
              Loved by the community
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <figure
                  key={t._id}
                  className="rounded-[1.75rem] border border-border/60 bg-card p-6"
                >
                  <div
                    role="img"
                    className="flex gap-0.5 text-primary"
                    aria-label={`${t.rating} out of 5 stars`}
                  >
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-3 text-sm leading-relaxed">
                    “{t.comment}”
                  </blockquote>
                  <figcaption className="mt-4 flex items-center gap-3">
                    <Avatar
                      src={t.reviewerImage}
                      name={t.reviewerName}
                      size="h-9 w-9"
                    />
                    <span>
                      <span className="block text-sm font-bold">
                        {t.reviewerName || "Community buyer"}
                      </span>
                      {t.listingTitle && (
                        <span className="block text-xs text-muted-foreground">
                          on {t.listingTitle}
                        </span>
                      )}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      <Reveal>
        <section className="mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
            Popular
          </span>
          <h2 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Most viewed right now
          </h2>
          {popular.length ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {popular.map((l) => (
                <ListingCard key={l._id} listing={l} />
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-3xl border border-border/60 bg-card p-6 text-center text-muted-foreground">
              Popular listings will appear here once items start getting views.
            </p>
          )}
        </section>
      </Reveal>
    </>
  );
}
