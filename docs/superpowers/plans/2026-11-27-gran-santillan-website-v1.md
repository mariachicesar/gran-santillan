# El Gran Santillán Website v1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A bilingual (ES default / EN) brand website for El Gran Santillán with a quote-first ordering flow (order request → WhatsApp → owner quote → SPEI transfer → receipt upload → shipped), distributor lead capture, a mobile-first owner admin, and analytics/SEO foundations.

**Architecture:** Next.js 16 App Router in `web/`, locale-prefixed routes via `next-intl`. Marketing pages are static; ordering, status, leads and admin use server actions backed by Postgres (Neon) through Drizzle. Product definitions live in typed TS data; availability, orders, leads and admin users live in the DB. Side effects (email, file storage) sit behind small adapters so domain logic is tested against in-memory PGlite and fake transports.

**Tech Stack:** Next.js 16.4, React 19.3, Tailwind 4, TypeScript, next-intl, Drizzle ORM + Neon Postgres (PGlite in tests), Vercel Blob (private), Resend + React Email, Zod, jose (admin session), bcryptjs, botid, Vitest, Playwright.

**Spec:** `web/docs/superpowers/specs/2026-11-27-gran-santillan-website-design.md`

## Global Constraints

- All paths below are relative to `web/`. Package manager: npm. Node 20.
- `next.config.ts` has `cacheComponents: true` — any request-time data (cookies, DB, params of dynamic routes) must be read inside a `<Suspense>` boundary or a `"use cache"` function; don't disable it.
- Next 16 uses `src/proxy.ts` (not `middleware.ts`) for request interception.
- Locales: `es` (default) and `en`; every route lives under `/[locale]/`; `/` redirects to `/es` unless `Accept-Language` prefers English. Admin (`/[locale]/admin` is NOT used) lives at `/admin`, Spanish only.
- Every user-facing string goes in `messages/es.json` and `messages/en.json`; both files must have identical key sets.
- Money is integer **centavos MXN** everywhere; display with `formatMXN`.
- Brand tokens (exact): noche `#14100C`, oro `#C9A24A`, azul-gs `#1F2A5C`, agave `#4F7A6B`, crema `#F3E6C8`. Fonts: Cormorant Garamond (display), Inter (body) via `next/font/google`.
- Tagline (exact): ES "Hecho por familia. Aprobado por mariachi." / EN "Made by family. Approved by mariachi."
- Responsible-consumption legend (exact, both locales show the Spanish legal text): "El abuso en el consumo de este producto es nocivo para la salud." — in footer and on product, order and fiestas pages.
- Only products with `legalCategory: 'tequila'` may be called "tequila" in copy, metadata or JSON-LD; brand-level copy says "destilados de agave de Tequila, Jalisco".
- WhatsApp number: `523741023424`. Address: Morelos #52, Tequila, Jalisco, 46400.
- Age gate: legal age 18; cookie `gs_age_ok=1`, 365 days.
- Bank details (env `BANK_NAME`, `BANK_CLABE`, `BANK_BENEFICIARY`) appear only on an order status page with status ≥ `cotizado` and in the quote email — never on public pages.
- Receipt uploads: `image/jpeg, image/png, image/webp, image/heic, application/pdf`, ≤ 10 MB, stored in Vercel Blob with private access.
- Wholesale assumption: per-product `wholesaleMinQty` (default 6); distributor prices never public. Facturas: optional RFC + razón social only.
- Shipping in v1 is always "se cotiza"; capture CP + city + state.
- Cost target ≤ $20 USD/month: free tiers only.
- Env vars (document in `.env.example`): `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`, `EMAIL_FROM`, `OWNER_NOTIFY_EMAILS` (comma list), `ADMIN_SESSION_SECRET`, `BANK_NAME`, `BANK_CLABE`, `BANK_BENEFICIARY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`.

## Review Focus

1. **Double-tap on "Enviar pedido" over slow mobile data** → exactly one order is created (client idempotency key). Test in Task 6.
2. **Mexican phone typed any way** ("374 102 3424", "+52 1 374 102 3424", "(374)102-3424") → normalized to `523741023424`; garbage → validation error, not a broken wa.me link. Test in Task 2.
3. **Guessed or malformed status-page token** → 404 with no order data; bank details hidden while status is `nuevo`. Test in Task 9.
4. **iPhone receipt (HEIC) or a 12 MB PDF** → HEIC accepted; oversize rejected with a clear localized message, order status unchanged. Test in Task 9.
5. **Owner quotes with no items or a 0 total, or tries `nuevo → enviado`** → rejected with a message; no event logged. Test in Task 6.

---

## File Structure

