import { applyDistributorPrices } from '@/lib/admin/distributor';

vi.mock('server-only', () => ({}));
const { getDistributorPrices } = await import('@/lib/catalog/distributor-prices');

// From the client's "Lista de precios · Distribuidor · precio por caja (12 pzs.)".
test.each([
  ['blanco-botella-750', 2484],
  ['reposado-750', 3024],
  ['anejo-750', 3564],
  ['extra-anejo-750', 4104],
  ['cristalino-750', 5184],
])('%s: distributor case of 12 is $%i', (id, casePesos) => {
  const tier = getDistributorPrices()[id];
  expect(tier.minQty).toBe(12);
  expect(tier.unitPrice * 12).toBe(casePesos * 100);
});

test('distributor prices are 10% under mayoreo', () => {
  const mayoreoCase: Record<string, number> = {
    'blanco-botella-750': 2760,
    'reposado-750': 3360,
    'anejo-750': 3960,
    'extra-anejo-750': 4560,
    'cristalino-750': 5760,
  };
  for (const [id, pesos] of Object.entries(mayoreoCase)) {
    expect(getDistributorPrices()[id].unitPrice * 12).toBe(pesos * 100 * 0.9);
  }
});

test('applying distributor prices only touches lines that reach the case', () => {
  const lines = [
    { productId: 'reposado-750', qty: 12, unitPrice: 28000 },
    { productId: 'anejo-750', qty: 3, unitPrice: 35000 },
    { productId: 'blanco-5l', qty: 6, unitPrice: 35000 },
  ];
  expect(applyDistributorPrices(lines, getDistributorPrices())).toEqual([
    { productId: 'reposado-750', qty: 12, unitPrice: 25200 },
    { productId: 'anejo-750', qty: 3, unitPrice: 35000 },
    { productId: 'blanco-5l', qty: 6, unitPrice: 35000 },
  ]);
});
