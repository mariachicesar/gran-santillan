'use client';

import { useCart } from './cart-store';

export function CartCount() {
  const { count } = useCart();
  if (!count) return null;
  return (
    <span
      data-testid="cart-count"
      className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-noche px-1 text-[11px] text-oro"
    >
      {count}
    </span>
  );
}
