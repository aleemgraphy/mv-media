# Media Value Stores

A Next.js storefront for browsing a considered selection of everyday technology. The visual direction follows the supplied forest-green and lime reference while using an original Media Value Stores identity.

## Start locally

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

The storefront starts with a clearly labeled development catalog when `DATABASE_URL` is not set. Its products, photos, and prices are sample content; they are not verified inventory or live offers.

## Neon Postgres

Create a Neon Postgres database, copy its **pooled** connection string into `DATABASE_URL` in `.env.local`, then run:

```bash
npm run db:migrate
```

The migration creates the catalog, order, order-line, webhook-idempotency, and migration tables, then seeds sample catalog records. The storefront reads products from Neon whenever `DATABASE_URL` is configured. Do not use the sample seed prices as real commercial offers.

## Stripe Checkout

Set `STRIPE_SECRET_KEY` in `.env.local` to a Stripe test key while developing. Set `NEXT_PUBLIC_SITE_URL` to the canonical site origin. Checkout requires both Neon and Stripe credentials; the server computes prices from the catalog and persists a pending order before creating a Stripe-hosted Checkout Session.

Configure a Stripe webhook to send `checkout.session.completed`, `checkout.session.expired`, and `checkout.session.async_payment_failed` events to `/api/stripe/webhook`. Set its signing secret as `STRIPE_WEBHOOK_SECRET`. The endpoint verifies signatures, deduplicates event IDs, and updates an order only when its metadata, currency, and paid total match the saved order.

Without Stripe credentials, the cart remains usable but checkout responds with a clear setup message; no payment is simulated. Clerk is intentionally not installed or configured.

## Product imagery

Product image URLs in the sample catalog use images hosted by Unsplash. The catalog is illustrative; replace the sample products, pricing, and imagery with authorized store content before launch. Photo references: [headphones](https://images.unsplash.com/photo-1505740420928-5e560c06d30e), [smartwatch](https://images.unsplash.com/photo-1523275335684-37898b6baf30), [smartphone](https://images.unsplash.com/photo-1511707171634-5f897ff02aa9), [speaker](https://images.unsplash.com/photo-1608043152269-423dbba4e7e1), and [camera](https://images.unsplash.com/photo-1516035069371-29a1b244cc32).
