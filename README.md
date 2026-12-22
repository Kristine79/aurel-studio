# AUREL STUDIO

A premium full-stack women's fashion e-commerce demo built to showcase end-to-end product engineering: editorial storefront, real cart/checkout flow, Stripe test payments, webhook confirmation, and an admin back office.

> **Portfolio demo only.** No real payments are processed. Stripe is used in **test mode** only.

## Live demo

- **Production (Vercel):** _add after deployment_
- **Repository:** https://github.com/Kristine79/aurel-studio

## What this project demonstrates

- Premium storefront UX (COS / Massimo Dutti-inspired): milk background, black typography, large photography, editorial layout.
- Real commerce flow: catalog → product → cart → checkout → payment confirmation → order history.
- Server-side business logic for pricing, discounts, shipping, tax, and stock safety.
- Stripe Checkout (test mode) with webhook signature verification and idempotent payment processing.
- Admin panel for catalog, inventory, orders, customers, discounts, and sales analytics.

## Tech stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **UI:** custom components + lucide-react icons, sonner toasts
- **Backend:** Next.js Server Actions / Route Handlers (Node.js)
- **Database:** PostgreSQL (Neon) + Prisma ORM
- **Auth:** Auth.js (NextAuth v5) with credentials provider + Prisma adapter (JWT sessions)
- **Payments:** Stripe Checkout (test mode) + webhook
- **Validation:** Zod
- **Deploy:** Vercel
- **Source control:** GitHub

## Features

### Storefront
- Homepage, Shop, New Arrivals, Collections, Collection detail, Product detail
- Wishlist, Shopping Cart, Checkout, Order success/cancel
- Customer account (login/register), order history, order details
- About, Contact, Shipping & Returns
- Search, category/collection/size/color/price filters, sorting
- Responsive mobile/desktop layout

### Commerce
- 20 seeded demo products with Unsplash photography
- Product variants by size/color with per-SKU stock
- Cart for guests and signed-in users
- Promo codes (percent/fixed, min subtotal, usage limits, active window)
- Server-side order total calculation (subtotal, discount, shipping, tax)
- Guest checkout
- Stripe Checkout Session creation (test mode)
- Webhook signature verification (`checkout.session.completed`, `checkout.session.expired`)
- Idempotent payment event handling (`PaymentEvent.stripeEventId` unique)
- Atomic stock decrement in a DB transaction on confirmed payment (prevents double-decrement/oversell)

### Admin panel (`/admin`, admin role required)
- Dashboard KPIs
- Products CRUD (with deactivate-on-delete when orders exist)
- Categories management
- Inventory management by SKU
- Orders list + status updates
- Customers list
- Discounts management
- Sales analytics (revenue, AOV, top products, recent paid orders)

## Architecture

```text
src/
  app/                 # App Router pages (storefront + admin + API routes)
    actions/           # Server actions (cart, checkout, auth, admin)
    api/auth/          # Auth.js handlers
    api/stripe/webhook # Stripe webhook (signature + idempotent processing)
  components/          # UI/layout/store/admin components
  lib/
    auth.ts            # Auth.js config + admin guard
    prisma.ts          # Prisma client singleton
    shop/              # Business logic (pricing, cart, discounts, inventory)
    validators/        # Zod schemas
  types/               # NextAuth type augmentation
prisma/
  schema.prisma        # Data model
  seed.ts              # Demo data seed (20 products, users, discounts)
tests/                 # Node test runner unit tests for business logic
```

### Key business rules
- **Server-side totals:** client never defines the payable amount; totals are recalculated from DB cart/variant prices.
- **Discounts:** validated server-side (active window, min subtotal, usage limit).
- **Stock safety:** checkout checks availability; webhook decrements stock atomically with conditional `updateMany` (`stock >= quantity`).
- **Idempotency:** Stripe events stored in `PaymentEvent` with unique `stripeEventId`; duplicate webhooks do not double-apply stock/payment.
- **No fake Stripe success:** if Stripe keys are missing, checkout returns a clear configuration error.

## Data model (high level)

- `User`, `Account`, `Session`, `VerificationToken` (Auth.js)
- `Category`, `Collection`, `Product`, `ProductImage`, `ProductVariant` (SKU/size/color/stock/price)
- `Cart`, `CartItem`
- `WishlistItem`
- `Order`, `OrderItem`, `OrderDiscount`, `PaymentEvent`
- `DiscountCode`, `Address`

## Local setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Copy `.env.example` to `.env.local` and fill values:

```bash
cp .env.example .env.local
```

Required:
- `DATABASE_URL` — Neon PostgreSQL connection string
- `AUTH_SECRET` — random secret for Auth.js
- `STRIPE_SECRET_KEY` — Stripe **test** secret key (`sk_test_...`)
- `STRIPE_WEBHOOK_SECRET` — Stripe webhook signing secret (`whsec_...`)
- `NEXT_PUBLIC_APP_URL` — app URL (e.g. `http://localhost:3000`)

Optional:
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — not required for this server-side Checkout flow, but reserved.

### 3. Set up database
```bash
npm run db:push
npm run db:seed
```

(For migration-based workflow use `npm run db:migrate` instead of `db:push`.)

### 4. Run the app
```bash
npm run dev
```
Open http://localhost:3000.

## Demo accounts (after seed)

- **Admin:** `admin@aurelstudio.com` / `Admin123!`
- **Customer:** `claire@example.com` / `Customer123!`

## Stripe test mode

This project uses **Stripe Checkout in test mode**.

- Use test keys only (`sk_test_...`, `pk_test_...`).
- No real money is charged.
- Test card: `4242 4242 4242 4242`, any future expiry, any CVC, any postal code.

### Local webhook testing
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```
Copy the printed `whsec_...` into `STRIPE_WEBHOOK_SECRET`.

## Scripts

```bash
npm run dev        # start dev server
npm run build      # prisma generate + next build
npm run start      # run production build
npm run lint       # eslint
npm run test       # business-logic unit tests (node --test + tsx)
npm run db:push    # push Prisma schema to DB
npm run db:seed    # seed demo data
npm run db:studio  # open Prisma Studio
```

## Tests

Business-logic unit tests cover:
- pricing/discount/shipping/tax totals (`tests/pricing.test.ts`)
- order number generation (`tests/order-number.test.ts`)
- atomic inventory decrement behavior and error cases (`tests/inventory.test.ts`)

Run:
```bash
npm run test
```

## Deployment (Vercel)

1. Create/import the project in Vercel.
2. Set environment variables (`DATABASE_URL`, `AUTH_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_APP_URL`).
3. Use build command `npm run build` (runs `prisma generate`).
4. Configure a Stripe webhook endpoint to:
   `https://<your-domain>/api/stripe/webhook`
   with event(s): `checkout.session.completed`, `checkout.session.expired`.
5. Seed the production database once (from a trusted environment with `DATABASE_URL` set).

## Notes / limitations

- This is a portfolio demo, not a production-hardened store.
- Tax is a flat demo rate (8%) for simplicity.
- Shipping is flat-rate by method (free standard over $150).
- Guest cart is cookie-based; signed-in cart is user-based.
- Product image management is seed-based (no admin media upload UI).
- For production use you would add: full address book, email notifications, richer admin CRUD for variants/images, audit logs, rate limiting, and observability.

## Screens / pages

`/`, `/shop`, `/new-arrivals`, `/collections`, `/collections/[slug]`, `/product/[slug]`, `/wishlist`, `/cart`, `/checkout`, `/checkout/success`, `/checkout/cancel`, `/account`, `/account/orders`, `/about`, `/contact`, `/shipping-returns`, `/admin/*`.
