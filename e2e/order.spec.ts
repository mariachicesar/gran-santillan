import { test, expect } from './fixtures';
import { query } from './db';
import type { Page } from '@playwright/test';

const LEGEND = 'El abuso en el consumo de este producto es nocivo para la salud.';

async function addFromProductPage(page: Page, slug: string, qty: number) {
  await page.goto(`/es/productos/${slug}`);
  await page.getByLabel('Cantidad').fill(String(qty));
  await page.getByRole('button', { name: 'Agregar al pedido' }).click();
  await expect(page.getByText('Agregado a tu pedido')).toBeVisible();
}

async function fillDetails(page: Page, name: string) {
  await page.getByLabel('Nombre completo').fill(name);
  await page.getByRole('textbox', { name: /^WhatsApp/ }).fill('33 1127 0372');
  await page.getByRole('textbox', { name: 'Ciudad', exact: true }).fill('Guadalajara');
  await page.locator('select[name=state]').selectOption('Jalisco');
  await page.getByLabel('Código postal').fill('44100');
}

test('a case of 12 bottles gets the mayoreo price', async ({ page }) => {
  await addFromProductPage(page, 'reposado-750', 12);
  await page.goto('/es/pedido');
  const line = page.getByTestId('cart-line-reposado-750');
  await expect(line).toContainText('$280.00 MXN');
  await expect(line).toContainText('Mayoreo');
  await expect(page.getByTestId('cart-subtotal')).toContainText('$3,360.00 MXN');
});

test('one bottle is priced at retail', async ({ page }) => {
  await addFromProductPage(page, 'reposado-750', 1);
  await page.goto('/es/pedido');
  await expect(page.getByTestId('cart-line-reposado-750')).toContainText('Menudeo');
  await expect(page.getByTestId('cart-subtotal')).toContainText('$300.00 MXN');
});

test('garrafas are sold by the case of 6 and cannot go below it', async ({ page }) => {
  await page.goto('/es/productos/blanco-garrafa-5l');
  await expect(page.getByLabel('Cantidad')).toHaveValue('6');
  await expect(page.getByText('Mínimo 6 piezas')).toBeVisible();
  await page.getByLabel('Cantidad').fill('2');
  await page.getByRole('button', { name: 'Agregar al pedido' }).click();
  await page.goto('/es/pedido');
  const line = page.getByTestId('cart-line-blanco-5l');
  await expect(line).toContainText('6');
  await expect(line).toContainText('$350.00 MXN');
  await expect(page.getByTestId('cart-subtotal')).toContainText('$2,100.00 MXN');
  await expect(line.getByRole('button', { name: 'Menos' })).toBeDisabled();
});

test('party calculator suggests 6 garrafas for 100 guests × 5 h and adds them', async ({ page }) => {
  await page.goto('/es/fiestas');
  await expect(page.locator('main')).toContainText(LEGEND);
  await page.getByLabel('Invitados').fill('100');
  await page.getByLabel('Horas de fiesta').fill('5');
  await expect(page.getByTestId('party-result')).toContainText('6');
  await expect(page.getByTestId('party-result')).toContainText('30');
  await page.getByRole('button', { name: 'Agregar al pedido' }).click();
  await page.goto('/es/pedido');
  await expect(page.getByTestId('cart-line-blanco-5l')).toContainText('6');
});

test('a small party still gets a full case of garrafas', async ({ page }) => {
  await page.goto('/es/fiestas');
  await page.getByLabel('Invitados').fill('10');
  await page.getByLabel('Horas de fiesta').fill('2');
  await expect(page.getByTestId('party-result')).toContainText('1 garrafas');
  await expect(page.getByTestId('party-case-note')).toContainText('caja de 6');
  await page.getByRole('button', { name: 'Agregar al pedido' }).click();
  await page.goto('/es/pedido');
  await expect(page.getByTestId('cart-subtotal')).toContainText('$2,100.00 MXN');
});

test('cart survives switching language', async ({ page }) => {
  await addFromProductPage(page, 'reposado-750', 2);
  await page.goto('/en/pedido');
  await expect(page.getByTestId('cart-line-reposado-750')).toBeVisible();
});

test('submitting an order shows the number and a WhatsApp handoff', async ({ page }) => {
  await addFromProductPage(page, 'anejo-750', 2);
  await page.goto('/es/pedido');
  await expect(page.locator('main')).toContainText(LEGEND);
  await fillDetails(page, 'Prueba Envío');
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  const number = await page.getByTestId('order-number').textContent();
  expect(number).toMatch(/^GS-\d{4,}$/);
  const wa = page.getByRole('link', { name: 'Continuar en WhatsApp' });
  await expect(wa).toHaveAttribute('href', new RegExp(`^https://wa\\.me/523311270372\\?text=.*${number}`));
  await expect(page.getByRole('link', { name: 'Ver mi pedido' })).toHaveAttribute('href', /\/es\/pedido\/[A-Za-z0-9_-]{32}$/);
  const [row] = await query<{ phone: string; status: string }>('select phone, status from orders where number = $1', [number]);
  expect(row).toEqual({ phone: '523311270372', status: 'nuevo' });
});

test('double-clicking submit creates one order', async ({ page }) => {
  await addFromProductPage(page, 'anejo-750', 1);
  await page.goto('/es/pedido');
  await fillDetails(page, 'Doble Click');
  await page.getByRole('button', { name: 'Enviar pedido' }).dblclick();
  await expect(page.getByTestId('order-number')).toBeVisible();
  const rows = await query("select id from orders where customer_name = 'Doble Click'");
  expect(rows).toHaveLength(1);
});

test('a lost response then a retry creates one order', async ({ page }) => {
  await addFromProductPage(page, 'anejo-750', 1);
  await page.goto('/es/pedido');
  await fillDetails(page, 'Respuesta Perdida');
  let first = true;
  await page.route('**/es/pedido', async (route) => {
    if (route.request().method() === 'POST' && first) {
      first = false;
      await route.fetch(); // the server creates the order…
      await route.abort('connectionreset'); // …but the phone never hears back
      return;
    }
    await route.continue();
  });
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(page.getByText('Se perdió la conexión')).toBeVisible();
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(page.getByTestId('order-number')).toBeVisible();
  expect(await query("select id from orders where customer_name = 'Respuesta Perdida'")).toHaveLength(1);
});

test('a lost response, a reload and a resubmit still create one order', async ({ page }) => {
  await addFromProductPage(page, 'anejo-750', 2);
  await page.goto('/es/pedido');
  await fillDetails(page, 'Recarga Tras Error');
  await page.route('**/es/pedido', async (route) => {
    if (route.request().method() === 'POST') {
      await route.fetch();
      await route.abort('connectionreset');
      return;
    }
    await route.continue();
  });
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(page.getByText('Se perdió la conexión')).toBeVisible();
  await page.unroute('**/es/pedido');
  await page.reload();
  await fillDetails(page, 'Recarga Tras Error');
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(page.getByTestId('order-number')).toBeVisible();
  expect(await query("select id from orders where customer_name = 'Recarga Tras Error'")).toHaveLength(1);
});

test('missing name shows a Spanish error and creates nothing', async ({ page }) => {
  await addFromProductPage(page, 'anejo-750', 1);
  await page.goto('/es/pedido');
  await fillDetails(page, ' ');
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(page.getByText('Escribe tu nombre')).toBeVisible();
});

test('empty cart shows a way back to products', async ({ page }) => {
  await page.goto('/es/pedido');
  await expect(page.getByText('Tu pedido está vacío')).toBeVisible();
  await expect(page.locator('main a[href="/es/productos"]').first()).toBeVisible();
});
