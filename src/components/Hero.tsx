"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDES = [
  {
    badge: "Community Marketplace",
    title: "Buy & Sell Within Your Community",
    img: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=80&auto=format&fit=crop",
  },
  {
    badge: "Verified Sellers",
    title: "Pre-loved finds, checked by people near you",
    img: "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1600&q=80&auto=format&fit=crop",
  },
  {
    badge: "Secure Payments",
    title: "Pay safely with Stripe Checkout",
    img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1600&q=80&auto=format&fit=crop",
  },
];

export default function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);
  const s = SLIDES[i];
  return (
    <section className="mx-auto w-full max-w-5xl px-4 pt-3 pb-12 sm:px-6 md:pt-4 md:pb-16">
      <div className="relative h-[460px] overflow-hidden rounded-[2rem] border border-border/60 shadow-lg sm:h-[540px] md:rounded-[2.25rem] lg:h-[600px]">
        {SLIDES.map((sl, idx) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={sl.img}
            src={sl.img}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${idx === i ? "scale-105 opacity-100" : "opacity-0"}`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/35 to-transparent" />
        <div className="absolute bottom-0 left-0 max-w-xl p-6 text-white sm:p-10">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent-foreground">
            {s.badge}
          </span>
          <h1 className="mt-4 font-heading text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
            {s.title}
          </h1>
          <p className="mt-3 max-w-md text-sm text-white/85 sm:text-base">
            Discover quality second-hand items from verified sellers in your
            community — or list what you no longer need and turn it into cash.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/become-a-seller"
              className="inline-block rounded-full bg-accent px-7 py-3.5 font-bold text-accent-foreground shadow transition hover:brightness-105"
            >
              Start Selling
            </Link>
            <Link
              href="/listings"
              className="inline-block rounded-full bg-white/15 px-7 py-3.5 font-bold text-white backdrop-blur transition hover:bg-white/25"
            >
              Explore Listings
            </Link>
          </div>
        </div>
        <div className="absolute bottom-6 right-6 flex gap-2">
          {SLIDES.map((sl, idx) => (
            <button
              type="button"
              key={sl.badge}
              onClick={() => setI(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all ${idx === i ? "w-8 bg-accent" : "w-2.5 bg-white/60 hover:bg-white"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
