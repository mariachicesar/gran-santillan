'use client';

import { useSyncExternalStore } from 'react';

export type CartItem = { productId: string; qty: number };

const KEY = 'gs_cart_v1';
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: EMPTY };

function read(): CartItem[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache.items;
  }
  if (raw === cache.raw) return cache.items;
  let items: CartItem[] = EMPTY;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      items = parsed.filter(
        (i): i is CartItem => typeof i?.productId === 'string' && Number.isInteger(i?.qty) && i.qty > 0,
      );
    }
  } catch {
    items = EMPTY;
  }
  cache = { raw, items };
  return items;
}

function write(items: CartItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // private mode / blocked storage: keep in memory only
    cache = { raw: cache.raw, items };
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}

const clampQty = (n: number) => Math.max(1, Math.min(999, Math.floor(n)));

export function useCart() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    add(productId: string, qty: number) {
      const cur = read();
      const existing = cur.find((i) => i.productId === productId);
      write(
        existing
          ? cur.map((i) => (i.productId === productId ? { ...i, qty: clampQty(i.qty + qty) } : i))
          : [...cur, { productId, qty: clampQty(qty) }],
      );
    },
    setQty(productId: string, qty: number) {
      if (qty < 1) return this.remove(productId);
      write(read().map((i) => (i.productId === productId ? { ...i, qty: clampQty(qty) } : i)));
    },
    remove(productId: string) {
      write(read().filter((i) => i.productId !== productId));
    },
    clear() {
      write([]);
    },
  };
}
