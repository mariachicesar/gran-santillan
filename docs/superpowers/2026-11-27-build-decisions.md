# Build decisions (v1)

Calls made during implementation where the plan or spec left a choice, each with what it costs if wrong. Source: the build ledger, 2026-11-27.

## Decisions

- **Pre-flight** — e2e helper sets gs_age_ok cookie in storageState so non-shell specs skip the gate — avoids repeating clicks — cost if wrong: none
- **Task 1** — git init + initial commit done on main before branching to feat/website-v1 (new repo, nothing to protect) — cost if wrong: none
- **Task 1** — brand images copied (not moved) into public/brand so the workspace originals stay — cost: none
- **Task 1** — e2e routing test pins browser locale es-MX (Playwright default is en-US) — cost: none
- **Task 2** — whatsappUrl takes optional 'to' number (default store number) so admin can message customers in Task 11 — cost: none
- **Task 2** — normalizeMxPhone also accepts old 521+10 mobile prefix — cost: none
- **Task 3** — locale-toggle e2e checks /es→/en (productos page doesn't exist until Task 4; Task 4 spec re-checks on /productos) — cost: none
- **Task 3** — age gate is client-only (server snapshot = ok) because pages are static; "No" hides main/header/footer via html[data-age-denied] — cost: crawlers/no-JS users never see the gate (acceptable; it's a courtesy gate)
- **Task 3** — footer shows no year (new Date() in a prerendered server component conflicts with cacheComponents) — cost: none
- **Task 4** — unknown product slug is a soft 404 (200 + noindex + branded not-found page) — cacheComponents forbids dynamicParams=false and the stream has started — cost: crawlers see 200 for bad slugs; noindex keeps them out of search
- **Task 4** — legal page bodies live in src/content/legal.ts (not messages) — long prose, placeholder contact email — cost: none
- **Task 5** — getDb() is async (dynamic driver import keeps pg out of the Neon bundle) — later tasks await getDb() — cost: none
- **Task 5** — order_items.tier allows 'manual' for owner-edited quote lines — cost: none
- **Task 5** — PGlite socket e2e global-setup deferred to Task 8 (first e2e needing a DB) — cost: none
- **Task 6** — added OrderError 'EMPTY_ORDER' for an empty cart (plan had none) — cost: none
- **Task 6** — moving to 'cotizado' only via quoteOrder (setStatus rejects it) so every quote carries items+total; bad-receipt rollback = re-quote — cost: none
- **Task 6** — quoted lines stored with tier 'manual' — cost: analytics must treat manual as owner-set price
- **Task 7** — one parametrized BrandEmail template + per-locale copy table instead of 7 template files (DRY) — cost: none
- **Task 7** — notify.* swallow+log transport errors so email outages never break ordering — cost: a lost email is only visible in logs; admin list remains source of truth
- **Task 7** — notify takes a plain NotifyOrder shape (not the DB row) — cost: none
- **Task 8** — availability reaches the client via /api/availability (dynamic, s-maxage=30) instead of DB reads in static pages — keeps marketing pages prerendered without a DB at build — cost: up to ~30s lag before "agotado" shows; submit re-checks authoritatively
- **Task 8** — idempotency key created on first submit (crypto.randomUUID during prerender is rejected by cacheComponents) and reused for retries — cost: none
- **Task 8** — rate limit skipped when the idempotency key already exists, so a double tap never counts — cost: none
- **Task 8** — BotID check only when VERCEL=1 (no verdicts outside Vercel) — cost: no bot protection on non-Vercel hosts
- **Task 8** — e2e DB = PGlite socket started by e2e/serve.mjs (webServer) instead of Playwright globalSetup (ordering with webServer) — cost: none
- **Task 8** — analytics track() stub created now; Task 12 implements delivery — cost: none
- **Task 8** — header shows cart count badge (not in plan) — helps party buyers — cost: none
- **Task 8** — vitest timeouts raised to 30s (parallel PGlite startup) — cost: none
- **Task 9** — receipt limit is 4 MB, not the spec's 10 MB — Vercel caps function request bodies at 4.5 MB; large JPEG/PNG/WebP photos are shrunk in the browser to ≤2000px JPEG first — cost: a PDF over 4 MB is refused (message suggests a screenshot or WhatsApp)
- **Task 9** — receipts stored in a git-ignored .receipts/ folder when BLOB_READ_WRITE_TOKEN is absent (dev/e2e) — cost: none in production
- **Task 9** — admin receipt viewer route moved to Task 11 (needs admin session) — cost: none
- **Task 9** — LocaleToggle wrapped in Suspense (usePathname is request data on dynamic routes); fallback links to the other locale's home — cost: on dynamic pages the toggle may briefly point at home before hydrating
- **Task 10** — createLead returns { id, lead } (lead row passed to notify) — cost: none
- **Task 10** — lead form reuses order validation's fieldErrors; error keys live in the 'lead' namespace — cost: none
- **Task 11** — JWT helpers split into lib/admin/jwt.ts so the proxy doesn't bundle bcrypt/DB; proxy check is optimistic, pages/actions re-verify — cost: none
- **Task 11** — quote total is computed (items + shipping) on server, not typed by the owner — prevents mismatched totals — cost: owner can't round a total without adjusting a price
- **Task 11** — admin can cancel from any non-terminal status (confirm dialog) — cost: none
- **Task 11** — "server actions without a session throw" is covered by requireAdmin() in every admin action + e2e 403 on the receipt route, not a separate unit test (cookies() needs a request) — cost: low
- **Task 11** — login has no attempt throttling beyond bcrypt cost — cost: brute-force risk on weak passwords; create-admin enforces ≥10 chars
- **Task 12** — Open Graph image is the existing banner.jpeg (not a generated opengraph-image route) — real brand art, zero runtime cost — cost: banner text says "Tequila"; swap when certification status is known
- **Task 12** — e2e fixture pre-answers the cookie banner (gs_consent=essential); the consent spec clears it — cost: none
- **Task 12** — Vercel Analytics is always on (cookieless); GA4/Pixel scripts load only after "Aceptar todas" — cost: none
- **Task 12** — home JSON-LD includes LocalBusiness + Organization; product JSON-LD uses retail price and InStock (availability from DB not reflected) — cost: sold-out products still say InStock in structured data
- **Task 13** — env check runs at server start via instrumentation.ts (not at build) so CI/e2e builds don't need secrets — cost: a misconfigured deploy fails on first request/boot rather than at build
- **Final** — HEIC over 4 MB is still refused (browsers can't re-encode HEIC) with the 'try a screenshot' message — cost: rare 48MP iPhone originals must be screenshotted or sent on WhatsApp
- **Final** — reviewer's "unavailable on retry" minor was fixed inside the duplicate-order fix (existing key answered first) — cost: none

## Fixed after the final review

- lost response → duplicate order (key in sessionStorage bound to cart; action wrapped; existing key answered before availability; [locale]/error.tsx) — e2e 'a lost response then a retry creates one order' + 'a lost response, a reload and a resubmit…' RED→GREEN, order suite 9/9
- (found during fix) forms cleared all typed fields after any error (React form-action reset) — order and lead forms submit via onSubmit+startTransition — e2e lead 'invalid phone…' value assertions RED→GREEN, leads 4/4
- HEIC rejected when browser type is ''/octet-stream (extension fallback) + server sniffs magic bytes and stores the sniffed type — unit receipts 11 new RED→GREEN; e2e 'a web page disguised as a PNG is refused' RED→GREEN ('HEIC photo whose browser type is blank' passed once rules were rebuilt)
- receipts served inline same-origin without sandbox — nosniff + CSP sandbox — e2e 'receipts are served sandboxed…' RED→GREEN, status+admin 15/15
- expired admin session crashed actions — requireAdmin redirects to /admin/login; admin/error.tsx + not-found.tsx — e2e 'an expired session sends the owner back to login…' RED→GREEN, suite unit 138/138, e2e 67/67

## Deferred minor issues

- bad order-status token is a soft 404 (200 + noindex), per Task 4 ruling
- admin nav and "Salir" show on the login page
- adminSetLeadStatus/adminSetAvailability don't validate uuid or catch DB errors
- no upper bound on quote unit price (int4 overflow on typo → generic error)
- rate limit 5/hour per IP may hit customers sharing a carrier IP (CGNAT)
- admin sessions can't be revoked except by rotating ADMIN_SESSION_SECRET (30-day JWT)
- crafted requests can submit duplicate productIds in one order
- order emails are sent before the response (could use after())
