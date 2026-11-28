import { Suspense } from 'react';
import { desc } from 'drizzle-orm';
import { requireAdmin } from '@/lib/admin/auth';
import { adminSetLeadStatus } from '@/lib/admin/actions';
import { getDb } from '@/lib/db/client';
import { leads } from '@/lib/db/schema';
import { whatsappUrl } from '@/lib/whatsapp';
import { LEAD_STATUS_LABEL } from '../labels';
import { SelectSaver } from '../SelectSaver';

const OPTIONS = Object.entries(LEAD_STATUS_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminLeadsPage() {
  return (
    <main>
      <h1 className="font-display text-4xl">Distribuidores y mayoreo</h1>
      <Suspense fallback={<p className="mt-6 text-crema/60">Cargando…</p>}>
        <LeadsList />
      </Suspense>
    </main>
  );
}

async function LeadsList() {
  await requireAdmin();
  const rows = await (await getDb()).select().from(leads).orderBy(desc(leads.createdAt)).limit(200);
  const fmtDate = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeZone: 'America/Mexico_City' });
  if (!rows.length) return <p className="mt-6 text-crema/60">Todavía no hay solicitudes.</p>;
  return (
    <ul className="mt-6 flex flex-col gap-3">
      {rows.map((l) => (
        <li key={l.id} className="flex flex-col gap-2 rounded-lg border border-oro/25 p-4 text-sm">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-lg font-semibold">{l.businessName ? `${l.businessName} · ${l.name}` : l.name}</span>
            <span className="rounded bg-oro/15 px-2 py-0.5 text-xs text-oro">
              {l.kind === 'distribuidor' ? 'Distribuidor' : 'Mayoreo'}
            </span>
          </span>
          <span>
            {l.city}, {l.state} · {fmtDate.format(l.createdAt)}
          </span>
          {l.monthlyVolume ? <span>Volumen: {l.monthlyVolume}</span> : null}
          {l.channels ? <span>Canales: {l.channels}</span> : null}
          {l.message ? <span className="italic text-crema/80">“{l.message}”</span> : null}
          <span className="flex flex-wrap items-center justify-between gap-3">
            <a
              href={whatsappUrl(`Hola ${l.name}, te escribimos de El Gran Santillán.`, l.phone)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded bg-[#25d366] px-3 py-2 font-semibold text-white"
            >
              WhatsApp
            </a>
            <SelectSaver
              label={`Estado de ${l.name}`}
              value={l.status}
              options={OPTIONS}
              save={adminSetLeadStatus.bind(null, l.id) as (v: string) => ReturnType<typeof adminSetLeadStatus>}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
