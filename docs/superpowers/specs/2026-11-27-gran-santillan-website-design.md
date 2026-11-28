# El Gran Santillán — Website v1 Design

Date: 2026-11-27 · Status: draft for approval

## 1. Intent — why this exists

El Gran Santillán is a family-owned maker of agave spirits (tequila-style destilados, licores, cremas) at Morelos #52, Tequila, Jalisco. It is run by brothers from Tequila city; they grow and distill agave, and **one brother is a working mariachi who plays all over Tequila**. Today they sell almost entirely through Facebook (≈970 followers) and WhatsApp (+52 374 102 3424): a customer messages, the owner sends a quote, the customer pays by bank transfer (SPEI), the owner ships anywhere in Mexico.

They want to compete for attention with the big tequila brands. The order of work is: **1) build the brand → 2) SEO, marketing, content → 3) analytics-driven decisions.** This document covers v1: the brand website plus a professional, partly automated ordering and lead flow, with the analytics plumbing in place from day one.

**The brand story (the thing nobody else can copy):** *Made by family, approved by mariachi.* Real people from Tequila, not a celebrity endorsement. Working tagline: **"Hecho por familia. Aprobado por mariachi." / "Made by family. Approved by mariachi."**

## 2. Audiences (in priority order for the business)

1. **Families buying in bulk for parties** — today's main customer. Buy 5 L garrafas, licores, cremas. Need: what to buy, how much for N guests, price, delivery, an easy way to order.
2. **Wholesale buyers** — bars, restaurants, stores, event venues. Need: volume pricing, catalog, shipping speed.
3. **New distributors in Mexico** — the growth target. Need: the family story, proof of quality, terms, a way to get a call back.

Most traffic will arrive on phones from Facebook and WhatsApp links. Mobile-first is a hard requirement.

## 3. Goals, non-goals, anti-goals

**Goals (v1)**
- A premium, distinctive bilingual site (Spanish default, English toggle) that tells the family + mariachi story.
- Turn visitors into: (a) party/retail order requests, (b) wholesale requests, (c) distributor leads.
- Make the existing WhatsApp → quote → SPEI → ship process look professional and remove manual steps.
- Keep an order and lead record so later phases can see what sells, where, and at what size.
- SEO foundations in place (metadata, hreflang, sitemap, structured data), so phase 2 builds on them.

**Non-goals (v1)**
- Selling to or shipping to the US (planned later; see §11).
- Card payments / payment processors (deliberate: avoid the ~3–4% fee; SPEI is free).
- WhatsApp Business API automation (paid, needs Meta verification) — v1 uses free click-to-chat links.
- A CMS for the owners to edit content; customer accounts; a blog (phase 2).

**Anti-goals (would make this a failure even if it works)**
- Looking like a generic template or "cheap liquor store" next to Clase Azul / Don Julio.
- Calling a product "tequila" when it isn't CRT-certified (legal exposure; see §9).
- Forcing the brothers to change how they sell. WhatsApp stays the place where a sale is closed.
- Slow or awkward on a mid-range Android phone on mobile data.

## 4. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **1. Next.js + small Postgres + simple admin page** | Products/prices change via code edit; everything else automated; ~$0–20/mo | **Chosen** |
| 2. Option 1 + headless CMS (Sanity etc.) | Owners edit content themselves; more setup, another login, possible fees | Deferred; add if owners will really edit |
| 3. Shopify with "bank deposit" manual payment | Fast admin; ~$30+/mo, fights the quote-first flow, harder to look distinctive | Rejected; Next.js project already started |
| No database (email + WhatsApp only) | Zero infra, but loses order numbers, receipt upload, status emails and sales data | Rejected; automation + data are explicit goals |

## 5. Brand & visual design (decided: Direction A "Herencia Dorada")

Dark, candle-lit, gold. Builds on the existing gold GS medallion and the dark-wood banner they already use.

| Token | Hex | Use |
|---|---|---|
| noche | `#14100C` | main background |
| oro | `#C9A24A` | accents, primary buttons, italic emphasis |
| azul-gs | `#1F2A5C` | monogram, secondary accents |
| agave | `#4F7A6B` | small accents, success states |
| crema | `#F3E6C8` | body text on dark, light sections |

- **Type:** Cormorant Garamond (display/headings), Inter (body/UI), via `next/font`.
- **Logo:** keep the GS medallion. Redraw it as a clean SVG (gold ring + navy GS script monogram) plus a horizontal wordmark "EL GRAN SANTILLÁN" in spaced caps. The original JPEG is the reference. Favicon/app icon from the medallion.
- **Warmth for families:** the "Fiestas" section borrows a warmer feel (marigold/cempasúchil accents, papel-picado details) so the site doesn't feel too fancy for a party buyer.
- **Photography:** use existing `banner.jpeg`, `banner2.jpeg`, product photos from Facebook. Plan for a real photo/video shoot (the brothers, agave fields, the mariachi brother performing) — the site should have clearly marked slots for these.
- Light-section variant (crema background, noche text) is allowed for long reading pages (story, distributor info, legal) for readability.

