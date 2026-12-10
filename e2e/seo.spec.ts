import { test, expect } from './fixtures';

test('sitemap lists public pages in both languages and hides private ones', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  for (const path of ['', '/historia', '/productos', '/fiestas', '/mayoreo', '/distribuidores', '/contacto', '/productos/blanco-garrafa-5l']) {
    expect(xml).toContain(`/es${path}</loc>`);
    expect(xml).toContain(`/en${path}</loc>`);
  }
  expect(xml).toContain('hreflang="en"');
  expect(xml).not.toContain('/admin');
  expect(xml).not.toContain('/pedido');
});

test('robots.txt keeps crawlers out of admin and order pages', async ({ request }) => {
  const txt = await (await request.get('/robots.txt')).text();
  expect(txt).toContain('Disallow: /admin');
  expect(txt).toContain('Disallow: /es/pedido');
  expect(txt).toContain('Disallow: /en/pedido');
  expect(txt).toContain('Sitemap:');
});

for (const path of ['', '/historia', '/productos/reposado-garrafa-5l']) {
  test(`/es${path} has hreflang alternates and a canonical`, async ({ page }) => {
    await page.goto(`/es${path}`);
    await expect(page.locator('link[rel=alternate][hreflang=es]')).toHaveAttribute('href', new RegExp(`/es${path}$`));
    await expect(page.locator('link[rel=alternate][hreflang=en]')).toHaveAttribute('href', new RegExp(`/en${path}$`));
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new RegExp(`/es${path}$`));
  });
}

test('home has LocalBusiness structured data; product page has Product', async ({ page }) => {
  await page.goto('/es');
  const home = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
  expect(home).toContain('"LocalBusiness"');
  await page.goto('/es/productos/reposado-garrafa-5l');
  const prod = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
  expect(prod).toContain('"Product"');
  expect(prod).toContain('"MXN"');
});

test('consent banner: "Solo necesarias" stores the choice and loads no GA', async ({ page, context }) => {
  await context.clearCookies({ name: 'gs_consent' });
  await page.goto('/es');
  const banner = page.getByRole('region', { name: 'Cookies' });
  await expect(banner).toBeVisible();
  await banner.getByRole('button', { name: 'Solo necesarias' }).click();
  await expect(banner).toBeHidden();
  const consent = (await context.cookies()).find((c) => c.name === 'gs_consent');
  expect(consent?.value).toBe('essential');
  await page.reload();
  await expect(page.getByRole('region', { name: 'Cookies' })).toHaveCount(0);
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
});

test('open graph image is set', async ({ page }) => {
  await page.goto('/es');
  await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', /\/brand\/hero\.jpg$/);
  await expect(page.getByRole('img', { name: /Reposado, Rosado y Añejo/ })).toBeVisible();
});
