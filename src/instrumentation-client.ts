import { initBotId } from 'botid/client/core';

// Form submissions (server actions POST to the page URL) on the order and lead pages.
const pages = ['pedido', 'distribuidores', 'mayoreo'];
initBotId({
  protect: ['es', 'en'].flatMap((l) => pages.map((p) => ({ path: `/${l}/${p}`, method: 'POST' as const }))),
});
