import Link from 'next/link';

export default function AdminNotFound() {
  return (
    <main className="mx-auto mt-10 max-w-sm text-center">
      <h1 className="font-display text-3xl">No encontramos eso</h1>
      <Link href="/admin" className="mt-4 inline-block text-oro underline">
        Volver a pedidos
      </Link>
    </main>
  );
}