## 6. Site map (v1)

All routes exist under `/es/...` and `/en/...`; `/` redirects to `/es` (or browser language). Spanish is the source language.

| Page | Purpose | Primary CTA |
|---|---|---|
| **Inicio / Home** | Hero with tagline, family + mariachi story teaser, featured products, two paths: *Order for your party* / *Become a distributor*, social proof (FB reviews/photos), shipping to all Mexico | Arma tu pedido · Quiero distribuir |
| **Nuestra Historia / Our Story** | The brothers, Tequila city, agave growing, the mariachi brother. Photo/video slots | Order / Distribute |
| **Productos / Products** | Catalog grouped by line (destilados/tequilas, licores, cremas, rosado, barricas, presentations 5 L / 750 ml / decanters). Product detail pages | Add to order |
| **Fiestas** | Party calculator (guests × hours → suggested liters/bottles), then straight into the order builder | Add suggestion to order |
| **Mayoreo / Wholesale** | Price tiers explanation, minimums, shipping, who it's for | Request wholesale quote |
| **Distribuidores / Distributors** | Why partner, what they get, regions of interest, lead form | Submit lead |
| **Pedido / Order (builder)** | Cart-like list → customer details → submit | Send my order |
| **Mi pedido / Order status** `/pedido/[token]` | Private link: status, quote, payment instructions, receipt upload, tracking | Upload receipt |
| **Contacto** | WhatsApp, phone, address, map, hours | WhatsApp |
| **Aviso de privacidad / Privacy**, **Términos** | Legal (see §9) | — |
| **Admin** `/admin` | Orders + leads for the owners (not translated; Spanish only) | — |

Persistent across pages: header with logo, nav, ES|EN toggle, WhatsApp button; floating WhatsApp button on mobile; footer with address, phone, social links, legal links, responsible-drinking legend.

