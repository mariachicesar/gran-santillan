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
  await page.goto('/es/productos/reposado-750');
  await expect(page.getByTestId('price-retail')).toContainText('$300.00 MXN');
  await expect(page.getByTestId('price-wholesale')).toContainText('12');
  await expect(page.getByTestId('price-wholesale')).toContainText('$280.00 MXN');
  await expect(page.locator('main')).toContainText('34% Alc. Vol.');
  await expect(page.getByRole('img', { name: /Reposado El Gran Santillán/ })).toBeVisible();
  await expect(page.locator('main')).toContainText('El abuso en el consumo de este producto es nocivo para la salud.');
});

test('a garrafa shows its case price', async ({ page }) => {
  await page.goto('/es/productos/blanco-garrafa-5l');
  await expect(page.getByTestId('price-wholesale')).toContainText('$350.00 MXN c/u · se vende por caja de 6');
  await expect(page.getByTestId('price-retail')).toHaveCount(0);
});

test('a product without a confirmed price sends people to WhatsApp instead of the cart', async ({ page }) => {
  await page.goto('/es/productos/licor-de-coco');
  await expect(page.getByTestId('price-tbd')).toContainText('Precio por confirmar');
  await expect(page.getByRole('button', { name: 'Agregar al pedido' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Pregúntanos el precio por WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\//);
});

test('English product page has English copy and alt text', async ({ page }) => {
  await page.goto('/en/productos/crema-de-pistache');
  await expect(page.getByTestId('product-name')).toHaveText('Pistachio Cream Liqueur');
  await expect(page.getByTestId('price-tbd')).toContainText('Price to be confirmed');
  await expect(page.getByRole('img', { name: /375 ml bottle of El Gran Santillán Pistachio/ })).toBeVisible();
});

test('the products page lists every line and never says tequila in a product name', async ({ page }) => {
  await page.goto('/es/productos');
  for (const h of ['Destilados de agave', 'Garrafas 5 L', 'Licores', 'Cremas', 'Especiales']) {
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
  }
  const names = await page.getByTestId('product-name').allTextContents();
  expect(names).toHaveLength(24);
  for (const n of names) expect(n).not.toMatch(/tequila/i);
});

test('old placeholder products are gone from the site', async ({ page }) => {
  await page.goto('/es/productos/crema-de-taro');
  await expect(page.getByTestId('not-found')).toBeVisible();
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
