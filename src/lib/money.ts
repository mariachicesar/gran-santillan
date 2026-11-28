const fmt = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

/** Both locales show pesos the Mexican way, with an explicit MXN suffix. */
export function formatMXN(centavos: number, locale: 'es' | 'en'): string {
  void locale;
  return `${fmt.format(centavos / 100)} MXN`;
}