```
src/
  proxy.ts                         next-intl locale routing + /admin session guard
  i18n/routing.ts, request.ts      next-intl config
  app/
    layout.tsx                     root html, fonts, analytics scripts
    globals.css                    Tailwind 4 @theme brand tokens
    [locale]/layout.tsx            NextIntlClientProvider, Header, Footer, AgeGate, WhatsAppFab
    [locale]/page.tsx              Home
    [locale]/historia/page.tsx
    [locale]/productos/page.tsx, [slug]/page.tsx
    [locale]/fiestas/page.tsx      party calculator + builder entry
    [locale]/mayoreo/page.tsx
    [locale]/distribuidores/page.tsx
    [locale]/pedido/page.tsx       order builder (cart + details form)
    [locale]/pedido/[token]/page.tsx  order status + receipt upload
    [locale]/contacto/page.tsx
    [locale]/privacidad/page.tsx, terminos/page.tsx
    admin/...                      login, orders list/detail, leads, availability
    sitemap.ts, robots.ts
  components/brand/                Logo.tsx (SVG medallion), Wordmark.tsx
  components/layout/               Header, Footer, LocaleToggle, WhatsAppFab, AgeGate
  components/order/                CartProvider, OrderBuilder, PartyCalculator, ReceiptUpload
  lib/catalog/types.ts, products.ts
  lib/pricing.ts, party.ts, money.ts, whatsapp.ts
  lib/db/schema.ts, client.ts, test-db.ts
  lib/orders/status.ts, service.ts, actions.ts
  lib/leads/service.ts, actions.ts
  lib/email/transport.ts, notify.ts, templates/*.tsx
  lib/storage/receipts.ts
  lib/admin/auth.ts, actions.ts
  lib/security/rate-limit.ts
  lib/analytics/events.ts
  lib/seo/jsonld.ts
messages/es.json, en.json
drizzle.config.ts, drizzle/ (migrations)
scripts/create-admin.ts
tests/unit/**, e2e/**
```

---

### Task 1: Foundation — git, tooling, brand tokens, i18n routing

**Files:**
- Create: `src/i18n/routing.ts`, `src/i18n/request.ts`, `src/proxy.ts`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx` (placeholder), `messages/es.json`, `messages/en.json`, `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `tests/unit/messages.test.ts`, `e2e/routing.spec.ts`
- Modify: `src/app/layout.tsx`, `src/app/globals.css`, `package.json`, `.gitignore`
- Delete: `src/app/page.tsx`, unused `public/*.svg`
- Move: `../logo.jpeg`, `../banner.jpeg`, `../banner2.jpeg` → `public/brand/`

**Interfaces:**
- Produces: `routing` (`locales: ['es','en']`, `defaultLocale: 'es'`); message namespaces `common`, `nav`, `home`, `footer`, `ageGate`; Tailwind colors `noche`, `oro`, `azul-gs`, `agave`, `crema`; font classes `font-display`, `font-sans`; npm scripts `test` (vitest run), `e2e` (playwright test), `db:generate`, `db:migrate`.

- [ ] **Step 1:** `git init` in `web/`, add `.superpowers/` and `.env*.local` to `.gitignore`, initial commit of the starter.
- [ ] **Step 2:** Install: `npm i next-intl zod` and `npm i -D vitest @vitejs/plugin-react @testing-library/react jsdom @playwright/test` then `npx playwright install chromium`.
- [ ] **Step 3: Write the failing test** `tests/unit/messages.test.ts`:

```ts
import es from '../../messages/es.json';
import en from '../../messages/en.json';
const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]);
test('es and en have identical keys', () => expect(keys(en).sort()).toEqual(keys(es).sort()));
test('tagline is exact', () => {
  expect(es.home.tagline).toBe('Hecho por familia. Aprobado por mariachi.');
  expect(en.home.tagline).toBe('Made by family. Approved by mariachi.');
});
```

- [ ] **Step 4:** Run `npx vitest run tests/unit/messages.test.ts` → FAIL (files missing).
- [ ] **Step 5:** Create message files, next-intl routing/request config, `src/proxy.ts` (next-intl middleware; matcher excludes `/admin`, `/api`, `_next`, static files), `[locale]/layout.tsx` with `setRequestLocale` + `generateStaticParams`, root layout fonts (Cormorant Garamond 500/700 + italic, Inter 400/600) and `globals.css` `@theme` tokens; body `bg-noche text-crema`.
- [ ] **Step 6:** Run vitest → PASS.
- [ ] **Step 7: Write e2e** `e2e/routing.spec.ts`: `/` redirects to `/es`; `/en` renders `<html lang="en">`; `/es` renders `lang="es"`. Playwright `webServer` runs `npm run build && npm start`.
- [ ] **Step 8:** Run `npx playwright test e2e/routing.spec.ts` → PASS. Run `npm run build` → success.
- [ ] **Step 9: Commit** `feat: i18n routing, brand tokens, test tooling`.

---

### Task 2: Catalog, pricing, party calculator, money & WhatsApp utils

