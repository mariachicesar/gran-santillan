'use client';

import { useSyncExternalStore } from 'react';

type Unavailable = Record<string, 'agotado' | 'temporada'>;

let data: Unavailable = {};
let started = false;
const listeners = new Set<() => void>();

function load() {
  if (started) return;
  started = true;
  fetch('/api/availability')
    .then((r) => r.json())
    .then((j: { unavailable?: Unavailable }) => {
      data = j.unavailable ?? {};
      listeners.forEach((l) => l());
    })
    .catch(() => {});
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  load();
  return () => listeners.delete(cb);
}

const EMPTY: Unavailable = {};

/** Map of productId → 'agotado' | 'temporada' for products that can't be ordered online. */
export function useAvailability(): Unavailable {
  return useSyncExternalStore(subscribe, () => data, () => EMPTY);
}
