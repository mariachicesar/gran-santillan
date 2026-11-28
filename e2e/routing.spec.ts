import { test, expect } from '@playwright/test';

test.use({ locale: 'es-MX' });

test('/ redirects to /es by default', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/es$/);
});

test('/ redirects to /en for English browsers', async ({ browser }) => {
  const ctx = await browser.newContext({ locale: 'en-US' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page).toHaveURL(/\/en$/);
  await ctx.close();
});

for (const locale of ['es', 'en']) {
  test(`/${locale} sets html lang=${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
  });
}