**Files:**
- Create: `src/lib/catalog/types.ts`, `src/lib/catalog/products.ts`, `src/lib/pricing.ts`, `src/lib/party.ts`, `src/lib/money.ts`, `src/lib/whatsapp.ts`
- Test: `tests/unit/pricing.test.ts`, `tests/unit/party.test.ts`, `tests/unit/whatsapp.test.ts`, `tests/unit/catalog.test.ts`

**Interfaces:**
- Produces:
  - `type Localized = { es: string; en: string }`
  - `type ProductLine = 'destilados' | 'licores' | 'cremas' | 'rosado' | 'barricas'`
  - `type LegalCategory = 'tequila' | 'destilado_de_agave' | 'licor' | 'crema'`
  - `type Product = { id: string; slug: string; line: ProductLine; legalCategory: LegalCategory; name: Localized; description: Localized; presentation: Localized; sizeMl: number; priceRetail: number; priceWholesale: number; wholesaleMinQty: number; images: string[] }` (prices in centavos)
  - `getProducts(): Product[]`, `getProductById(id: string): Product | undefined`, `getProductBySlug(slug: string): Product | undefined`
  - `type Tier = 'menudeo' | 'mayoreo'`; `type PricedLine = { productId: string; qty: number; tier: Tier; unitPrice: number; lineTotal: number }`
  - `priceLine(p: Product, qty: number): PricedLine`; `estimateOrder(lines: { productId: string; qty: number }[]): { lines: PricedLine[]; subtotal: number }` — throws `Error('UNKNOWN_PRODUCT')` / `Error('INVALID_QTY')`
  - `ML_PER_GUEST_PER_HOUR = 60`; `suggestForParty(i: { guests: number; hours: number }): { liters: number; garrafas5L: number }`
  - `formatMXN(centavos: number, locale: 'es' | 'en'): string`
  - `WHATSAPP_NUMBER = '523741023424'`; `whatsappUrl(text: string): string`; `normalizeMxPhone(input: string): string | null` (returns `52` + 10 digits)

- [ ] **Step 1: Write failing tests:**

```ts
// pricing
const p = { ...fixture, priceRetail: 50000, priceWholesale: 42000, wholesaleMinQty: 6 };
expect(priceLine(p, 5)).toMatchObject({ tier: 'menudeo', unitPrice: 50000, lineTotal: 250000 });
expect(priceLine(p, 6)).toMatchObject({ tier: 'mayoreo', unitPrice: 42000, lineTotal: 252000 });
expect(() => estimateOrder([{ productId: 'nope', qty: 1 }])).toThrow('UNKNOWN_PRODUCT');
expect(() => estimateOrder([{ productId: p.id, qty: 0 }])).toThrow('INVALID_QTY');
// party
expect(suggestForParty({ guests: 100, hours: 5 })).toEqual({ liters: 30, garrafas5L: 6 });
expect(suggestForParty({ guests: 10, hours: 1 })).toEqual({ liters: 0.6, garrafas5L: 1 });
// whatsapp (Review Focus 2)
for (const s of ['374 102 3424', '+52 1 374 102 3424', '(374)102-3424', '523741023424'])
  expect(normalizeMxPhone(s)).toBe('523741023424');
expect(normalizeMxPhone('12345')).toBeNull();
expect(whatsappUrl('Hola GS-1042')).toBe('https://wa.me/523741023424?text=Hola%20GS-1042');
// money
expect(formatMXN(123450, 'es')).toBe('$1,234.50 MXN');
// catalog
test('only tequila-category products use the word tequila in name', ...) // every product with legalCategory !== 'tequila' has no /tequila/i in name.es/name.en
test('slugs unique, wholesaleMinQty >= 2, priceWholesale <= priceRetail', ...)
```

- [ ] **Step 2:** Run `npx vitest run tests/unit` → FAIL.
- [ ] **Step 3:** Implement. `products.ts` holds placeholder products drawn from the banners (Blanco/Reposado/Añejo-style destilados in 5 L garrafa and decanter, Licor de Mandarina, Crema de Coco, Crema de Taro, Rosado 750 ml, Barrica 1 L) with `legalCategory: 'destilado_de_agave'` until certification is confirmed, placeholder prices, a `// TODO(owner): real prices` header comment. `formatMXN` uses `Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'})` + `' MXN'` for both locales.
- [ ] **Step 4:** Run tests → PASS.
- [ ] **Step 5: Commit** `feat: catalog, tier pricing, party calculator, utils`.

---

### Task 3: Brand shell — logo, header, footer, locale toggle, WhatsApp FAB, age gate

**Files:**
- Create: `src/components/brand/Logo.tsx`, `Wordmark.tsx`, `src/components/layout/Header.tsx`, `Footer.tsx`, `LocaleToggle.tsx`, `WhatsAppFab.tsx`, `AgeGate.tsx`, `src/app/icon.svg`
- Modify: `src/app/[locale]/layout.tsx`, `messages/*.json`
- Test: `e2e/shell.spec.ts`

