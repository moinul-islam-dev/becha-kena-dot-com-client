# BechaKena.com — Community Buy & Sell Marketplace

Buy & Sell Within Your Community. A full-stack marketplace where buyers shop
second-hand listings from verified sellers, sellers manage listings and
orders, and admins moderate the platform — with secure Stripe Checkout
payments and an AI shopping assistant.

- **Live URL:** https://bechakena.com
- **Assignment:** Assignment 10 — Bechedaw.com specification (this deployment
  is branded BechaKena.com)
- **Client repo:** (this folder, `kena-becha-client`)
- **Server repo:** (`../kena-becha-server`)

## Features

- Public marketplace: home (featured/popular listings, categories, how-it
  works), advanced server-side search & filters (category, condition,
  location, price, sort, pagination), listing detail with gallery, reviews,
  wishlist and Buy Now
- Roles: `admin`, `user` (buyer), `seller` — sellers start **pending** and
  unlock listing creation after admin approval
- Buyer dashboard: overview stats, orders (cancel/retry payment/mark
  delivered/receipt), wishlist, reviews, seller application, profile
- Seller dashboard: analytics (aggregation), listing CRUD, sales (ship
  orders), purchases
- Admin dashboard: aggregation analytics with monthly trends, users &
  bans, seller applications, listing moderation + featuring, category CRUD,
  orders & refunds, transactions, review moderation
- Stripe Checkout with dynamic DB pricing and **backend verification (no
  webhooks)**; sessions survive payment redirects/refreshes
- BechaKena Assistant: Gemini-powered chat (backend-only key) grounded in
  real approved listings, with template fallback
- Better Auth (email/password + Google/GitHub) with JWT/JWKS to Express

## Tech stack

Next.js 16 (App Router, TypeScript), Tailwind CSS 4, shadcn/ui (Base UI),
lucide-react, react-hot-toast, framer-motion (scroll animations), jspdf
(PDF receipts), Better Auth + MongoDB adapter. Backend: Express 5 (see
`../kena-becha-server`).

## Folder structure (client)

```text
src/
  app/
    page.tsx                 home (server)
    listings/                browse + [id] detail (server page + client)
    categories/ about/ contact/ become-a-seller/
    (auth)/login|signup/
    dashboard/user/          buyer: overview, orders, wishlist, reviews
    dashboard/seller/        seller: overview, listings, sales, purchases
    dashboard/admin/         admin: users, sellers, listings, categories,
                             orders, transactions, reviews
    payment/success|cancel/  Stripe return pages
    profile/
  components/                ListingCard, ListingFilters, AiAssistant,
                             DashboardShell, AdminShell, OrderTable, …
    shared/header|footer/    Navbar, Avatar, ThemeToggle, Footer
    admin/ ui/ auth/
  lib/                       api.ts, auth.ts, auth-client.ts, mongo.ts,
                             server-api.ts, actions/, links.ts, format-date.ts
  proxy.ts                   route protection + legacy redirects
```

## Getting started

```bash
npm install
cp .env.example .env   # fill values (see below); never commit .env
npm run dev            # http://localhost:3000
```

Scripts: `npm run dev`, `npm run build`, `npm run start`,
`npm run lint` (Biome), `npm run format`.

## Environment variables (names only)

| Variable | Purpose |
|---|---|
| `BETTER_AUTH_URL` / `BETTER_AUTH_SECRET` | Better Auth origin + secret |
| `MONGO_URI` / `DB_NAME` | Shared MongoDB (must match server) |
| `GOOGLE_CLIENT_ID/SECRET`, `GITHUB_CLIENT_ID/SECRET` | Social sign-in (optional) |
| `NEXT_PUBLIC_API_URL` | Express API base (baked at build time) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Publishable key only; secrets stay in Express |

## Test accounts

Verified demo accounts (created and login-tested against this deployment):

| Role   | Email                  | Password   |
| ------ | ---------------------- | ---------- |
| Admin  | admin@bechakena.com    | Admin@123  |
| Buyer  | buyer@bechakena.com    | Buyer@123  |
| Seller | seller@bechakena.com   | Seller@123 |

The seller account is already admin-approved (`sellerStatus: "approved"`,
business "Demo Seller Store") and can create listings immediately. To make
additional accounts: register via **Sign Up** (account type **Sell** starts
pending), then approve under Dashboard → Admin → Sellers — or promote any
buyer directly from Admin → Users → "Promote to seller".

## Payments (summary)

Buy Now posts only the listing id + shipping address. The server reads the
price from MongoDB, creates the order + Stripe session, and verifies the
returned session server-side before marking anything paid. No webhooks.
