import { useId } from 'react';

/**
 * Vector redraw of the GS gold medallion: braided gold ring, warm gold face,
 * navy script monogram. The original JPEG (public/brand/logo.jpeg) is the reference.
 */
export function Logo({ size = 48, className = '' }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label="El Gran Santillán"
      className={className}
    >
      <defs>
        <radialGradient id={`${id}-face`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#f6e3a6" />
          <stop offset="60%" stopColor="#d9b25c" />
          <stop offset="100%" stopColor="#a87d2c" />
        </radialGradient>
        <linearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f1d68a" />
          <stop offset="50%" stopColor="#c9a24a" />
          <stop offset="100%" stopColor="#8f6a24" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="48" fill={`url(#${id}-ring)`} />
      {/* braided rope */}
      <circle cx="50" cy="50" r="43.5" fill="none" stroke="#fff3c9" strokeOpacity="0.55" strokeWidth="5" strokeDasharray="2.2 2.2" />
      <circle cx="50" cy="50" r="43.5" fill="none" stroke="#7a5a1c" strokeOpacity="0.45" strokeWidth="5" strokeDasharray="2.2 2.2" strokeDashoffset="2.2" />
      <circle cx="50" cy="50" r="39.5" fill={`url(#${id}-face)`} stroke="#8f6a24" strokeWidth="0.8" />
      <text
        x="44"
        y="56"
        textAnchor="middle"
        fontFamily="var(--font-script), 'Pinyon Script', cursive"
        fontSize="38"
        fill="#1f2a5c"
      >
        G
      </text>
      <text
        x="58"
        y="70"
        textAnchor="middle"
        fontFamily="var(--font-script), 'Pinyon Script', cursive"
        fontSize="34"
        fill="#1f2a5c"
      >
        S
      </text>
    </svg>
  );
}