**Interfaces:**
- Consumes: `whatsappUrl` (Task 2), tokens/messages (Task 1)
- Produces: `<Logo size?: number />` (SVG: gold ring `#C9A24A` with braided texture, cream-gold face, navy `#1F2A5C` "GS" in a script font path), `<Wordmark />`; `AgeGate` client component reading/writing cookie `gs_age_ok`.

- [ ] **Step 1: Write failing e2e** `e2e/shell.spec.ts`: fresh context on `/es` shows dialog with "¿Eres mayor de 18 años?"; clicking "Sí" hides it and sets cookie `gs_age_ok=1`; reload → no dialog; "No" shows a polite exit message and keeps content hidden. Locale toggle on `/es/productos` goes to `/en/productos`. Footer contains the exact legend and "Morelos #52". WhatsApp FAB href starts with `https://wa.me/523741023424`. At 375 px width there is no horizontal scroll (`document.documentElement.scrollWidth <= 375`).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Header: Logo + wordmark, nav (Historia, Productos, Fiestas, Mayoreo, Distribuidores, Contacto), LocaleToggle (keeps current path), WhatsApp link; mobile hamburger. Footer: address, phone, Facebook link, legal links, legend. Visual reference: `.superpowers/brainstorm/*/content/brand-directions.html` option A.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `feat: brand shell, age gate, locale toggle`.

---

### Task 4: Marketing pages — Home, Historia, Productos (+detail), Mayoreo, Contacto, legal

**Files:**
- Create: `src/app/[locale]/page.tsx` (replace placeholder), `historia/page.tsx`, `productos/page.tsx`, `productos/[slug]/page.tsx`, `mayoreo/page.tsx`, `contacto/page.tsx`, `privacidad/page.tsx`, `terminos/page.tsx`, `src/components/product/ProductCard.tsx`, `AddToOrderButton.tsx` (renders a disabled placeholder until Task 8 wires the cart)
- Modify: `messages/*.json`
- Test: `e2e/pages.spec.ts`

**Interfaces:**
- Consumes: `getProducts`, `getProductBySlug`, `priceLine`, `formatMXN`
- Produces: `PhotoSlot` component (`<PhotoSlot label="Foto: hermanos en el campo" />`) used wherever owner photos/video are pending.

- [ ] **Step 1: Write failing e2e:** for each of `['', '/historia', '/productos', '/mayoreo', '/contacto', '/privacidad', '/terminos']` × `['es','en']`: status 200, exactly one `h1`, `<title>` non-empty and locale-specific. Home has links to `/{locale}/pedido` and `/{locale}/distribuidores`. A product detail page shows retail price and "desde 6: $X" wholesale line. Unknown slug → 404. Home hero shows the exact tagline.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement pages statically (`generateStaticParams` for locales and slugs). Home sections: hero (banner.jpeg, tagline, two CTAs) → family + mariachi teaser → featured products → "Fiestas" warm band (cempasúchil accent, papel-picado divider) → wholesale/distributor split → shipping-to-all-Mexico strip → Facebook reviews/photos strip. Long-reading pages (historia, legal, distribuidores) use the crema light variant. Privacy page text follows LFPDPPP structure (responsable, datos recabados, finalidades, derechos ARCO, contacto) with owner email placeholder.
- [ ] **Step 4:** Run → PASS; `npm run build` shows these routes as static.
- [ ] **Step 5: Commit** `feat: marketing pages`.

---

### Task 5: Database schema and test harness

**Files:**
- Create: `src/lib/db/schema.ts`, `src/lib/db/client.ts`, `src/lib/db/test-db.ts`, `drizzle.config.ts`, `drizzle/*` (generated)
- Test: `tests/unit/db.test.ts`

**Interfaces:**
- Produces (Drizzle tables, all ids `uuid` default random, timestamps `timestamptz` default now):
  - `orders`: `id, number (text unique, 'GS-1001'…), token (text unique, 32-char url-safe random), idempotencyKey (text unique), locale ('es'|'en'), status (orderStatus enum), customerName, phone (normalized), email (nullable), city, state, postalCode, isBusiness (bool), businessName, rfc (nullable), notes, estimateSubtotal (int), shippingCentavos (int nullable), totalCentavos (int nullable), receiptBlobPath (nullable), carrier, trackingNumber (nullable), ipHash, createdAt, updatedAt`
  - `orderItems`: `id, orderId fk, productId, qty, tier, unitPrice, lineTotal`
  - `orderEvents`: `id, orderId fk, type ('created'|'quoted'|'status_changed'|'receipt_uploaded'|'items_edited'), fromStatus, toStatus, actor ('customer'|admin email), data jsonb, createdAt`
  - `leads`: `id, kind ('distribuidor'|'mayoreo'), name, businessName, phone, email, city, state, channels, monthlyVolume, message, locale, status ('nuevo'|'contactado'|'en_negociacion'|'cerrado'|'descartado'), ipHash, createdAt`
  - `availability`: `productId (pk), state ('disponible'|'agotado'|'temporada'), updatedAt`
  - `adminUsers`: `id, email unique, name, passwordHash, createdAt`
  - `orderStatus` enum: `nuevo, cotizado, comprobante_recibido, pagado, enviado, entregado, cancelado`
  - `type DB` (Drizzle instance type); `getDb(): DB` (singleton; Neon serverless driver, except `node-postgres` when `DATABASE_URL` host is `localhost`/`127.0.0.1` so e2e can run against a local PGlite socket); `createTestDb(): Promise<DB>` (PGlite in-memory + run migrations from `drizzle/`)
  - `nextOrderNumber(db: DB): Promise<string>` using a Postgres sequence `order_number_seq` starting at 1001.

