import { test, expect } from '@playwright/test';

test.use({ locale: 'es-MX' });

test.describe('age gate', () => {
  test('asks once, remembers the answer', async ({ page, context }) => {
    await page.goto('/es');
    const gate = page.getByRole('dialog', { name: '¿Eres mayor de 18 años?' });
    await expect(gate).toBeVisible();
    await gate.getByRole('button', { name: /Sí/ }).click();
    await expect(gate).toBeHidden();
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'gs_age_ok')?.value).toBe('1');
    await page.reload();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('"No" shows a polite exit and keeps content hidden', async ({ page }) => {
    await page.goto('/es');
    await page.getByRole('button', { name: 'No', exact: true }).click();
    await expect(page.getByText('Vuelve cuando tengas 18 años')).toBeVisible();
    await expect(page.locator('main')).toBeHidden();
  });
});

test.describe('shell', () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: 'gs_age_ok', value: '1', url: baseURL! }]);
  });

  test('locale toggle keeps the current page', async ({ page }) => {
    // /productos is built in Task 4; its pages spec re-checks the toggle there.
    await page.goto('/es');
    await page.getByRole('link', { name: 'English' }).first().click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('footer has legend and address', async ({ page }) => {
    await page.goto('/es');
    const footer = page.locator('footer');
    await expect(footer).toContainText('El abuso en el consumo de este producto es nocivo para la salud.');
    await expect(footer).toContainText('Morelos #52');
  });

  test('floating WhatsApp button points at the store number', async ({ page }) => {
    await page.goto('/es');
    const fab = page.getByTestId('whatsapp-fab');
    await expect(fab).toHaveAttribute('href', /^https:\/\/wa\.me\/523741023424/);
  });

  test('no horizontal scroll on a phone', async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, locale: 'es-MX' });
    await ctx.addCookies([{ name: 'gs_age_ok', value: '1', url: baseURL! }]);
    const page = await ctx.newPage();
    await page.goto('/es');
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(375);
    await ctx.close();
  });
});
