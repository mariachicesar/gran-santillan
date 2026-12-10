import { test, expect } from './fixtures';
import { query } from './db';

test('distributor page sells the partnership and never shows distributor prices', async ({ page }) => {
  await page.goto('/es/distribuidores');
  await expect(page.locator('h1')).toBeVisible();
  const main = page.locator('main');
  await expect(main).toContainText('Tequila');
  await expect(main).toContainText('todo México');
  await expect(main).not.toContainText('MXN');
});

test('English distributor form submits and thanks in English', async ({ page }) => {
  await page.goto('/en/distribuidores');
  await page.getByLabel('Your name').fill('Jordan Lee');
  await page.getByLabel('Business name').fill('Lee Imports');
  await page.getByRole('textbox', { name: /^WhatsApp/ }).fill('33 1234 5678');
  await page.getByRole('textbox', { name: 'City', exact: true }).fill('Tepic');
  await page.locator('select[name=state]').selectOption('Nayarit');
  await page.getByLabel('Expected monthly volume').fill('40 jugs');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText('Thank you, Jordan')).toBeVisible();
  await expect(page.getByRole('link', { name: /WhatsApp/ }).first()).toHaveAttribute('href', /wa\.me\/523311270372/);
  const rows = await query<{ kind: string; status: string; locale: string }>(
    "select kind, status, locale from leads where name = 'Jordan Lee'",
  );
  expect(rows).toEqual([{ kind: 'distribuidor', status: 'nuevo', locale: 'en' }]);
});

test('invalid phone shows a Spanish error', async ({ page }) => {
  await page.goto('/es/distribuidores');
  await page.getByLabel('Tu nombre').fill('Ana');
  await page.getByRole('textbox', { name: /^WhatsApp/ }).fill('123');
  await page.getByRole('textbox', { name: 'Ciudad', exact: true }).fill('Tepic');
  await page.locator('select[name=state]').selectOption('Nayarit');
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByText('Escribe un WhatsApp de 10 dígitos')).toBeVisible();
  // What the visitor typed survives the error.
  await expect(page.getByLabel('Tu nombre')).toHaveValue('Ana');
  await expect(page.locator('select[name=state]')).toHaveValue('Nayarit');
});

test('wholesale page has a wholesale lead form', async ({ page }) => {
  await page.goto('/es/mayoreo');
  await page.getByLabel('Tu nombre').fill('Bar La Cantina');
  await page.getByRole('textbox', { name: /^WhatsApp/ }).fill('3312345678');
  await page.getByRole('textbox', { name: 'Ciudad', exact: true }).fill('Guadalajara');
  await page.locator('select[name=state]').selectOption('Jalisco');
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByText('Gracias, Bar La Cantina')).toBeVisible();
  const rows = await query<{ kind: string }>("select kind from leads where name = 'Bar La Cantina'");
  expect(rows).toEqual([{ kind: 'mayoreo' }]);
});
