'use client';

import Link from 'next/link';

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto mt-10 max-w-sm text-center">
      <h1 className="font-display text-3xl">Algo salió mal</h1>
      <p className="mt-2 text-crema/70">No se guardó el cambio. Intenta de nuevo.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button type="button" onClick={reset} className="rounded bg-oro px-4 py-2 font-semibold text-noche">
          Intentar de nuevo
        </button>
        <Link href="/admin/login" className="rounded border border-oro px-4 py-2 text-oro">
          Volver a entrar
        </Link>
      </div>
    </main>
  );
}