- [ ] **Step 1:** `npm i drizzle-orm @neondatabase/serverless pg` and `npm i -D drizzle-kit @electric-sql/pglite @electric-sql/pglite-socket @types/pg`. Add `e2e/global-setup.ts`: start a `PGLiteSocketServer` on port 5499, run migrations, set `DATABASE_URL=postgres://postgres@127.0.0.1:5499/postgres` and `EMAIL_TRANSPORT=memory` for the Playwright `webServer`.
- [ ] **Step 2: Write failing test:** `createTestDb()` then `nextOrderNumber` twice → `'GS-1001'`, `'GS-1002'`; inserting two orders with the same `token` throws.
- [ ] **Step 3:** Run → FAIL. Implement schema, generate migration with `npm run db:generate`.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `feat: database schema and test harness`.

---

### Task 6: Order domain — state machine and service

**Files:**
- Create: `src/lib/orders/status.ts`, `src/lib/orders/service.ts`
- Test: `tests/unit/orders.test.ts`

**Interfaces:**
- Consumes: `DB`, tables, `nextOrderNumber` (Task 5); `estimateOrder`, `normalizeMxPhone` (Task 2)
- Produces:
  - `canTransition(from: OrderStatus, to: OrderStatus): boolean` — allowed: `nuevo→cotizado`, `cotizado→cotizado` (re-quote), `cotizado→comprobante_recibido`, `cotizado→pagado` (owner confirms without upload), `comprobante_recibido→pagado`, `comprobante_recibido→cotizado` (bad receipt), `pagado→enviado`, `enviado→entregado`, any non-terminal → `cancelado`.
  - `type NewOrderInput = { idempotencyKey: string; locale: 'es'|'en'; items: { productId: string; qty: number }[]; customerName: string; phone: string; email?: string; city: string; state: string; postalCode: string; isBusiness: boolean; businessName?: string; rfc?: string; notes?: string; ipHash: string }`
  - `createOrder(db, input): Promise<{ id: string; number: string; token: string; created: boolean }>` — same `idempotencyKey` returns the existing order with `created: false`
  - `quoteOrder(db, orderId, q: { items: { productId: string; qty: number; unitPrice: number }[]; shippingCentavos: number; totalCentavos: number; actor: string }): Promise<void>` — replaces items, logs `items_edited` + `quoted`
  - `attachReceipt(db, token: string, blobPath: string): Promise<void>` — only from `cotizado`
  - `setStatus(db, orderId, to: OrderStatus, opts: { actor: string; carrier?: string; trackingNumber?: string }): Promise<void>` — `enviado` requires carrier + trackingNumber
  - `getOrderByToken(db, token)`, `getOrderById(db, id)` → order with items, or `null`
  - Errors: `OrderError` with `code: 'INVALID_TRANSITION' | 'EMPTY_QUOTE' | 'INVALID_TOTAL' | 'TRACKING_REQUIRED' | 'NOT_FOUND' | 'INVALID_PHONE'`

- [ ] **Step 1: Write failing tests** (PGlite):
  - create → status `nuevo`, number `GS-1001`, 32-char token, items priced via `estimateOrder`, one `created` event.
  - **Review Focus 1:** two `createOrder` calls with the same `idempotencyKey` → one row, second returns `created: false` and same number.
  - Invalid phone → `OrderError('INVALID_PHONE')`.
  - **Review Focus 5:** `quoteOrder` with `items: []` → `EMPTY_QUOTE`; `totalCentavos: 0` → `INVALID_TOTAL`; `setStatus(nuevo→enviado)` → `INVALID_TRANSITION`; in each case `orderEvents` count unchanged.
  - Quote changes qty 6→4 and removes an item → `orderItems` reflects it; events `items_edited`, `quoted`.
  - `attachReceipt` on `nuevo` → `INVALID_TRANSITION`; on `cotizado` → status `comprobante_recibido`.
  - `setStatus(pagado→enviado)` without tracking → `TRACKING_REQUIRED`.
  - Table-driven test over every (from,to) pair for `canTransition`.
