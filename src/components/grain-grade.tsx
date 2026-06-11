"use client";

/**
 * Full-screen film grain + cinematic color grade. Pure CSS/SVG, GPU-cheap,
 * pointer-events-none. Unifies all the generated art into one filmic look.
 */
export function GrainGrade() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden>
      {/* warm/cold split-tone grade */}
      <div
        className="absolute inset-0 opacity-40 mix-blend-soft-light"
        style={{
          background:
            "linear-gradient(135deg, rgba(201,162,39,0.25), transparent 45%, rgba(40,70,110,0.25))",
        }}
      />
      {/* animated film grain */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.05] mix-blend-overlay">
        <filter id="film-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            stitchTiles="stitch"
          >
            <animate
              attributeName="seed"
              values="1;6;3;9;2"
              dur="0.6s"
              repeatCount="indefinite"
            />
          </feTurbulence>
        </filter>
        <rect width="100%" height="100%" filter="url(#film-noise)" />
      </svg>
    </div>
  );
}
