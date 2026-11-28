import es from '../../messages/es.json';
import en from '../../messages/en.json';

const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === 'object' && v !== null ? keys(v, `${p}${k}.`) : [`${p}${k}`],
  );

test('es and en have identical keys', () => {
  expect(keys(en).sort()).toEqual(keys(es).sort());
});

test('tagline is exact', () => {
  expect(es.home.tagline).toBe('Hecho por familia. Aprobado por mariachi.');
  expect(en.home.tagline).toBe('Made by family. Approved by mariachi.');
});
