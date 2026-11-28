'use client';

import { useState, useTransition } from 'react';
import type { AdminResult } from '@/lib/admin/actions';

/** A select that saves on change and says "Guardado". */
export function SelectSaver({
  label,
  value,
  options,
  save,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  save: (value: string) => Promise<AdminResult>;
}) {
  const [current, setCurrent] = useState(value);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <span className="flex items-center gap-2">
      <select
        aria-label={label}
        value={current}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          setCurrent(next);
          setMsg(null);
          start(async () => {
            const res = await save(next);
            setMsg(res.ok ? 'Guardado' : res.error);
          });
        }}
        className="rounded border border-oro/35 bg-black/30 px-2 py-2 text-sm"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-noche">
            {o.label}
          </option>
        ))}
      </select>
      {msg ? <span className="text-xs text-agave brightness-150">{msg}</span> : null}
    </span>
  );
}
