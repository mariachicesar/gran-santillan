import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { logout } from '@/lib/admin/actions';

const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-cormorant' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-inter' });

export const metadata: Metadata = { title: 'Admin · El Gran Santillán', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${cormorant.variable} ${inter.variable} antialiased`}>
      <body className="min-h-screen bg-noche text-crema">
        <header className="sticky top-0 z-30 border-b border-oro/25 bg-noche/95 backdrop-blur">
          <nav className="mx-auto flex max-w-4xl items-center gap-4 overflow-x-auto px-4 py-3 text-sm font-semibold">
            <Link href="/admin" className="text-oro">
              Pedidos
            </Link>
            <Link href="/admin/leads">Distribuidores</Link>
            <Link href="/admin/productos">Productos</Link>
            <form action={logout} className="ml-auto">
              <button type="submit" className="text-crema/60">
                Salir
              </button>
            </form>
          </nav>
        </header>
        <div className="mx-auto max-w-4xl px-4 py-6">{children}</div>
      </body>
    </html>
  );
}
