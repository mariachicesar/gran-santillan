'use client';

/**
 * The idempotency key for the cart being submitted. Kept in sessionStorage (with
 * a fingerprint of the cart) so a retry after a lost response, even after a
 * reload, reuses it and the server returns the order it already created.
 */
const KEY = 'gs_order_key_v1';

type Stored = { key: string; cart: string };

export function orderKeyFor(cartFingerprint: string): string {
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Stored | null;
    if (stored?.key && stored.cart === cartFingerprint) return stored.key;
    const fresh: Stored = { key: crypto.randomUUID(), cart: cartFingerprint };
    sessionStorage.setItem(KEY, JSON.stringify(fresh));
    return fresh.key;
  } catch {
    return crypto.randomUUID();
  }
}

export function clearOrderKey(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
