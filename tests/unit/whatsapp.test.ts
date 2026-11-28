import { normalizeMxPhone, whatsappUrl } from '@/lib/whatsapp';
import { formatMXN } from '@/lib/money';

test.each(['374 102 3424', '+52 1 374 102 3424', '(374)102-3424', '523741023424', '+52 374-102-3424'])(
  'normalizes %s',
  (s) => expect(normalizeMxPhone(s)).toBe('523741023424'),
);

test.each(['12345', '', 'abc', '1 555 123 4567 999'])('rejects %s', (s) => {
  expect(normalizeMxPhone(s)).toBeNull();
});

test('whatsappUrl encodes the prefilled text', () => {
  expect(whatsappUrl('Hola GS-1042')).toBe('https://wa.me/523741023424?text=Hola%20GS-1042');
});

test('whatsappUrl can target another number', () => {
  expect(whatsappUrl('Hola', '523312345678')).toBe('https://wa.me/523312345678?text=Hola');
});

test('formatMXN formats centavos', () => {
  expect(formatMXN(123450, 'es')).toBe('$1,234.50 MXN');
  expect(formatMXN(123450, 'en')).toBe('$1,234.50 MXN');
});