- [ ] **Step 2:** Run → FAIL. Implement; each mutation runs in a transaction.
- [ ] **Step 3:** Run → PASS.
- [ ] **Step 4: Commit** `feat: order state machine and service`.

---

### Task 7: Email notifications

**Files:**
- Create: `src/lib/email/transport.ts`, `src/lib/email/notify.ts`, `src/lib/email/templates/{OrderReceived,QuoteReady,ReceiptReceivedOwner,NewOrderOwner,OrderPaid,OrderShipped,NewLeadOwner}.tsx`
- Test: `tests/unit/notify.test.ts`

**Interfaces:**
- Produces:
  - `interface EmailTransport { send(m: { to: string[]; subject: string; react: React.ReactElement }): Promise<void> }`; `resendTransport()`; `memoryTransport(): EmailTransport & { sent: {to:string[];subject:string;html:string}[] }`; `getTransport(): EmailTransport` (memory when `EMAIL_TRANSPORT=memory`, else Resend)
  - `notify(t: EmailTransport)` returning `{ orderReceived(order), newOrderOwner(order), quoteReady(order, bank), receiptReceivedOwner(order), orderPaid(order), orderShipped(order), newLeadOwner(lead) }`. Customer emails use `order.locale`, are skipped silently if `order.email` is null; owner emails are Spanish and go to `OWNER_NOTIFY_EMAILS`. Every customer email includes the status link `${NEXT_PUBLIC_SITE_URL}/${locale}/pedido/${token}` and a WhatsApp link.
  - `type BankDetails = { bankName: string; clabe: string; beneficiary: string }`; `getBankDetails(): BankDetails` from env.

- [ ] **Step 1:** `npm i resend @react-email/components`.
- [ ] **Step 2: Write failing tests** with `memoryTransport`: `quoteReady` for an `en` order → English subject, html contains CLABE, total via `formatMXN`, reference `GS-1001`; `orderReceived` with `email: null` sends nothing; `orderShipped` html contains carrier + tracking number; `newOrderOwner` goes to both owner addresses, Spanish subject `Nuevo pedido GS-1001`.
- [ ] **Step 3:** Run → FAIL. Implement templates in brand colors (noche/oro/crema), logo PNG from `public/brand/`.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `feat: transactional emails`.

---

### Task 8: Order builder, Fiestas calculator, submit action, rate limiting

**Files:**
- Create: `src/components/order/CartProvider.tsx`, `OrderBuilder.tsx`, `PartyCalculator.tsx`, `src/app/[locale]/pedido/page.tsx`, `src/app/[locale]/fiestas/page.tsx`, `src/lib/orders/actions.ts`, `src/lib/security/rate-limit.ts`
- Modify: `AddToOrderButton.tsx` (wire to cart), `[locale]/layout.tsx` (CartProvider), `messages/*.json`
- Test: `tests/unit/rate-limit.test.ts`, `e2e/order.spec.ts`

**Interfaces:**
- Consumes: `createOrder`, `notify`, `estimateOrder`, `suggestForParty`, `whatsappUrl`, availability table
- Produces:
  - Cart in `localStorage` key `gs_cart_v1` = `{ productId, qty }[]` (survives locale switch); `useCart()` → `{ items, add, setQty, remove, clear }`
  - `submitOrder(prev, formData): Promise<{ ok: true; statusUrl: string; whatsappUrl: string } | { ok: false; errors: Record<string,string> }>` server action — Zod-validates, calls `checkBotId()` (`npm i botid`; wrap `next.config.ts` with `withBotId`), applies rate limit, `createOrder`, sends `orderReceived` + `newOrderOwner`, returns URLs. WhatsApp prefill text (ES/EN by locale): `Hola, acabo de hacer el pedido {number} en la página: {lines}. Mi nombre es {name}, envío a {city}, {state}.`
  - `isRateLimited(db, ipHash: string, kind: 'order'|'lead'): Promise<boolean>` — true if ≥ 5 rows with that `ipHash` in the last hour; `hashIp(ip: string): string` (SHA-256 with `ADMIN_SESSION_SECRET` salt).
  - Products with availability `agotado` render "Agotado — pregúntanos por WhatsApp" and can't be added.

