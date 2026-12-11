# Arcline — tech store with Stripe and an AI setup builder

A dark, bold e-commerce store for headphones, peripherals and computers: a layered hero that reacts to the cursor, catalogue with filters, cart, Stripe Checkout with a monthly protection plan, an AI that builds a whole desk setup from a budget, and an admin where AI writes the product copy. **Demo project for a fictional brand.**

**Live demo:** https://arcline-store.vercel.app · **Admin:** [/admin](https://arcline-store.vercel.app/admin) (press “Try the live demo”, no password)

## What the client gets

- **Shop**: home page with a depth-layered hero (the headphones float in front of the scene and follow the cursor), deal of the week with a countdown, “shop by what you do” tiles, catalogue with filters (category, use, feature, price), search and sort, and product pages with configurations (memory, switches, colour) priced per option.
- **Cart and checkout**: slide-out cart with a free-delivery progress bar. Payment through **Stripe Checkout**: one-time orders, plus an optional **Arcline Care** plan per device, billed monthly as a Stripe subscription.
- **AI setup builder**: four quick questions (what you do, budget, what you already own, anything else in your own words). Gemini reads the whole catalogue and puts together a desk that fits the budget, one product per type, with a reason for each piece. Add the whole setup to the cart in one click.
- **Admin**: revenue chart, top sellers, low stock, active Care plans, orders to ship. Add and edit products with a live preview, and **“Write with AI”** for the tagline, description and highlights, written from the specs in a chosen tone. Move orders from paid to packing to shipped.
- **Live demo**: one-click admin login, sample orders. Everything is restored every night.
- **Fast and SEO-ready**: product pages are pre-rendered, with structured data (Product, Store), a sitemap and an Open Graph image.

## Design

Slanted buttons and frames, glass panels, a violet-to-aqua gradient and film grain. Cursor effects: product cards tilt in 3D and catch a light spot, buttons pull towards the cursor, and a soft glow follows it. The hero is a real product photo cut out from its background and split into layers that move at different depths. All effects are off on touch screens and for people who ask for reduced motion.

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL + Prisma 7 · Stripe · Google Gemini · Auth.js · Zod · Vitest

## How it works

- **Prices are never trusted from the browser.** On checkout the server checks every item against the database: product visible, option valid, quantity and stock across all options of a product. Then it creates the order and a Stripe Checkout Session from those numbers.
- **Payments**: the Stripe webhook (signature checked) marks the order paid and lowers the stock. This happens exactly once, even if the webhook and the thank-you page both arrive. The thank-you page also asks Stripe directly, so the order is right even if the webhook is late.
- **No Stripe keys?** The shop switches to a demo checkout (name, email, address, no card), so the whole flow can be tried without payment.
- **AI with a safety net**: Gemini answers in strict JSON. Every pick is checked against the real catalogue (known product, one per type, nothing the customer owns, within budget). If the AI is off, slow or wrong, a tested rule-based builder gives the result instead. The admin copy has a template fallback too. Customer text is treated as data, not instructions.
- **Caching**: the catalogue is cached and cleared the moment the admin saves a product or an order changes stock.
- **Security**: admin pages and actions check the session on every request. Checkout, AI and login are rate limited. Order status can only move forward (paid → packing → shipped). Product photos are limited to one trusted image host.

## Run locally

```bash
npm install
cp .env.example .env          # fill AUTH_SECRET and ADMIN_PASSWORD
npm run db:local              # local Postgres on port 5435 (or use your own DATABASE_URL)
npx prisma migrate deploy && npx prisma db seed
npm run dev                   # http://localhost:3000
```

Optional:

- `GEMINI_API_KEY`: turns on the AI setup builder and AI copywriting. Without it, the rule-based builder and templates are used.
- `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` (**test mode keys**, `sk_test_…`): real Stripe Checkout. For local webhooks: `stripe listen --forward-to localhost:3000/api/stripe/webhook`. Test card: `4242 4242 4242 4242`, any future date, any CVC.

## Checks

```bash
npm test            # unit tests: pricing, Care plan, server-side cart check, setup builder, product form, AI copy
npm run typecheck
npm run lint
npm run build
```

## Deploy (Vercel)

Set `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`, `CRON_SECRET`, `DEMO_MODE=true` and, optionally, `GEMINI_API_KEY` and the Stripe test keys. The build runs migrations and the seed. A nightly cron (`vercel.json`) restores the demo catalogue and sample orders and cancels unfinished checkouts.

## Credits

- Product and lifestyle photos: [Unsplash](https://unsplash.com) (Unsplash License). Arcline and all product names are fictional.
- Hero headphones: an Unsplash photo, background removed and tones adjusted for the dark stage.
