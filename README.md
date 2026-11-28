# El Gran Santillán — website

Bilingual (ES/EN) brand site for El Gran Santillán, a family-owned agave spirits maker in Tequila, Jalisco.
Customers build an order online, the owners quote it on WhatsApp, the customer pays by SPEI bank transfer and uploads the receipt, and the owners ship it.

- Design: [`docs/superpowers/specs/2026-11-27-gran-santillan-website-design.md`](docs/superpowers/specs/2026-11-27-gran-santillan-website-design.md)
- Build plan: [`docs/superpowers/plans/2026-11-27-gran-santillan-website-v1.md`](docs/superpowers/plans/2026-11-27-gran-santillan-website-v1.md)
- Guide for the owners (Spanish): [`docs/owner-guide-es.md`](docs/owner-guide-es.md)

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · Tailwind 4 · next-intl · Drizzle ORM on Neon Postgres · Vercel Blob (private receipts) · Resend + React Email · Vercel Analytics, GA4 and Meta Pixel (with consent) · BotID · Vitest + Playwright.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run db:migrate           # needs DATABASE_URL
npm run create-admin -- owner@example.com "Name"
npm run dev
```

| Variable | What it's for |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob (payment receipts, private). Without it, receipts go to `.receipts/` locally |
| `RESEND_API_KEY`, `EMAIL_FROM` | Transactional email. `EMAIL_TRANSPORT=memory` disables sending (tests) |
| `OWNER_NOTIFY_EMAILS` | Comma-separated owner addresses for new orders, receipts and leads |
| `ADMIN_SESSION_SECRET` | 32+ random characters; signs admin sessions and salts IP hashes |
| `BANK_NAME`, `BANK_CLABE`, `BANK_BENEFICIARY` | SPEI instructions, shown only on quoted orders |
| `NEXT_PUBLIC_SITE_URL` | Public URL (links in emails, sitemap, canonical URLs) |
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID` | Optional; loaded only after a visitor accepts cookies |

The server refuses to start in production if a required variable is missing (`src/lib/env.ts`).

## Scripts

| Command | |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm test` | Unit tests (Vitest, in-memory Postgres via PGlite) |
| `npm run e2e` | End-to-end tests (Playwright; builds, then runs `e2e/serve.mjs` with an in-memory DB) |
| `npm run db:generate` / `db:migrate` | Drizzle migrations |
| `npm run create-admin -- email "Name"` | Create or reset an owner login |
| `npm run lint` | ESLint |

## Where things live

- `messages/{es,en}.json`: all UI copy (both files must have the same keys; a test enforces it)
- `src/lib/catalog/products.ts`: products and prices (**placeholders until the owners send the real list**)
- `src/content/legal.ts`: privacy notice and terms
- `src/lib/orders/`: order rules (status machine, quotes, receipts)
- `src/app/admin/`: owner admin (Spanish, phone-first)

## Before launch (waiting on the owners)

- Real product list, sizes, prices (retail + wholesale minimums) and photos
- Which products are CRT-certified tequila (until then everything is labeled "destilado de agave"; the banner art still says "Tequila")
- Bank details for SPEI, owner emails, contact email for the privacy notice
- The brothers' names, photos and the mariachi brother's story (pages have marked photo slots)
- Domain name, Vercel project, Neon database, Resend domain verification