- [ ] **Step 1: Write failing unit test** for `isRateLimited`: 4 orders → false, 5 → true, an order 61 minutes old doesn't count.
- [ ] **Step 2: Write failing e2e** `e2e/order.spec.ts` (uses the PGlite socket DB and `EMAIL_TRANSPORT=memory` from Task 5's global setup): add 6 of a product → line shows mayoreo price; Fiestas with 100 guests × 5 h suggests 6 garrafas and "Agregar al pedido" adds them; switch to `/en/pedido` → cart preserved; submit with phone `374 102 3424` → lands on success view with order number and a "Continuar en WhatsApp" link whose `text` contains the number; double-clicking submit creates one order (the client generates the idempotency key once per form mount); empty name → localized error; legend visible on `/pedido` and `/fiestas`.
- [ ] **Step 3:** Run → FAIL. Implement. Success view auto-opens WhatsApp on mobile only after a user tap (no popup blocking).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `feat: order builder, party calculator, order submission`.

---

### Task 9: Order status page and receipt upload

**Files:**
- Create: `src/app/[locale]/pedido/[token]/page.tsx`, `src/components/order/ReceiptUpload.tsx`, `src/lib/storage/receipts.ts`, `src/app/api/receipts/[orderId]/route.ts` (admin-only viewer)
- Test: `tests/unit/receipts.test.ts`, `e2e/status.spec.ts`

**Interfaces:**
- Consumes: `getOrderByToken`, `attachReceipt`, `notify.receiptReceivedOwner`, `getBankDetails`
- Produces:
  - `validateReceipt(file: { type: string; size: number }): { ok: true } | { ok: false; reason: 'TYPE' | 'SIZE' }`
  - `storeReceipt(orderNumber: string, file: File): Promise<string>` (Vercel Blob `put` with `access: 'private'`, path `receipts/{number}-{timestamp}.{ext}`; `npm i @vercel/blob`)
  - `uploadReceipt(token, formData)` server action → validate, store, `attachReceipt`, notify owner.

- [ ] **Step 1: Write failing tests:**
  - **Review Focus 4 (unit):** `validateReceipt({type:'image/heic',size:3e6})` ok; `{type:'application/pdf',size:12e6}` → `SIZE`; `{type:'text/html',...}` → `TYPE`.
  - **Review Focus 3 (e2e):** `/es/pedido/not-a-real-token` → 404 and page doesn't contain "GS-"; a `nuevo` order's page shows timeline + "Te enviaremos tu cotización por WhatsApp" and does **not** contain the CLABE; after `quoteOrder` it shows total, bank, CLABE, beneficiary, reference and the upload control; uploading a 12 MB PDF shows the localized size error and status stays `cotizado`; uploading a PNG → status `comprobante_recibido`; `enviado` shows carrier + tracking. Page has `<meta name="robots" content="noindex">`.
- [ ] **Step 2:** Run → FAIL. Implement (order data read inside `<Suspense>` per cacheComponents).
- [ ] **Step 3:** Run → PASS.
- [ ] **Step 4: Commit** `feat: order status page and receipt upload`.

---

### Task 10: Distributor and wholesale leads

**Files:**
- Create: `src/app/[locale]/distribuidores/page.tsx`, `src/components/leads/LeadForm.tsx`, `src/lib/leads/service.ts`, `src/lib/leads/actions.ts`
- Modify: `mayoreo/page.tsx` (embed `LeadForm kind="mayoreo"`), `messages/*.json`
- Test: `tests/unit/leads.test.ts`, `e2e/leads.spec.ts`

**Interfaces:**
- Produces: `createLead(db, input: { kind: 'distribuidor'|'mayoreo'; name: string; businessName?: string; phone: string; email?: string; city: string; state: string; channels?: string; monthlyVolume?: string; message?: string; locale: 'es'|'en'; ipHash: string }): Promise<{ id: string }>`; `setLeadStatus(db, id, status)`; `submitLead(prev, formData)` action (Zod, botid, `isRateLimited(...,'lead')`, `notify.newLeadOwner`).

- [ ] **Step 1: Write failing tests:** unit — lead saved with status `nuevo`, phone normalized, invalid phone rejected. e2e — distributor form submit in `/en` shows English thank-you and offers a WhatsApp link; page explains why partner (family producer, direct from Tequila, ships all Mexico) and never shows distributor prices.
- [ ] **Step 2:** Run → FAIL. Implement.
- [ ] **Step 3:** Run → PASS.
- [ ] **Step 4: Commit** `feat: distributor and wholesale leads`.

---

### Task 11: Owner admin

**Files:**
- Create: `src/lib/admin/auth.ts`, `src/lib/admin/actions.ts`, `src/app/admin/login/page.tsx`, `src/app/admin/layout.tsx`, `src/app/admin/page.tsx` (orders list), `src/app/admin/pedidos/[id]/page.tsx`, `src/app/admin/leads/page.tsx`, `src/app/admin/productos/page.tsx` (availability), `scripts/create-admin.ts`
- Modify: `src/proxy.ts` (redirect unauthenticated `/admin/*` except `/admin/login` to login)
- Test: `tests/unit/admin-auth.test.ts`, `e2e/admin.spec.ts`

**Interfaces:**
- Consumes: order service (Task 6), `notify` (Task 7), leads service (Task 10), `whatsappUrl`
- Produces:
  - `verifyLogin(db, email, password): Promise<{ id: string; email: string } | null>` (bcryptjs); `createSession(user): Promise<string>` / `readSession(cookieValue): Promise<{ email: string } | null>` (jose HS256, cookie `gs_admin`, httpOnly, secure, sameSite lax, 30 days); `requireAdmin(): Promise<{ email: string }>` for server actions.
  - Actions: `adminQuote(orderId, formData)` → `quoteOrder` + `notify.quoteReady`; `adminSetStatus(orderId, to, formData)` → `setStatus` + `orderPaid`/`orderShipped` notify; `adminSetAvailability(productId, state)`; `adminSetLeadStatus(id, status)`.
  - `npm run create-admin -- email@x.com "Nombre"` prompts for password, inserts hashed user.

- [ ] **Step 1:** `npm i jose bcryptjs` and `npm i -D @types/bcryptjs tsx`.
- [ ] **Step 2: Write failing tests:** unit — wrong password → null; tampered session cookie → null; session expiry honoured. e2e (375 px viewport) — `/admin` unauthenticated → `/admin/login`; login → list filtered by status tabs (Nuevos, Cotizados, Comprobante, Pagados, Enviados) with newest first; open order → edit qty, set shipping, total → "Enviar cotización" → status `cotizado` and a "Mandar por WhatsApp" button whose wa.me link targets the **customer's** phone with total + CLABE + reference; "Ver comprobante" opens the receipt via `/api/receipts/[orderId]` (403 without session); "Marcar pagado" → "Marcar enviado" requires carrier + tracking; marking a product `agotado` makes it un-addable on `/es/productos`; lead status change persists. Server actions called without a session throw.
- [ ] **Step 3:** Run → FAIL. Implement (Spanish UI, large tap targets, works one-handed).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `feat: owner admin`.

---

### Task 12: SEO, analytics, consent, Historia story polish

**Files:**
- Create: `src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/seo/jsonld.ts`, `src/lib/analytics/events.ts`, `src/components/layout/ConsentBanner.tsx`, `src/app/[locale]/opengraph-image.tsx`
- Modify: every page's `generateMetadata` (title, description, `alternates.languages` for es/en, canonical), `src/app/layout.tsx` (Vercel Analytics, GA4 + Meta Pixel loaded only after consent), `messages/*.json`
- Test: `tests/unit/jsonld.test.ts`, `tests/unit/events.test.ts`, `e2e/seo.spec.ts`

**Interfaces:**
- Produces:
  - `organizationJsonLd()`, `localBusinessJsonLd()` (address, phone `+52 374 102 3424`, geo Tequila), `productJsonLd(p: Product, locale)` — `category` from `legalCategory`, never "Tequila" unless `legalCategory === 'tequila'`.
  - `type AnalyticsEvent = 'age_gate_pass' | 'party_calc_used' | 'order_started' | 'order_submitted' | 'whatsapp_click' | 'lead_submitted' | 'receipt_uploaded' | 'locale_switch'`; `track(e: AnalyticsEvent, props?: Record<string, string | number>)` — sends to Vercel Analytics always and to GA4/Pixel only when consent cookie `gs_consent=all`.
  - `npm i @vercel/analytics`.

- [ ] **Step 1: Write failing tests:** unit — `productJsonLd` for a `destilado_de_agave` product has no "tequila" in `category`/`name`; `track` with no consent doesn't call `gtag`. e2e — `/sitemap.xml` lists every page in both locales with `xhtml:link` alternates and excludes `/admin` and `/pedido/`; `robots.txt` disallows `/admin` and `/es/pedido/`, `/en/pedido/`; each marketing page has `link[rel=alternate][hreflang=es|en]`; consent banner appears, "Solo necesarias" stores `gs_consent=essential` and GA script is absent; `track` calls are wired at each event site listed in the type.
- [ ] **Step 2:** Run → FAIL. Implement.
- [ ] **Step 3:** Run → PASS. Run full suite `npm test && npm run e2e && npm run build && npm run lint` → all green.
- [ ] **Step 4: Commit** `feat: SEO, analytics, consent`.

---

### Task 13: Deploy readiness

**Files:**
- Create: `README.md` (replace starter: setup, env vars, scripts, how owners use admin, content TODO list from spec §10), `docs/owner-guide-es.md` (one page, Spanish: cómo cotizar, marcar pagado/enviado, marcar agotado)
- Modify: `.env.example`

- [ ] **Step 1:** Verify `npm run build` with only `.env.example` placeholder values fails fast with a clear message for missing required env (add a `src/lib/env.ts` Zod check; unit test: missing `BANK_CLABE` → throws naming it).
- [ ] **Step 2:** Write README + owner guide.
- [ ] **Step 3:** Run full suite → green.
- [ ] **Step 4: Commit** `docs: setup and owner guide`. (Vercel project link, Neon provisioning, domain and GitHub push happen with the user — not in this plan.)
