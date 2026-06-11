type Props = {
  className?: string;
  color?: string;
};

/**
 * A generic heraldic seal: an ornamented ring enclosing a shield with crossed
 * swords. Color-parameterized so each house can tint it. Pure SVG for crisp
 * scaling and easy CSS/GSAP animation.
 */
export function Sigil({ className, color = "#c9a227" }: Props) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="House sigil"
    >
      <defs>
        <radialGradient id="sigil-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="70%" stopColor={color} stopOpacity="0.04" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="100" cy="100" r="98" fill="url(#sigil-glow)" />
      <circle cx="100" cy="100" r="80" fill="none" stroke={color} strokeWidth="2" strokeOpacity="0.5" />
      <circle cx="100" cy="100" r="72" fill="none" stroke={color} strokeWidth="4" />

      {/* shield */}
      <path
        d="M100 44 L150 60 V104 C150 134 128 150 100 162 C72 150 50 134 50 104 V60 Z"
        fill="#0d0f12"
        stroke={color}
        strokeWidth="3"
      />

      {/* crossed swords */}
      <g stroke={color} strokeWidth="4" strokeLinecap="round">
        <line x1="72" y1="78" x2="128" y2="138" />
        <line x1="128" y1="78" x2="72" y2="138" />
      </g>
      <circle cx="100" cy="108" r="7" fill={color} />
    </svg>
  );
}
