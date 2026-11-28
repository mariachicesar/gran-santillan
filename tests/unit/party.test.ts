import { suggestForParty } from '@/lib/party';

test('100 guests for 5 hours needs 30 L = 6 garrafas', () => {
  expect(suggestForParty({ guests: 100, hours: 5 })).toEqual({ liters: 30, garrafas5L: 6 });
});

test('small parties still round up to one garrafa', () => {
  expect(suggestForParty({ guests: 10, hours: 1 })).toEqual({ liters: 0.6, garrafas5L: 1 });
});

test('zero or negative input suggests nothing', () => {
  expect(suggestForParty({ guests: 0, hours: 5 })).toEqual({ liters: 0, garrafas5L: 0 });
  expect(suggestForParty({ guests: 50, hours: -2 })).toEqual({ liters: 0, garrafas5L: 0 });
});
