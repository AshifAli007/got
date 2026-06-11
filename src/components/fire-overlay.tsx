"use client";

import { ASSETS } from "@/lib/assets";

/**
 * Composites the fire plate with `mix-blend-mode: screen` so the black
 * background drops out and only flames show. Two offset, differently-timed
 * copies create a living flicker without video.
 */
export function FireOverlay({
  className = "",
  intensity = 1,
}: {
  className?: string;
  intensity?: number;
}) {
  return (
    <div
      className={`pointer-events-none mix-blend-screen ${className}`}
      style={{ opacity: intensity }}
      aria-hidden
    >
      <div
        className="absolute inset-0 bg-cover bg-center animate-[fireA_2.4s_ease-in-out_infinite]"
        style={{ backgroundImage: `url(${ASSETS.firePlate})` }}
      />
      <div
        className="absolute inset-0 bg-cover bg-center opacity-70 animate-[fireB_3.1s_ease-in-out_infinite]"
        style={{ backgroundImage: `url(${ASSETS.firePlate})`, transform: "scaleX(-1)" }}
      />
      <style>{`
        @keyframes fireA {
          0%,100% { transform: scale(1.0) translateY(0); filter: brightness(1); }
          50% { transform: scale(1.06) translateY(-1.5%); filter: brightness(1.25); }
        }
        @keyframes fireB {
          0%,100% { transform: scaleX(-1) scale(1.04) translateY(0); }
          50% { transform: scaleX(-1) scale(1.0) translateY(-2.5%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-\\[fireA_2\\.4s_ease-in-out_infinite\\],
          .animate-\\[fireB_3\\.1s_ease-in-out_infinite\\] { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
