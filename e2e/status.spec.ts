import { test, expect } from './fixtures';
import { query, seedOrder } from './db';

const CLABE = '012345678901234567';
const pngBytes = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

test('a made-up token shows not-found and no order data', async ({ page }) => {
  await page.goto('/es/pedido/not-a-real-token-not-a-real-tok');
  await expect(page.getByTestId('not-found')).toBeVisible();
  await expect(page.locator('main')).not.toContainText('GS-');
});

test('new order: timeline, no bank details, noindex', async ({ page }) => {
  const o = await seedOrder();
  await page.goto(`/es/pedido/${o.token}`);
  await expect(page.locator('h1')).toContainText(o.number);
  await expect(page.getByText('Te enviaremos tu cotización por WhatsApp')).toBeVisible();
  await expect(page.locator('main')).not.toContainText(CLABE);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('quoted order shows payment instructions and accepts a receipt', async ({ page }) => {
  const o = await seedOrder({ status: 'cotizado', shipping_centavos: 25000, total_centavos: 493000 });
  await page.goto(`/es/pedido/${o.token}`);
  const pay = page.getByTestId('payment');
  await expect(pay).toContainText('$4,930.00 MXN');
  await expect(pay).toContainText('BBVA');
  await expect(pay).toContainText(CLABE);
  await expect(pay).toContainText('El Gran Santillán');
  await expect(pay).toContainText(o.number);

  await page.getByLabel('Comprobante de pago').setInputFiles({ name: 'recibo.png', mimeType: 'image/png', buffer: pngBytes });
  await page.getByRole('button', { name: 'Enviar comprobante' }).click();
  await expect(page.getByText('Recibimos tu comprobante')).toBeVisible();
  const [row] = await query<{ status: string }>('select status from orders where id = $1', [o.id]);
  expect(row.status).toBe('comprobante_recibido');
});

test('oversized PDF is refused with a clear message and nothing changes', async ({ page }) => {
  const o = await seedOrder({ status: 'cotizado', shipping_centavos: 0, total_centavos: 468000 });
  await page.goto(`/es/pedido/${o.token}`);
  await page.getByLabel('Comprobante de pago').setInputFiles({
    name: 'grande.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.alloc(12 * 1024 * 1024, 1),
  });
  await page.getByRole('button', { name: 'Enviar comprobante' }).click();
  await expect(page.getByText(/muy grande/)).toBeVisible();
  const [row] = await query<{ status: string }>('select status from orders where id = $1', [o.id]);
  expect(row.status).toBe('cotizado');
});

test('a HEIC photo whose browser type is blank is accepted', async ({ page }) => {
  const o = await seedOrder({ status: 'cotizado', shipping_centavos: 0, total_centavos: 468000 });
  await page.goto(`/es/pedido/${o.token}`);
  const heic = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypheic'), Buffer.alloc(64, 7)]);
  await page.getByLabel('Comprobante de pago').setInputFiles({ name: 'IMG_2041.HEIC', mimeType: '', buffer: heic });
  await page.getByRole('button', { name: 'Enviar comprobante' }).click();
  await expect(page.getByText('Recibimos tu comprobante')).toBeVisible();
});

test('a web page disguised as a PNG is refused', async ({ page }) => {
  const o = await seedOrder({ status: 'cotizado', shipping_centavos: 0, total_centavos: 468000 });
  await page.goto(`/es/pedido/${o.token}`);
  await page.getByLabel('Comprobante de pago').setInputFiles({
    name: 'recibo.png',
    mimeType: 'image/png',
    buffer: Buffer.from('<html><script>alert(1)</script></html>'),
  });
  await page.getByRole('button', { name: 'Enviar comprobante' }).click();
  await expect(page.getByText('Sube una foto (JPG, PNG, HEIC) o un PDF.')).toBeVisible();
  const [row] = await query<{ status: string }>('select status from orders where id = $1', [o.id]);
  expect(row.status).toBe('cotizado');
});

test('shipped order shows carrier and tracking', async ({ page }) => {
  const o = await seedOrder({ status: 'enviado', total_centavos: 493000, carrier: 'Estafeta', tracking_number: 'EST-778899' });
  await page.goto(`/es/pedido/${o.token}`);
  await expect(page.locator('main')).toContainText('Estafeta');
  await expect(page.locator('main')).toContainText('EST-778899');
});

test('English order page is in English', async ({ page }) => {
  const o = await seedOrder({ locale: 'en' });
  await page.goto(`/en/pedido/${o.token}`);
  await expect(page.getByText("We'll send your quote on WhatsApp")).toBeVisible();
});
