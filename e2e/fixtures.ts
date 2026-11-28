import { test as base, expect } from '@playwright/test';

/** Test with the age gate already answered and a Spanish browser. */
export const test = base.extend({
  locale: 'es-MX',
  context: async ({ context, baseURL }, use) => {
    await context.addCookies([{ name: 'gs_age_ok', value: '1', url: baseURL! }]);
    await use(context);
  },
});

export { expect };
