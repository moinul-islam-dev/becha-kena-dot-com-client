"use client";

import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import { Logo } from "@/components/Logo";

const SOCIALS = [
  {
    label: "BechaKena on Facebook",
    href: "https://www.facebook.com",
    Icon: FaFacebookF,
  },
  { label: "BechaKena on X", href: "https://x.com", Icon: FaXTwitter },
  {
    label: "BechaKena on Instagram",
    href: "https://www.instagram.com",
    Icon: FaInstagram,
  },
  {
    label: "BechaKena on LinkedIn",
    href: "https://www.linkedin.com",
    Icon: FaLinkedinIn,
  },
];

export default function Footer() {
  const [email, setEmail] = useState("");

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Thanks for subscribing to BechaKena updates!");
    setEmail("");
  };

  return (
    <footer className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-[2rem] border border-border/60 bg-secondary/85 dark:bg-card md:rounded-[2.5rem]">
        <div className="flex flex-col items-center justify-between gap-4 border-b border-border/60 px-6 py-6 text-center sm:flex-row sm:text-left lg:px-8">
          <p className="font-heading text-lg font-bold">
            Buy &amp; Sell Within Your Community
          </p>
          <Link
            href="/listings"
            className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            Explore Listings
          </Link>
        </div>
        <div className="grid gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div className="flex flex-col items-start gap-3">
            <Logo />
            <p className="text-sm text-muted-foreground">
              BechaKena.com connects buyers and verified sellers in your
              community for safe, second-hand trading.
            </p>
          </div>
          <div>
            <h4 className="font-heading font-bold">Contact &amp; Hours</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-[15px] w-[15px]" /> +880 1700-000000
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-[15px] w-[15px]" /> hello@bechakena.com
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-[15px] w-[15px]" /> Dhaka, Bangladesh
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-[15px] w-[15px]" /> Sat–Thu · 9am – 9pm
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              <li>
                <Link className="hover:text-primary" href="/">
                  Home
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary" href="/listings">
                  Browse Listings
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary" href="/categories">
                  Categories
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary" href="/about">
                  About Us
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary" href="/contact">
                  Contact
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary" href="/become-a-seller">
                  Become a Seller
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold">Stay in the loop</h4>
            <p className="mt-3 text-sm text-muted-foreground">
              Get fresh listings and community deals by email.
            </p>
            <form onSubmit={subscribe} className="mt-3 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                aria-label="Email address"
                className="h-10 w-full rounded-full border border-border/60 bg-background px-4 text-sm outline-none focus:border-primary"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <div className="mt-4 flex gap-2">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-8 w-8 place-items-center rounded-full bg-card text-primary shadow-sm transition hover:opacity-80"
                >
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-border/60 px-6 py-4 text-xs text-muted-foreground lg:px-8">
          <p>© 2026 BechaKena.com. All rights reserved.</p>
          <Link href="/terms" className="hover:text-primary">
            Terms &amp; Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
