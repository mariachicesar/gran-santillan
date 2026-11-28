'use client';

import { useState } from 'react';

export function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard blocked: the value is visible to copy by hand */
        }
      }}
      className="rounded border border-oro/40 px-2 py-1 text-xs text-oro hover:bg-oro/10"
    >
      {copied ? done : label}
    </button>
  );
}
