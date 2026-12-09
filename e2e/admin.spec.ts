import bcrypt from 'bcryptjs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from './fixtures';
import { query, seedOrder } from './db';
import type { Page } from '@playwright/test';

test.use({ viewport: { width: 375, height: 812 } });

const EMAIL = 'hermano@gs.mx';
const PASSWORD = 'agave-azul-2026';

test.beforeAll(async () => {
  const hash = await bcrypt.hash(PASSWORD, 10);
  await query(
    `insert into admin_users (email, name, password_hash) values ($1, 'Hermano', $2) on conflict (email) do nothing`,
    [EMAIL, hash],
  );
});

async function login(page: Page) {
  await page.goto('/admin/login');
  await page.getByLabel('Correo').fill(EMAIL);
  await page.getByLabel('Contraseña').fill(PASSWORD);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test('admin is locked behind login', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('wrong password is refused', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByLabel('Correo').fill(EMAIL);
  await page.getByLabel('Contraseña').fill('nope');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Correo o contraseña incorrectos')).toBeVisible();
});

test('quote → paid → shipped, with WhatsApp handoff to the customer', async ({ page }) => {
  const o = await seedOrder({ customer_name: 'Cliente Admin', phone: '523312345678' });
  await login(page);
  await page.getByRole('link', { name: new RegExp(o.number) }).click();
  await expect(page.getByRole('heading', { level: 1, name: o.number })).toBeVisible();

  await page.getByLabel('Cantidad blanco-5l').fill('4');
  await page.getByLabel('Precio unitario blanco-5l').fill('800');
  await page.getByLabel('Envío').fill('250');
  await expect(page.getByTestId('quote-total')).toContainText('$3,450.00 MXN');
  await page.getByRole('button', { name: 'Enviar cotización' }).click();
  await expect(page.getByTestId('order-status')).toContainText('Cotizado');

  const wa = page.getByRole('link', { name: 'Mandar por WhatsApp' });
  const href = decodeURIComponent((await wa.getAttribute('href'))!);
  expect(href).toContain('https://wa.me/523312345678');
  expect(href).toContain('$3,450.00 MXN');
  expect(href).toContain('012345678901234567');
  expect(href).toContain(o.number);

  await page.getByRole('button', { name: 'Marcar pagado' }).click();
  await expect(page.getByTestId('order-status')).toContainText('Pagado');

  await page.getByRole('button', { name: 'Marcar enviado' }).click();
  await expect(page.getByText('Escribe la paquetería y la guía')).toBeVisible();
  await page.getByLabel('Paquetería').fill('Estafeta');
  await page.getByLabel('Guía').fill('EST-1');
  await page.getByRole('button', { name: 'Marcar enviado' }).click();
  await expect(page.getByTestId('order-status')).toContainText('Enviado');

  const [row] = await query<{ status: string; total_centavos: number }>(
    'select status, total_centavos from orders where id = $1',
    [o.id],
  );
  expect(row).toEqual({ status: 'enviado', total_centavos: 345000 });
});

test('an expired session sends the owner back to login instead of an error', async ({ page, context, baseURL }) => {
  const o = await seedOrder({ status: 'cotizado', total_centavos: 1000, shipping_centavos: 0 });
  await login(page);
  await page.goto(`/admin/pedidos/${o.id}`);
  await expect(page.getByRole('button', { name: 'Marcar pagado' })).toBeVisible();
  // Simulate the 30-day session running out while the page is open.
  await context.addCookies([{ name: 'gs_admin', value: 'expired.or.invalid', url: baseURL! }]);
  await page.getByRole('button', { name: 'Marcar pagado' }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  const [row] = await query<{ status: string }>('select status from orders where id = $1', [o.id]);
  expect(row.status).toBe('cotizado');
});

test('receipt viewer needs a session', async ({ request, page }) => {
  const o = await seedOrder({ status: 'comprobante_recibido', total_centavos: 1000, receipt_blob_path: 'receipts/x.png' });
  const anon = await request.get(`/api/receipts/${o.id}`, { maxRedirects: 0 });
  expect(anon.status()).toBe(403);
  await login(page);
  await page.goto(`/admin/pedidos/${o.id}`);
  await expect(page.getByRole('link', { name: 'Ver comprobante' })).toHaveAttribute('href', `/api/receipts/${o.id}`);
});

test('receipts are served sandboxed so a malicious file cannot run as the site', async ({ page }) => {
  const file = `receipts/e2e-${Date.now()}.png`;
  await mkdir(path.resolve('.receipts/receipts'), { recursive: true });
  await writeFile(path.resolve('.receipts', file), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const o = await seedOrder({ status: 'comprobante_recibido', total_centavos: 1000, receipt_blob_path: file });
  await login(page);
  const res = await page.request.get(`/api/receipts/${o.id}`);
  expect(res.status()).toBe(200);
  expect(res.headers()['x-content-type-options']).toBe('nosniff');
  expect(res.headers()['content-security-policy']).toContain('sandbox');
});

test('distributor prices fill in only for full cases of 12', async ({ page }) => {
  const o = await seedOrder({ customer_name: 'Distribuidor Prueba', phone: '523312345678' });
  await login(page);
  await page.getByRole('link', { name: new RegExp(o.number) }).click();
  await page.getByLabel('Agregar producto').selectOption({ label: 'Reposado · Botella 750 ml' });
  await page.getByRole('button', { name: '+' }).click();
  await expect(page.getByLabel('Precio unitario reposado-750')).toHaveValue('300.00');
  await page.getByLabel('Cantidad reposado-750').fill('12');
  await page.getByRole('button', { name: 'Aplicar precio distribuidor (caja de 12)' }).click();
  await expect(page.getByLabel('Precio unitario reposado-750')).toHaveValue('252.00');
  await expect(page.getByLabel('Precio unitario blanco-5l')).toHaveValue('350.00');
});

test('marking a product sold out stops online orders for it', async ({ page, browser, baseURL }) => {
  await login(page);
  await page.goto('/admin/productos');
  await page.getByLabel('Estado de Extra Añejo · Botella 750 ml').selectOption('agotado');
  await expect(page.getByText('Guardado')).toBeVisible();

  const ctx = await browser.newContext({ locale: 'es-MX' });
  await ctx.addCookies([{ name: 'gs_age_ok', value: '1', url: baseURL! }]);
  const shopper = await ctx.newPage();
  // A product no other spec orders, so flipping it can't break tests running in parallel.
  await shopper.goto('/es/productos/extra-anejo-750');
  await expect(shopper.getByText('Agotado — pregúntanos por WhatsApp')).toBeVisible();
  await expect(shopper.getByRole('button', { name: 'Agregar al pedido' })).toHaveCount(0);
  await ctx.close();

  await page.getByLabel('Estado de Extra Añejo · Botella 750 ml').selectOption('disponible');
  await expect(page.getByText('Guardado')).toBeVisible();
});

test('lead status changes persist', async ({ page }) => {
  await query(
    `insert into leads (kind, name, phone, city, state, locale, ip_hash) values ('distribuidor', 'Lead Admin', '523312345678', 'Tepic', 'Nayarit', 'es', 'x')`,
  );
  await login(page);
  await page.goto('/admin/leads');
  await page.getByLabel('Estado de Lead Admin').selectOption('contactado');
  await expect(page.getByText('Guardado')).toBeVisible();
  const [row] = await query<{ status: string }>("select status from leads where name = 'Lead Admin'");
  expect(row.status).toBe('contactado');
});
