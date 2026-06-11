"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { tokens } from "@/lib/tokens";
import { Sigil } from "@/components/sigil";
import { ChapterLabel, GhostButtons } from "@/components/ui/chapter";

const ThroneSwords = dynamic(
  () => import("@/components/webgl/throne-swords"),
  { ssr: false }
);

export function ThroneMorph() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.to(progress, {
        current: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=200%",
          scrub: true,
          pin: ".morph-stage",
        },
      });

      gsap.fromTo(
        ".morph-caption",
        { autoAlpha: 0, y: 30 },
        {
          autoAlpha: 1,
          y: 0,
          ease: tokens.gsapEase.expoOut,
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=60%",
            scrub: true,
          },
        }
      );
    },
    { scope: root }
  );

  return (
    <section id="histories" ref={root} className="relative" style={{ minHeight: "320vh" }}>
      <div className="morph-stage relative flex h-screen items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <ThroneSwords progressRef={progress} />
        </div>

        <noscript>
          <div className="absolute inset-0 flex items-center justify-center">
            <Sigil color={tokens.color.accent} className="w-72" />
          </div>
        </noscript>

        <div className="morph-caption pointer-events-none absolute bottom-[14vh] left-0 z-10 w-full px-6 sm:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4">
              <ChapterLabel index={5} />
              <p className="font-display text-accent text-xs tracking-[0.4em] uppercase">
                Forged in Fire and Conquest
              </p>
              <h2 className="font-display text-[clamp(2.4rem,8vw,6rem)] leading-[0.9] font-black text-glow">
                THE IRON <span className="text-accent">THRONE</span>
              </h2>
              <p className="text-fg/80 max-w-md text-sm sm:text-base">
                A thousand swords, taken from the hands of the fallen, melted in
                dragonfire. Keep descending &mdash; the blades take their shape.
              </p>
              <GhostButtons
                className="mt-3"
                primary="Claim the Throne"
                secondary="The Noble Houses"
              />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          section[style] { min-height: auto !important; }
          .morph-stage { position: static; height: 80vh; }
        }
      `}</style>
    </section>
  );
}
