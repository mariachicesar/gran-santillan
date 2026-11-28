import { test, expect } from './fixtures';

const PAGES = ['', '/historia', '/productos', '/mayoreo', '/contacto', '/privacidad', '/terminos'];

for (const locale of ['es', 'en'] as const) {
  for (const path of PAGES) {
    test(`/${locale}${path} renders with one h1 and a localized title`, async ({ page }) => {
      const res = await page.goto(`/${locale}${path}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(5);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
    });
  }
}

test('titles differ between locales', async ({ page }) => {
  await page.goto('/es/historia');
  const es = await page.title();
  await page.goto('/en/historia');
  expect(await page.title()).not.toBe(es);
});

test('home hero shows the tagline and both paths', async ({ page }) => {
  await page.goto('/es');
  await expect(page.locator('h1')).toContainText('Hecho por familia. Aprobado por mariachi.');
  await expect(page.locator('main a[href="/es/pedido"]').first()).toBeVisible();
  await expect(page.locator('main a[href="/es/distribuidores"]').first()).toBeVisible();
});

test('product detail shows retail and wholesale prices', async ({ page }) => {
  await page.goto('/es/productos/blanco-garrafa-5l');
  await expect(page.getByTestId('price-retail')).toContainText('$900.00 MXN');
  await expect(page.getByTestId('price-wholesale')).toContainText('6');
  await expect(page.getByTestId('price-wholesale')).toContainText('$780.00 MXN');
  await expect(page.locator('main')).toContainText('El abuso en el consumo de este producto es nocivo para la salud.');
});

// With cacheComponents the response is already streaming, so Next keeps 200 and
// marks the page noindex (a "soft 404"). See next/dist/docs .../not-found.md.
test('unknown product slug shows the not-found page and is noindex', async ({ page }) => {
  await page.goto('/es/productos/no-existe');
  await expect(page.getByTestId('not-found')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('locale toggle keeps the products page', async ({ page }) => {
  await page.goto('/es/productos');
  await page.getByRole('link', { name: 'English' }).first().click();
  await expect(page).toHaveURL(/\/en\/productos$/);
});

test('no page calls a non-certified product "tequila" in a product name', async ({ page }) => {
  await page.goto('/es/productos');
  const names = await page.getByTestId('product-name').allTextContents();
  expect(names.length).toBeGreaterThan(0);
  for (const n of names) expect(n).not.toMatch(/tequila/i);
});
