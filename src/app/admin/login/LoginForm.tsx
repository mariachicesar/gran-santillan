'use client';

import { useActionState } from 'react';
import { login, type AdminResult } from '@/lib/admin/actions';

const field = 'w-full rounded border border-oro/35 bg-black/30 px-3 py-3 text-base';

export function LoginForm() {
  const [state, action, pending] = useActionState<AdminResult | null, FormData>(login, null);
  return (
    <form action={action} className="mt-6 flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Correo
        <input name="email" type="email" autoComplete="username" required className={field} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Contraseña
        <input name="password" type="password" autoComplete="current-password" required className={field} />
      </label>
      {state && !state.ok ? (
        <p role="alert" className="text-sm text-[#ff9b85]">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="rounded bg-oro px-6 py-3 font-semibold text-noche disabled:opacity-60">
        Entrar
      </button>
    </form>
  );
}