**Age gate:** first visit shows "¿Eres mayor de 18 años?" (Mexico's legal age), remembered in a cookie. Required for alcohol brands and expected by Meta ad policies.

## 7. Ordering flow (decided)

No online card payment. The site makes the existing WhatsApp + SPEI process professional and automated.

```
1. Customer builds an order        products + sizes + quantities (from catalog or party calculator)
2. Site shows an ESTIMATE          price tier (menudeo/mayoreo) applied; shipping "se cotiza" or zone estimate
3. Customer enters details         name, WhatsApp number, email (optional but encouraged), city/state, CP
4. "Enviar pedido"                 → order saved as GS-1042 with a private status link
                                   → owner gets an email (and the admin list shows it)
                                   → customer is sent to WhatsApp with the order pre-typed (wa.me link)
                                   → customer gets a confirmation email with the status link (if email given)
5. Owner confirms final price      in /admin: enters final total (incl. shipping) → status "Cotizado"
                                   → customer is emailed: total, bank, CLABE, beneficiary, reference "GS-1042"
                                   → a ready-to-send WhatsApp message with the same info is one tap away for the owner
6. Customer pays by SPEI and       uploads the receipt (image/PDF) on the status page
   uploads the receipt             → owner emailed; status "Comprobante recibido"
7. Owner verifies in bank app      in /admin: "Pagado" → then "Enviado" with carrier + tracking number
                                   → customer emailed on each change; status page updates
```

**Order statuses:** `nuevo` → `cotizado` → `comprobante_recibido` → `pagado` → `enviado` → `entregado`; plus `cancelado` from any state. Every change is recorded with a timestamp (feeds analytics).

**Wholesale requests** use the same order builder with a "soy negocio / mayoreo" toggle that captures business name and RFC (optional).

**Distributor leads** are a separate form: name, business, city/state, current channels, expected monthly volume, message, WhatsApp. Saved, emailed to owners, listed in admin with status `nuevo` / `contactado` / `en negociación` / `cerrado` / `descartado`.

## 8. Technical design (decided)

- **Framework:** existing `web/` project — Next.js 16 (App Router), React 19, Tailwind 4, TypeScript.
- **i18n:** `next-intl` with locale-prefixed routes (`/es`, `/en`), Spanish default; all UI strings in message files; product content stored with `es`/`en` fields.
- **Products & prices:** typed TypeScript data in the repo (name, line, presentation, size, description es/en, price per tier, images, `isCertifiedTequila` flag). Editing = code change + deploy. Revisit a CMS in phase 2.
- **Database:** Postgres on Neon free tier (via Vercel Marketplace), Drizzle ORM. Tables: `orders`, `order_items`, `order_events`, `leads`, `admin_users`.
- **File uploads:** receipts in Vercel Blob (private access); only the order's token holder and admins can view.
- **Email:** Resend, with React Email templates in es/en (order received, quote ready + payment instructions, receipt received, paid, shipped). Owner notifications in Spanish.
- **WhatsApp:** free `https://wa.me/523741023424?text=...` links with pre-filled messages. No API.
- **Admin:** `/admin`, email + password login for 2–3 owner accounts, mobile-first (owners will use phones): order list with filters, order detail with status buttons, final-price entry, receipt viewer, leads list.
- **Hosting:** Vercel. Domain to be decided (see open items).
- **Abuse protection:** server-side validation (Zod), rate limiting / bot protection on public forms, upload type & size limits (images/PDF, ≤10 MB).
- **Analytics (v1 plumbing):** Vercel Web Analytics + GA4 with custom events: `age_gate_pass`, `party_calc_used`, `order_started`, `order_submitted`, `whatsapp_click`, `lead_submitted`, `receipt_uploaded`, `locale_switch`. Meta Pixel slot ready (they will advertise on Facebook). Consent banner for non-essential tracking.
- **SEO foundations:** per-page metadata in both languages, `hreflang` alternates, sitemap, robots, Open Graph images, JSON-LD (`Organization`, `LocalBusiness` with address/phone, `Product`). Fast pages: static rendering for marketing pages, optimized images.

## 9. Constraints

- **Mexico only** for shipping and sales in v1.
- **CRT certification / naming:** some labels say "Destilado de Agave" or "Licor". Only CRT-certified products may be called "tequila." Each product carries an `isCertifiedTequila` flag; copy and structured data must use the correct legal category per product. Brand-level copy says "destilados de agave de Tequila, Jalisco" unless certification is confirmed.
- **Alcohol advertising rules (Mexico):** show a responsible-consumption legend (e.g., "El abuso en el consumo de este producto es nocivo para la salud") in the footer and near prices/CTAs; no content aimed at minors; age gate.
- **Privacy (LFPDPPP):** an *Aviso de privacidad* is required because we collect names, phones, emails and receipts.
- **Bank details** (CLABE, bank, beneficiary) are shown only on an order's private status page and in emails, not on public pages.
- **Cost:** stay on free/low tiers (target ≤ $20 USD/month in v1).

## 10. Content the owners must provide (blocks launch, not the build)

The build proceeds with placeholders; these must be filled before launch:
- Full product list: name, line, sizes/presentations, photos, ES description.
- Prices per tier (menudeo, mayoreo threshold and price, distributor terms if public).
- Which products are CRT-certified tequila (and NOM number if so).
- Shipping: carriers used, typical cost by region or "se cotiza", delivery times.
- Bank details for SPEI instructions.
- The brothers' names, roles, photos; the mariachi brother's story; permission to feature them.
- Owner email(s) for notifications and admin logins.
- Domain name (buy if not owned).

## 11. Later phases (out of scope, design should not block them)

- **Phase 2:** SEO content (blog/recipes/"how to pick tequila for your party"), Google Business Profile, Meta ads landing pages, maybe a CMS.
- **Phase 3:** analytics dashboards from order + event data; automatic SPEI payment matching; WhatsApp Business API status messages.
- **US:** importer + TTB label approval + CRT certification; until then, a possible "US importers & distributors" interest form.

## 12. Calls made after review (proposer's calls — owners may override)

- **Quote step edits items:** at "Cotizado" the owner can change quantities, remove/add items and set shipping + final total. `order_items` always reflects what was actually sold; each edit is logged in `order_events`; the customer's quote email shows the final list.
- **Availability without deploys:** product *definitions* stay in code, but an `availability` table (product id → available / agotado / temporada) is editable in /admin. Unavailable products show "Agotado — pregúntanos por WhatsApp" and can't be added.
- **English:** we write the English versions from the Spanish source; English is complete at launch; owners/you review. No partial-locale fallback needed.
- **Shipping in v1:** always "se cotiza" (matches how they sell today). The order form captures CP + city so zone estimates can be added later without schema changes.

## 13. Working assumptions (pending owner answers, 2026-11-27)

Build proceeds on these; keep them easy to change.
- **Price tiers:** each product has a retail (menudeo) price and a wholesale (mayoreo) price that applies when that product's quantity reaches a per-product minimum (default 6). Distributor pricing is never public — handled by phone. Tier logic lives in one module so a different rule (order-total threshold, business-only) is a small change.
- **Facturas:** the site only captures an optional RFC + razón social; CFDI is issued manually outside the site. No fiscal fields beyond that in v1.

## 14. Left to the builder

Component structure, exact page layouts and copywriting within the brand direction, animation details, party-calculator rule of thumb (make it a config value), order-number format details, admin auth library choice, test strategy, and the exact rate-limit/bot-protection mechanism.
