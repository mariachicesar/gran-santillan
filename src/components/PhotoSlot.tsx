/** Marked placeholder for owner photos/video that haven't arrived yet. */
export function PhotoSlot({ label, className = '' }: { label: string; className?: string }) {
  return (
    <div
      className={`flex min-h-56 items-center justify-center rounded-lg border border-dashed border-oro/40 bg-[repeating-linear-gradient(135deg,rgba(201,162,74,0.06)_0_12px,transparent_12px_24px)] p-6 text-center text-sm text-oro/80 ${className}`}
    >
      {label}
    </div>
  );
}
