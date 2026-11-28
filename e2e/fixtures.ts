import { test as base, expect } from '@playwright/test';

/** Test with the age gate and cookie banner already answered and a Spanish browser. */
export const test = base.extend({
  locale: 'es-MX',
  context: async ({ context, baseURL }, provide) => {
    await context.addCookies([
      { name: 'gs_age_ok', value: '1', url: baseURL! },
      { name: 'gs_consent', value: 'essential', url: baseURL! },
    ]);
    await provide(context);
  },
});

export { expect };
