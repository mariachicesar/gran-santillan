export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display font-bold tracking-[0.2em] uppercase ${className}`}>
      El Gran Santillán
    </span>
  );
}
