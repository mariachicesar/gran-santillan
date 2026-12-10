import { normalizeMxPhone, whatsappUrl } from '@/lib/whatsapp';
import { formatMXN } from '@/lib/money';

test.each(['33 1127 0372', '+52 1 33 1127 0372', '(33)1127-0372', '523311270372', '+52 33-1127-0372'])(
  'normalizes %s',
  (s) => expect(normalizeMxPhone(s)).toBe('523311270372'),
);

test.each(['12345', '', 'abc', '1 555 123 4567 999'])('rejects %s', (s) => {
  expect(normalizeMxPhone(s)).toBeNull();
});

test('whatsappUrl encodes the prefilled text', () => {
  expect(whatsappUrl('Hola GS-1042')).toBe('https://wa.me/523311270372?text=Hola%20GS-1042');
});

test('whatsappUrl can target another number', () => {
  expect(whatsappUrl('Hola', '523312345678')).toBe('https://wa.me/523312345678?text=Hola');
});

test('formatMXN formats centavos', () => {
  expect(formatMXN(123450, 'es')).toBe('$1,234.50 MXN');
  expect(formatMXN(123450, 'en')).toBe('$1,234.50 MXN');
});
